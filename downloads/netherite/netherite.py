#!/usr/bin/env python3
"""
Netherite — interactive terminal security scanner powered by a local Ollama model.

Usage:
    python netherite.py

Then use commands inside the interactive prompt:
    scan <folder>          Scan a project folder for vulnerabilities
    list                   List files scanned in the last run, with status
    show <filename>        Show the summary + fix for one file
    fix <filename>         Re-run just one file and overwrite its fixed version
    ask <question>         Ask a general security question (chat mode)
    report                 Print the full report to terminal
    config                 Show current model/settings
    model <name>           Switch model (e.g. model deepseek-coder:6.7b)
    help                   Show this list again
    exit / quit            Leave the CLI

Requirements:
    - Ollama running locally (ollama serve)
    - A model pulled, e.g.: ollama pull hf.co/NousResearch/DeepHermes-3-Llama-3-3B-Preview-GGUF
    - pip install requests
"""

import os
import re
import sys
import time
import threading
import requests
from pathlib import Path


def _enable_windows_ansi():
    """Classic Windows consoles (PowerShell, cmd.exe) don't interpret ANSI
    color codes unless virtual terminal processing is switched on — without
    this, colored text prints as literal escape-code text like '<-[38;2;...m'
    instead of being rendered as color. This is a no-op on macOS/Linux."""
    if sys.platform != "win32":
        return
    try:
        import ctypes
        kernel32 = ctypes.windll.kernel32
        STD_OUTPUT_HANDLE = -11
        ENABLE_VIRTUAL_TERMINAL_PROCESSING = 0x0004
        handle = kernel32.GetStdHandle(STD_OUTPUT_HANDLE)
        mode = ctypes.c_uint32()
        if kernel32.GetConsoleMode(handle, ctypes.byref(mode)):
            kernel32.SetConsoleMode(handle, mode.value | ENABLE_VIRTUAL_TERMINAL_PROCESSING)
    except Exception:
        pass  # if this fails, commands still work — banner just prints without color

    # Block/box characters garble under the legacy OEM codepage, so force UTF-8.
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass


_enable_windows_ansi()

# ---------------- CONFIG ----------------
OUTPUT_DIR = "./scan_results"
OLLAMA_URL = "http://localhost:11434/api/generate"
DEFAULT_MODEL = "netherite"
MAX_FILE_CHARS = 1800
TIMEOUT_SECONDS = 300
FILE_COOLDOWN_SECONDS = 8   # pause between files so the GPU can recover on low-VRAM hardware
OLLAMA_NUM_CTX = 2048       # analysis calls: short input, short output — this is plenty
OLLAMA_FIX_NUM_CTX = 4096   # fix calls: full file in AND full file back out — needs more room

CODE_EXTENSIONS = {
    ".py", ".js", ".ts", ".jsx", ".tsx", ".java", ".c", ".cpp", ".h",
    ".php", ".rb", ".go", ".cs", ".html"
}
SKIP_DIRS = {"node_modules", "venv", ".venv", "__pycache__", ".git", "dist", "build"}

SYSTEM_PROMPT = (
    "Your name is Netherite, a local AI security scanner assistant. "
    "If asked your name or who you are, respond that you are Netherite. "
    "Stay focused on security analysis and be concise and direct."
)
# -----------------------------------------

state = {
    "model": DEFAULT_MODEL,
    "last_project": None,
    "results": {}   # rel_path -> {"issues_found":..., "summary":..., "fixed_code":..., "original_code":...}
}


# ---------- Core model + scanning logic ----------

def clear_screen():
    os.system("cls" if sys.platform == "win32" else "clear")


def find_code_files(root_dir):
    files = []
    for dirpath, dirnames, filenames in os.walk(root_dir):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fname in filenames:
            if Path(fname).suffix in CODE_EXTENSIONS:
                files.append(os.path.join(dirpath, fname))
    return files


def query_model(prompt, model=None, retries=2, num_ctx=None):
    last_error = None
    for attempt in range(retries + 1):
        try:
            response = requests.post(OLLAMA_URL, json={
                "model": model or state["model"],
                "prompt": prompt,
                "system": SYSTEM_PROMPT,
                "stream": False,
                "options": {"num_ctx": num_ctx or OLLAMA_NUM_CTX}
            }, timeout=TIMEOUT_SECONDS)
            response.raise_for_status()
            return response.json()["response"]
        except requests.exceptions.HTTPError as e:
            last_error = e
            if attempt < retries:
                time.sleep(10)  # OOM crashes need real recovery time, not a quick retry
                continue
            raise
    raise last_error


def build_analysis_prompt_a(code, filename):
    """First focused call: injection-class vulnerabilities only. Fewer
    categories per call means less competing for the model's attention,
    which measurably improves recall on small models."""
    return f"""You are a security code reviewer. Check the following file against EACH of these
categories individually, one by one, before writing your summary:

1. SQL Injection — unsanitized input concatenated into a query
2. Command Injection — unsanitized input passed to exec/system/shell calls
3. Path Traversal — unsanitized input used to build a file path
4. Cross-Site Scripting (XSS) — unsanitized input rendered into HTML/JS output

For each category, explicitly state whether it applies or not before moving to the next.

Respond in exactly this format, nothing else:

ISSUES_FOUND: <yes or no>
SUMMARY:
<a short bullet list of issues found, or "None" if no issues>

Filename: {filename}
Code:
{code}
"""


def build_analysis_prompt_b(code, filename):
    """Second focused call: everything else — secrets, auth, hashing,
    deserialization, memory safety."""
    return f"""You are a security code reviewer. Check the following file against EACH of these
categories individually, one by one, before writing your summary:

1. Hardcoded secrets/credentials (API keys, passwords, tokens)
2. Weak/broken hashing (MD5, SHA1 for passwords) or missing hashing entirely
3. Insecure deserialization
4. Missing authentication/authorization checks on sensitive routes
5. Buffer overflows or unsafe memory operations (for C/C++/similar)
6. Any other clear security issue not covered above

For each category, explicitly state whether it applies or not before moving to the next.

Respond in exactly this format, nothing else:

ISSUES_FOUND: <yes or no>
SUMMARY:
<a short bullet list of issues found, or "None" if no issues>

Filename: {filename}
Code:
{code}
"""


def build_fix_prompt(code, filename, summary):
    """Second call: dedicated purely to producing the fixed file. Using
    markers that are extremely unlikely to appear in real code or be
    reworded by the model, unlike a plain 'FIXED_CODE:' label."""
    return f"""You are a security engineer fixing a file. Below is the original code and a list of
security issues found in it. Rewrite the ENTIRE file with those issues fixed.

Rules:
- Output the complete corrected file, start to finish — not a diff, not a snippet.
- Do not add explanations, comments about what changed, or markdown fences.
- Wrap your entire answer, and ONLY your answer, between these exact marker lines:
@@@NETHERITE_FIX_START@@@
@@@NETHERITE_FIX_END@@@

Filename: {filename}

Issues to fix:
{summary}

Original code:
{code}
"""


def extract_between_markers(text):
    """Pull content between the fix markers. Falls back to stripping
    markdown fences if the model dropped the markers but still fenced
    the code, and finally to the raw stripped text as a last resort."""
    match = re.search(
        r"@@@NETHERITE_FIX_START@@@\s*(.*?)\s*@@@NETHERITE_FIX_END@@@",
        text, re.DOTALL
    )
    if match:
        return match.group(1).strip()
    return clean_code_block(text)


def clean_code_block(text):
    """Strip markdown code fences (```python ... ```) and any leading
    explanatory text the model may add, so the saved file is pure,
    production-ready source — not something wrapped for chat display."""
    text = text.strip()

    fence_match = re.search(r"```[a-zA-Z0-9_+-]*\n(.*?)```", text, re.DOTALL)
    if fence_match:
        return fence_match.group(1).strip()

    text = re.sub(r"^```[a-zA-Z0-9_+-]*\s*", "", text)
    text = re.sub(r"```\s*$", "", text)
    return text.strip()


def _summary_is_actually_clean(summary):
    """The model sometimes answers ISSUES_FOUND: yes reflexively even when
    every bullet point is a negative finding ('No hardcoded secrets...',
    'No weak hashing...'). Cross-check the actual content rather than
    trusting the yes/no flag blindly."""
    lines = [l.strip() for l in summary.splitlines() if l.strip()]
    if not lines:
        return True
    negative_starts = ("no ", "none", "- no ", "* no ")
    return all(l.lower().lstrip("-* ").startswith(negative_starts) or
               l.lower().lstrip("-* ") in ("none", "no issues", "no issues found")
               for l in lines)


def merge_analysis(result_a, result_b):
    """Combine the two focused analysis passes into one result."""
    issues_a, summary_a = result_a
    issues_b, summary_b = result_b

    found_a = issues_a.strip().lower().startswith("y") and not _summary_is_actually_clean(summary_a)
    found_b = issues_b.strip().lower().startswith("y") and not _summary_is_actually_clean(summary_b)
    issues_found = "yes" if (found_a or found_b) else "no"

    parts = []
    if found_a and summary_a.strip() and summary_a.strip().lower() != "none":
        parts.append(summary_a.strip())
    if found_b and summary_b.strip() and summary_b.strip().lower() != "none":
        parts.append(summary_b.strip())

    summary = "\n".join(parts) if parts else "None"
    return issues_found, summary


def parse_analysis_response(raw_response):
    """Parse the ISSUES_FOUND / SUMMARY response from the analysis call."""
    raw_response = re.sub(r"<think>.*?</think>", "", raw_response, flags=re.DOTALL).strip()

    issues_found = "unknown"
    summary = raw_response  # fallback: whole response as summary if markers missing

    m = re.search(r"ISSUES_FOUND:\s*(.+)", raw_response, re.IGNORECASE)
    if m:
        issues_found = m.group(1).splitlines()[0].strip()

    m = re.search(r"SUMMARY:\s*(.*)", raw_response, re.IGNORECASE | re.DOTALL)
    if m:
        summary = m.group(1).strip()

    return issues_found, summary


def get_fixed_code(code, rel_path, summary, label):
    """Run the dedicated fix call, retrying once with a blunter instruction
    if the model comes back empty or degenerate. Returns '' on total failure
    so the caller can decide how to handle it — never silently invents code."""
    for attempt in range(2):
        prompt = build_fix_prompt(code, rel_path, summary)
        if attempt == 1:
            prompt += "\n\nIMPORTANT: You did not return usable code last time. " \
                       "Output ONLY the corrected file between the markers. No other text."
        try:
            with Spinner(f"{label} {rel_path}" + (" (retry)" if attempt else "")):
                raw = query_model(prompt, num_ctx=OLLAMA_FIX_NUM_CTX)
        except (requests.exceptions.ConnectionError, requests.exceptions.Timeout):
            raise
        except Exception:
            continue

        fixed = extract_between_markers(raw)
        # sanity check: reject obviously broken output (empty, or just the
        # markers with nothing between them, or wildly shorter than a stub)
        if fixed.strip() and len(fixed.strip()) > 5:
            return fixed.strip()

    return ""


def scan_one_file(file_path, project_path, output_path):
    rel_path = os.path.relpath(file_path, project_path)

    try:
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            code = f.read()
    except Exception as e:
        print(f"  Could not read {rel_path}: {e}")
        return

    if not code.strip():
        print(f"  Skipping {rel_path} (empty file).")
        return

    original_code = code
    if len(code) > MAX_FILE_CHARS:
        code = code[:MAX_FILE_CHARS]

    # --- Calls 1 & 2: two focused analysis passes ---
    try:
        with Spinner(f"Analyzing {rel_path} (1/2)"):
            raw_a = query_model(build_analysis_prompt_a(code, rel_path))
        time.sleep(2)
        with Spinner(f"Analyzing {rel_path} (2/2)"):
            raw_b = query_model(build_analysis_prompt_b(code, rel_path))
    except requests.exceptions.ConnectionError:
        print("  ERROR: Could not connect to Ollama. Is it running? (ollama serve)")
        return
    except requests.exceptions.Timeout:
        print(f"  ERROR: Model timed out analyzing {rel_path}. Skipping this file.")
        return
    except requests.exceptions.HTTPError as e:
        print(f"  ERROR: Ollama server error on {rel_path} ({e}). Skipping this file.")
        return
    except Exception as e:
        print(f"  ERROR calling model on {rel_path}: {e}")
        return

    result_a = parse_analysis_response(raw_a)
    result_b = parse_analysis_response(raw_b)
    issues_found, summary = merge_analysis(result_a, result_b)

    # --- Call 3: dedicated fix generation ---
    used_fallback = False
    try:
        fixed_code = get_fixed_code(code, rel_path, summary, "Fixing")
    except (requests.exceptions.ConnectionError, requests.exceptions.Timeout):
        fixed_code = ""

    if not fixed_code:
        fixed_code = original_code
        used_fallback = True
        summary = (summary.strip() + "\n\n[WARNING: model could not produce a parseable fix "
                   "after retry — original file copied unchanged. Re-run 'fix <file>' to retry.]").strip()

    fixed_file_path = output_path / rel_path
    fixed_file_path.parent.mkdir(parents=True, exist_ok=True)
    with open(fixed_file_path, "w", encoding="utf-8") as f:
        f.write(fixed_code)

    state["results"][rel_path] = {
        "issues_found": issues_found,
        "summary": summary,
        "fixed_code": fixed_code,
        "original_code": original_code,
        "fixed_path": str(fixed_file_path),
        "used_fallback": used_fallback
    }


def write_report(output_path):
    """Write the plain markdown report file (for editors/version control)."""
    report_lines = ["# Security Scan Report\n"]
    for rel_path, r in state["results"].items():
        report_lines.append(f"## {rel_path}")
        report_lines.append(f"**Issues found:** {r['issues_found']}\n")
        report_lines.append(f"{r['summary']}\n")
        report_lines.append(f"Fixed version saved to: `{r['fixed_path']}`\n")
        report_lines.append("---\n")

    report_path = output_path / "report.md"
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("\n".join(report_lines))
    return report_path


# ---------- CLI command handlers ----------

def cmd_scan(arg):
    if not arg:
        print("Usage: scan <folder>")
        return

    project_path = Path(arg)
    output_path = Path(OUTPUT_DIR)
    output_path.mkdir(parents=True, exist_ok=True)

    if not project_path.exists():
        print(f"Folder not found: {arg}")
        return

    files = find_code_files(project_path)
    if not files:
        print("No code files found to scan.")
        return

    print(f"Found {len(files)} file(s). Scanning with model '{state['model']}'...\n")
    state["results"] = {}
    state["last_project"] = str(project_path)

    for i, f in enumerate(files):
        scan_one_file(f, project_path, output_path)
        if i < len(files) - 1:
            time.sleep(FILE_COOLDOWN_SECONDS)

    write_report(output_path)
    print_report()
    print(f"{_DIM}Use 'list' to see results, 'show <filename>' for details.{RESET}")


def cmd_list(_):
    if not state["results"]:
        print("No scan results yet. Run 'scan <folder>' first.")
        return
    print(f"{'FILE':<40} ISSUES FOUND")
    print("-" * 60)
    for rel_path, r in state["results"].items():
        print(f"{rel_path:<40} {r['issues_found']}")


def cmd_show(arg):
    if not arg:
        print("Usage: show <filename>")
        return
    match = next((k for k in state["results"] if arg in k), None)
    if not match:
        print(f"No result found matching '{arg}'. Use 'list' to see scanned files.")
        return
    r = state["results"][match]

    flag = r["issues_found"].strip().lower()
    status_color = "\033[38;2;235;120;120m" if flag.startswith("y") else "\033[38;2;120;220;150m"
    status_label = "ISSUES FOUND" if flag.startswith("y") else "CLEAN"

    print(f"\n{_BORDER}{'-' * 60}{RESET}")
    print(f"{_TEXT}{BOLD}{match}{RESET}   {status_color}[{status_label}]{RESET}")
    print(f"{_BORDER}{'-' * 60}{RESET}")

    summary = r["summary"].strip() or "None"
    for line in summary.splitlines():
        line = line.strip()
        if line:
            print(f"  {_TEXT}{line}{RESET}")

    if r["fixed_code"].strip():
        print(f"\n  {_DIM}Fixed, production-ready code saved to:{RESET}")
        print(f"  {_ACCENT}{r['fixed_path']}{RESET}")
    print()


def cmd_fix(arg):
    if not arg or not state["last_project"]:
        print("Usage: fix <filename>  (run 'scan <folder>' first)")
        return
    match = next((k for k in state["results"] if arg in k), None)
    if not match:
        print(f"No result found matching '{arg}'.")
        return
    project_path = Path(state["last_project"])
    output_path = Path(OUTPUT_DIR)
    full_path = project_path / match
    print(f"Re-scanning {match} ...")
    scan_one_file(full_path, project_path, output_path)
    write_report(output_path)
    cmd_show(arg)


def cmd_ask(arg):
    if not arg:
        print("Usage: ask <your security question>")
        return
    try:
        with Spinner("Thinking"):
            response = query_model(arg)
        response = re.sub(r"<think>.*?</think>", "", response, flags=re.DOTALL).strip()
        print(f"\n{response}\n")
    except requests.exceptions.ConnectionError:
        print("ERROR: Could not connect to Ollama. Is it running? (ollama serve)")
    except Exception as e:
        print(f"ERROR: {e}")


def compute_grade(clean_pct, fix_pct, flagged):
    """A little report-card flourish — a letter grade + one-line verdict,
    computed from how clean the project is and how well flagged files
    got fixed. Not a rigorous score, just a fun at-a-glance signal."""
    if flagged == 0:
        score = 100
    else:
        score = round(clean_pct * 0.6 + fix_pct * 0.4)

    if score >= 95:
        return "A+", "\033[38;2;120;220;150m", "Immaculate. Ship it.", "🛡️"
    elif score >= 85:
        return "A", "\033[38;2;120;220;150m", "Solid. A couple of nitpicks at most.", "✨"
    elif score >= 70:
        return "B", "\033[38;2;180;220;120m", "Decent shape, worth a second pass.", "🔧"
    elif score >= 55:
        return "C", "\033[38;2;235;180;80m", "It works, but it's holding its breath.", "⚠️"
    elif score >= 35:
        return "D", "\033[38;2;235;140;80m", "Rough around the edges. Prioritize the fixes.", "🩹"
    else:
        return "F", "\033[38;2;235;120;120m", "This code needs an intervention.", "💀"


def print_report_card(clean_pct, fix_pct, flagged):
    grade, color, verdict, icon = compute_grade(clean_pct, fix_pct, flagged)
    badge = f" {grade} "
    pad = " " * (len(badge))
    print(f"\n{_BORDER}  ┌{'─' * len(badge)}┐{RESET}")
    print(f"{_BORDER}  │{RESET}{color}{BOLD}{badge}{RESET}{_BORDER}│{RESET}  {icon}  {_TEXT}{verdict}{RESET}")
    print(f"{_BORDER}  └{'─' * len(badge)}┘{RESET}")


def _bar(pct, width=24, color=None):
    """Render a simple filled/empty block bar for a 0-100 percentage."""
    if color is None:
        color = _ACCENT
    filled = round(width * max(0, min(100, pct)) / 100)
    return f"{color}{'█' * filled}{RESET}{_DIM}{'░' * (width - filled)}{RESET}"


def print_stats(results):
    """Small at-a-glance graphs: how clean the project is, how many
    issues were found in total, and how many flagged files got a real
    fix versus falling back to the original (unfixed) file."""
    total = len(results)
    if total == 0:
        return

    clean_count = sum(1 for r in results.values() if not r["issues_found"].lower().startswith("y"))
    flagged = total - clean_count
    clean_pct = round(100 * clean_count / total)

    total_issue_lines = 0
    for r in results.values():
        if r["issues_found"].lower().startswith("y"):
            lines = [l for l in r["summary"].splitlines() if l.strip() and l.strip().lower() != "none"]
            total_issue_lines += len(lines)

    fixed_count = sum(1 for r in results.values()
                       if r["issues_found"].lower().startswith("y") and not r.get("used_fallback"))
    fix_pct = round(100 * fixed_count / flagged) if flagged else 100

    clean_color = "\033[38;2;120;220;150m" if clean_pct >= 70 else \
                  "\033[38;2;235;180;80m" if clean_pct >= 40 else "\033[38;2;235;120;120m"
    fix_color = "\033[38;2;120;220;150m" if fix_pct >= 70 else \
                "\033[38;2;235;180;80m" if fix_pct >= 40 else "\033[38;2;235;120;120m"

    # Issue-count severity bar: fill/color scale with how many were found.
    # Capped visually at 20 issues = fully red/full bar, since beyond that
    # the exact number matters less than "this needs real attention".
    severity_pct = min(100, round(100 * total_issue_lines / 20)) if total_issue_lines else 0
    severity_color = _GREEN if total_issue_lines == 0 else \
                      "\033[38;2;235;180;80m" if total_issue_lines <= 5 else \
                      "\033[38;2;235;140;80m" if total_issue_lines <= 12 else "\033[38;2;235;100;100m"

    print(f"{_TEXT}Clean files    {RESET}{_bar(clean_pct, color=clean_color)}  {clean_color}{clean_pct}%{RESET}  {_DIM}({clean_count}/{total} files){RESET}")
    print(f"{_TEXT}Issues found   {RESET}{_bar(severity_pct, color=severity_color)}  {severity_color}{total_issue_lines}{RESET}{_DIM} total across {flagged} flagged file(s){RESET}")
    if flagged:
        print(f"{_TEXT}Fix rate       {RESET}{_bar(fix_pct, color=fix_color)}  {fix_color}{fix_pct}%{RESET}  {_DIM}({fixed_count}/{flagged} flagged files fixed){RESET}")

    print_report_card(clean_pct, fix_pct, flagged)


def print_report():
    """Formatted, boxed report printed to the terminal — summaries only,
    no raw code dumped inline. Fixed code always lives in its own file."""
    if not state["results"]:
        print("No scan results yet. Run 'scan <folder>' first.")
        return

    total = len(state["results"])
    flagged = sum(1 for r in state["results"].values() if r["issues_found"].lower().startswith("y"))

    print(f"\n{_ACCENT}{'=' * 60}{RESET}")
    print(f"{_ACCENT}  SECURITY SCAN REPORT{RESET}   {_DIM}{flagged}/{total} file(s) flagged{RESET}")
    print(f"{_ACCENT}{'=' * 60}{RESET}\n")
    print_stats(state["results"])

    for rel_path, r in state["results"].items():
        flag = r["issues_found"].strip().lower()
        status_color = "\033[38;2;235;120;120m" if flag.startswith("y") else "\033[38;2;120;220;150m"
        status_label = "ISSUES FOUND" if flag.startswith("y") else "CLEAN"

        print(f"\n{_BORDER}{'-' * 60}{RESET}")
        print(f"{_TEXT}{BOLD}{rel_path}{RESET}   {status_color}[{status_label}]{RESET}")
        if r.get("used_fallback"):
            print(f"  \033[38;2;235;180;80m[NO FIX PARSED — original file copied]{RESET}")

        summary = r["summary"].strip() or "None"
        for line in summary.splitlines():
            line = line.strip()
            if line:
                print(f"  {_TEXT}{line}{RESET}")

        if flag.startswith("y") and r["fixed_code"].strip():
            print(f"  {_DIM}Fixed file: {r['fixed_path']}{RESET}")

    output_path = Path(OUTPUT_DIR)
    print(f"\n{_BORDER}{'-' * 60}{RESET}")
    print(f"{_DIM}Full report also saved to: {output_path / 'report.md'}{RESET}\n")


def cmd_report(_):
    report_path = Path(OUTPUT_DIR) / "report.md"
    if not report_path.exists():
        print("No report yet. Run 'scan <folder>' first.")
        return
    if not state["results"]:
        with open(report_path, "r", encoding="utf-8") as f:
            print(f.read())
        return
    print_report()


def cmd_config(_):
    print(f"Model: {state['model']}")
    print(f"Last project scanned: {state['last_project'] or 'none'}")
    print(f"Output folder: {OUTPUT_DIR}")
    print(f"Max file chars: {MAX_FILE_CHARS}")
    print(f"Timeout: {TIMEOUT_SECONDS}s")


def cmd_model(arg):
    if not arg:
        print(f"Current model: {state['model']}")
        return
    state["model"] = arg.strip()
    print(f"Model switched to: {state['model']}")


def cmd_help(_):
    print(__doc__)


COMMANDS = {
    "scan": cmd_scan,
    "list": cmd_list,
    "show": cmd_show,
    "fix": cmd_fix,
    "ask": cmd_ask,
    "report": cmd_report,
    "config": cmd_config,
    "model": cmd_model,
    "help": cmd_help,
}


# ANSI color codes for terminal styling
PURPLE = "\033[95m"
DARK_PURPLE = "\033[35m"
RESET = "\033[0m"
BOLD = "\033[1m"

# Purple palette (24-bit truecolor)
_BORDER = "\033[38;2;150;110;220m"    # dashed frame
_ACCENT = "\033[38;2;192;132;252m"    # title + section headers
_MASCOT_C = "\033[38;2;178;132;250m"  # mascot
_TEXT = "\033[38;2;214;210;220m"      # body text
_DIM = "\033[38;2;135;132;145m"       # hints / secondary text
_GREEN = "\033[38;2;120;220;150m"     # clean / good

# Dashed box-drawing characters
_H = "┄"
_V = "┆"

_ANSI_RE = re.compile(r"\033\[[0-9;]*m")


# Purple gradient used to pulse the spinner + label (dim -> bright -> dim).
_PULSE = [
    "\033[38;2;110;80;160m",
    "\033[38;2;138;100;200m",
    "\033[38;2;168;120;235m",
    "\033[38;2;192;132;252m",
    "\033[38;2;214;170;255m",
    "\033[38;2;192;132;252m",
    "\033[38;2;168;120;235m",
    "\033[38;2;138;100;200m",
]


class Spinner:
    """Animated 'thinking' indicator shown while waiting on the model.

    Uses a bouncing highlighted block that ping-pongs across a bar with a
    fading trail either side — reads as more alive than a repeating wave.
    Block-shade characters are used instead of Unicode circle/braille
    glyphs because Windows console fonts like Consolas don't reliably
    render those, but do render these shading blocks correctly."""

    WIDTH = 10
    SHADES = ["░", "▒", "▓", "█"]  # dim -> bright

    def __init__(self, label="Thinking"):
        self.label = label
        self._stop_event = threading.Event()
        self._thread = None

    def _position(self, i):
        """Ping-pong 0..WIDTH-1..0 based on tick count."""
        period = (self.WIDTH - 1) * 2
        phase = i % period
        return phase if phase < self.WIDTH else period - phase

    def _frame(self, i):
        pos = self._position(i)
        cells = []
        for c in range(self.WIDTH):
            dist = abs(c - pos)
            shade = self.SHADES[max(0, len(self.SHADES) - 1 - dist)]
            cells.append(shade)
        return "".join(cells)

    def _spin(self):
        i = 0
        while not self._stop_event.is_set():
            color = _PULSE[i % len(_PULSE)]
            bar = self._frame(i)
            dots = "." * (i % 4)
            sys.stdout.write(f"\r{color}{bar}{RESET}  {_TEXT}{self.label}{dots}{RESET}   ")
            sys.stdout.flush()
            i += 1
            time.sleep(0.07)
        sys.stdout.write("\r" + " " * (len(self.label) + self.WIDTH + 14) + "\r")
        sys.stdout.flush()

    def __enter__(self):
        self._thread = threading.Thread(target=self._spin, daemon=True)
        self._thread.start()
        return self

    def __exit__(self, exc_type, exc_val, exc_tb):
        self._stop_event.set()
        if self._thread:
            self._thread.join()


_TITLE_FONT = {
    "N": ["█   █", "██  █", "█ █ █", "█  ██", "█   █"],
    "E": ["█████", "█    ", "███  ", "█    ", "█████"],
    "T": ["█████", "  █  ", "  █  ", "  █  ", "  █  "],
    "H": ["█   █", "█   █", "█████", "█   █", "█   █"],
    "R": ["████ ", "█   █", "████ ", "█  █ ", "█   █"],
    "I": ["███", " █ ", " █ ", " █ ", "███"],
}

# Gradient sweeping from deep purple through pink to a light lavender —
# gives the title real color movement instead of one flat hue.
_TITLE_GRADIENT = [
    "\033[38;2;120;80;200m", "\033[38;2;150;90;210m", "\033[38;2;180;100;220m",
    "\033[38;2;205;115;230m", "\033[38;2;225;135;240m", "\033[38;2;235;160;245m",
    "\033[38;2;225;135;240m", "\033[38;2;205;115;230m", "\033[38;2;180;100;220m",
]


def render_title(word="NETHERITE"):
    """Big block-letter title, colored with a left-to-right gradient so
    it reads as alive rather than a flat single-color banner."""
    rows = ["" for _ in range(5)]
    col = 0
    coords = []  # (row, char, column) for gradient application
    for ch in word:
        glyph = _TITLE_FONT.get(ch, ["   "] * 5)
        glyph_width = len(glyph[0])
        for r in range(5):
            rows[r] += glyph[r] + " "
        col += glyph_width + 1

    total_width = len(rows[0])
    lines = []
    for r in range(5):
        line = ""
        for i, ch in enumerate(rows[r]):
            grad_color = _TITLE_GRADIENT[int(i / max(1, total_width) * len(_TITLE_GRADIENT))
                                          % len(_TITLE_GRADIENT)]
            line += f"{grad_color}{ch}{RESET}" if ch != " " else " "
        lines.append(line)
    return "\n".join(lines)


def _plain_len(s):
    return len(_ANSI_RE.sub("", s))


def _colored(text, color):
    return f"{color}{text}{RESET}"


def _cell(text, width, align="left"):
    pad = max(width - _plain_len(text), 0)
    if align == "center":
        left = pad // 2
        return " " * left + text + " " * (pad - left)
    return text + " " * pad


def _shorten(value, limit=34):
    value = str(value)
    return value if len(value) <= limit else "..." + value[-(limit - 3):]


_MASCOT = [
    " ▄▄▄▄▄▄▄▄▄ ",
    "███████████",
    "███ ███ ███",
    "███████████",
    "▀▀ ▀▀ ▀▀ ▀▀",
]


def render_banner(model, output_dir, last_project):
    left = [
        _colored("Netherite ready.", _TEXT),
        "",
        *[_colored(row, _MASCOT_C) for row in _MASCOT],
        "",
        _colored("local AI security scanner", _DIM),
        _colored(_shorten(model, 25), _DIM),
    ]
    top_right = [
        _colored("Session", _ACCENT),
        _colored(f"Model     {_shorten(model)}", _TEXT),
        _colored(f"Output    {_shorten(output_dir)}", _TEXT),
        _colored(f"Project   {_shorten(last_project or 'none yet')}", _TEXT),
        _colored("...  config for settings", _DIM),
    ]
    bottom_right = [
        _colored("Commands", _ACCENT),
        _colored("scan <folder>    run a security scan", _TEXT),
        _colored("list / show      browse last results", _TEXT),
        _colored("fix <file>       re-scan a single file", _TEXT),
        _colored("ask <question>   chat mode", _TEXT),
        _colored("...  help for more", _DIM),
    ]

    right = top_right + [None] + bottom_right

    left_w = max(_plain_len(x) for x in left) + 4
    right_w = max(_plain_len(x) for x in right if x is not None) + 3

    gap = len(right) - len(left)
    if gap > 0:
        top = gap // 2
        left = [""] * top + left + [""] * (gap - top)
    elif gap < 0:
        gap = -gap
        top = gap // 2
        right = [""] * top + right + [""] * (gap - top)

    title = " NETHERITE "
    lead = 4
    tail = max(left_w - lead - len(title), 0)
    lines = [
        f"{_BORDER}┌{_H * lead}{RESET}{_ACCENT}{title}{RESET}"
        f"{_BORDER}{_H * tail}┬{_H * right_w}┐{RESET}"
    ]
    for l_line, r_line in zip(left, right):
        if r_line is None:
            lines.append(
                f"{_BORDER}{_V}{RESET}{_cell(l_line, left_w, 'center')}"
                f"{_BORDER}├{_H * right_w}┤{RESET}"
            )
        else:
            lines.append(
                f"{_BORDER}{_V}{RESET}{_cell(l_line, left_w, 'center')}"
                f"{_BORDER}{_V}{RESET} {_cell(r_line, right_w - 1, 'left')}"
                f"{_BORDER}{_V}{RESET}"
            )
    lines.append(f"{_BORDER}└{_H * left_w}┴{_H * right_w}┘{RESET}")
    return "\n".join(lines), left_w + right_w + 3


def main():
    print()
    print(render_title())
    print()
    banner, width = render_banner(state["model"], OUTPUT_DIR, state["last_project"])
    print(banner)
    print()
    print(f"{_BORDER}{'─' * width}{RESET}")
    print(f'{_DIM}  Try "scan ./my-project" to get started{RESET}')

    while True:
        try:
            raw = input(f"\n{_ACCENT}> {RESET}").strip()
        except (EOFError, KeyboardInterrupt):
            print("\nExiting.")
            break

        if not raw:
            continue

        parts = raw.split(maxsplit=1)
        cmd = parts[0].lower()
        arg = parts[1] if len(parts) > 1 else ""

        if cmd in ("exit", "quit"):
            if state["results"]:
                total = len(state["results"])
                clean = sum(1 for r in state["results"].values() if not r["issues_found"].lower().startswith("y"))
                flagged = total - clean
                fixed = sum(1 for r in state["results"].values()
                            if r["issues_found"].lower().startswith("y") and not r.get("used_fallback"))
                clean_pct = round(100 * clean / total) if total else 100
                fix_pct = round(100 * fixed / flagged) if flagged else 100
                grade, color, verdict, icon = compute_grade(clean_pct, fix_pct, flagged)
                print(f"\n{color}{icon}  Final grade this session: {BOLD}{grade}{RESET}{_DIM} — {verdict}{RESET}")
            print(f"{_ACCENT}Netherite signing off.{RESET}")
            break
        elif cmd in COMMANDS:
            clear_screen()
            banner, width = render_banner(state["model"], OUTPUT_DIR, state["last_project"])
            print(banner)
            print()
            COMMANDS[cmd](arg)
        else:
            print(f"Unknown command: '{cmd}'. Type 'help' for a list of commands.")


if __name__ == "__main__":
    main()