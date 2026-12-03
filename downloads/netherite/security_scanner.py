"""
Security Scanner & Auto-Fixer
Walks a project folder, scans each code file for security issues using
a local Ollama model, and writes:
  - fixed, production-ready versions of files into an output folder
  - a summary report printed to the terminal and saved to report.md

Requirements:
  - Ollama installed and running (https://ollama.com)
  - Model pulled and aliased as 'netherite' (see ollama cp)
  - pip install requests

Usage:
  python security_scanner.py
  (edit PROJECT_DIR below to point at your project)
"""

import os
import re
import time
import requests
from pathlib import Path

# ---------------- CONFIG ----------------
PROJECT_DIR = "./my_project"        # folder containing your project files
OUTPUT_DIR = "./scan_results"       # where fixed files + report go
OLLAMA_URL = "http://localhost:11434/api/generate"
MODEL_NAME = "netherite"
MAX_FILE_CHARS = 1800               # skip/truncate files longer than this so prompts stay fast
FILE_COOLDOWN_SECONDS = 8           # pause between files so the GPU can recover on low-VRAM hardware
OLLAMA_NUM_CTX = 2048               # analysis calls: short input, short output — plenty
OLLAMA_FIX_NUM_CTX = 4096           # fix calls: full file in AND full file back out — needs more room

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

# Purple terminal colors, matching the interactive Netherite CLI
_ACCENT = "\033[38;2;192;132;252m"
_BORDER = "\033[38;2;150;110;220m"
_TEXT = "\033[38;2;214;210;220m"
_DIM = "\033[38;2;135;132;145m"
_GREEN = "\033[38;2;120;220;150m"
_RED = "\033[38;2;235;120;120m"
RESET = "\033[0m"
BOLD = "\033[1m"
# -----------------------------------------


def find_code_files(root_dir):
    """Walk the project directory and return a list of code file paths."""
    files = []
    for dirpath, dirnames, filenames in os.walk(root_dir):
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        for fname in filenames:
            if Path(fname).suffix in CODE_EXTENSIONS:
                files.append(os.path.join(dirpath, fname))
    return files


def query_model(prompt, retries=2, num_ctx=None):
    last_error = None
    for attempt in range(retries + 1):
        try:
            response = requests.post(OLLAMA_URL, json={
                "model": MODEL_NAME,
                "prompt": prompt,
                "system": SYSTEM_PROMPT,
                "stream": False,
                "options": {"num_ctx": num_ctx or OLLAMA_NUM_CTX}
            }, timeout=300)
            response.raise_for_status()
            return response.json()["response"]
        except requests.exceptions.HTTPError as e:
            last_error = e
            if attempt < retries:
                time.sleep(10)
                continue
            raise
    raise last_error


def build_analysis_prompt_a(code, filename):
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


def merge_analysis(result_a, result_b):
    issues_a, summary_a = result_a
    issues_b, summary_b = result_b

    found_a = issues_a.strip().lower().startswith("y")
    found_b = issues_b.strip().lower().startswith("y")
    issues_found = "yes" if (found_a or found_b) else "no"

    parts = []
    if found_a and summary_a.strip() and summary_a.strip().lower() != "none":
        parts.append(summary_a.strip())
    if found_b and summary_b.strip() and summary_b.strip().lower() != "none":
        parts.append(summary_b.strip())

    summary = "\n".join(parts) if parts else "None"
    return issues_found, summary


def build_fix_prompt(code, filename, summary):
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


def parse_analysis_response(raw_response):
    raw_response = re.sub(r"<think>.*?</think>", "", raw_response, flags=re.DOTALL).strip()

    issues_found = "unknown"
    summary = raw_response

    m = re.search(r"ISSUES_FOUND:\s*(.+)", raw_response, re.IGNORECASE)
    if m:
        issues_found = m.group(1).splitlines()[0].strip()

    m = re.search(r"SUMMARY:\s*(.*)", raw_response, re.IGNORECASE | re.DOTALL)
    if m:
        summary = m.group(1).strip()

    return issues_found, summary


def extract_between_markers(text):
    match = re.search(
        r"@@@NETHERITE_FIX_START@@@\s*(.*?)\s*@@@NETHERITE_FIX_END@@@",
        text, re.DOTALL
    )
    if match:
        return match.group(1).strip()
    return clean_code_block(text)


def get_fixed_code(code, rel_path, summary):
    """Dedicated fix call, retried once with a blunter instruction if the
    model returns nothing usable. Returns '' on total failure."""
    for attempt in range(2):
        prompt = build_fix_prompt(code, rel_path, summary)
        if attempt == 1:
            prompt += "\n\nIMPORTANT: You did not return usable code last time. " \
                       "Output ONLY the corrected file between the markers. No other text."
        try:
            raw = query_model(prompt, num_ctx=OLLAMA_FIX_NUM_CTX)
        except (requests.exceptions.ConnectionError, requests.exceptions.Timeout):
            raise
        except Exception:
            continue

        fixed = extract_between_markers(raw)
        if fixed.strip() and len(fixed.strip()) > 5:
            return fixed.strip()

    return ""


def clean_code_block(text):
    """Strip markdown code fences and stray preamble so the saved file is
    pure, production-ready source rather than chat-formatted text."""
    text = text.strip()

    fence_match = re.search(r"```[a-zA-Z0-9_+-]*\n(.*?)```", text, re.DOTALL)
    if fence_match:
        return fence_match.group(1).strip()

    text = re.sub(r"^```[a-zA-Z0-9_+-]*\s*", "", text)
    text = re.sub(r"```\s*$", "", text)
    return text.strip()


def compute_grade(clean_pct, fix_pct, flagged):
    if flagged == 0:
        score = 100
    else:
        score = round(clean_pct * 0.6 + fix_pct * 0.4)

    if score >= 95:
        return "A+", _GREEN, "Immaculate. Ship it.", "🛡️"
    elif score >= 85:
        return "A", _GREEN, "Solid. A couple of nitpicks at most.", "✨"
    elif score >= 70:
        return "B", "\033[38;2;180;220;120m", "Decent shape, worth a second pass.", "🔧"
    elif score >= 55:
        return "C", "\033[38;2;235;180;80m", "It works, but it's holding its breath.", "⚠️"
    elif score >= 35:
        return "D", "\033[38;2;235;140;80m", "Rough around the edges. Prioritize the fixes.", "🩹"
    else:
        return "F", _RED, "This code needs an intervention.", "💀"


def print_report_card(clean_pct, fix_pct, flagged):
    grade, color, verdict, icon = compute_grade(clean_pct, fix_pct, flagged)
    badge = f" {grade} "
    print(f"\n{_BORDER}  ┌{'─' * len(badge)}┐{RESET}")
    print(f"{_BORDER}  │{RESET}{color}{BOLD}{badge}{RESET}{_BORDER}│{RESET}  {icon}  {_TEXT}{verdict}{RESET}")
    print(f"{_BORDER}  └{'─' * len(badge)}┘{RESET}")


def _bar(pct, width=24, color=None):
    if color is None:
        color = _ACCENT
    filled = round(width * max(0, min(100, pct)) / 100)
    return f"{color}{'█' * filled}{RESET}{_DIM}{'░' * (width - filled)}{RESET}"


def print_stats(results):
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

    clean_color = _GREEN if clean_pct >= 70 else \
                  "\033[38;2;235;180;80m" if clean_pct >= 40 else _RED
    fix_color = _GREEN if fix_pct >= 70 else \
                "\033[38;2;235;180;80m" if fix_pct >= 40 else _RED

    print(f"{_TEXT}Clean files    {RESET}{_bar(clean_pct, color=clean_color)}  {clean_color}{clean_pct}%{RESET}  {_DIM}({clean_count}/{total} files){RESET}")
    print(f"{_TEXT}Issues found   {RESET}{_ACCENT}{total_issue_lines}{RESET}{_DIM} total across {flagged} flagged file(s){RESET}")
    if flagged:
        print(f"{_TEXT}Fix rate       {RESET}{_bar(fix_pct, color=fix_color)}  {fix_color}{fix_pct}%{RESET}  {_DIM}({fixed_count}/{flagged} flagged files fixed){RESET}")

    print_report_card(clean_pct, fix_pct, flagged)


def print_report(results):
    """Boxed, colored summary report to the terminal — no raw code dumped
    inline. Fixed code always lives in its own file on disk."""
    total = len(results)
    flagged = sum(1 for r in results.values() if r["issues_found"].lower().startswith("y"))

    print(f"\n{_ACCENT}{'=' * 60}{RESET}")
    print(f"{_ACCENT}  SECURITY SCAN REPORT{RESET}   {_DIM}{flagged}/{total} file(s) flagged{RESET}")
    print(f"{_ACCENT}{'=' * 60}{RESET}\n")
    print_stats(results)

    for rel_path, r in results.items():
        flag = r["issues_found"].strip().lower()
        status_color = _RED if flag.startswith("y") else _GREEN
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

    print(f"\n{_BORDER}{'-' * 60}{RESET}")


def main():
    project_path = Path(PROJECT_DIR)
    output_path = Path(OUTPUT_DIR)
    output_path.mkdir(parents=True, exist_ok=True)

    if not project_path.exists():
        print(f"Project folder not found: {PROJECT_DIR}")
        print("Edit PROJECT_DIR at the top of this script to point at your project.")
        return

    files = find_code_files(project_path)
    if not files:
        print("No code files found to scan. Check PROJECT_DIR and CODE_EXTENSIONS.")
        return

    print(f"Found {len(files)} file(s) to scan.\n")

    results = {}
    report_lines = ["# Security Scan Report\n"]

    for i, file_path in enumerate(files, 1):
        rel_path = os.path.relpath(file_path, project_path)
        print(f"[{i}/{len(files)}] Scanning {rel_path} ...")

        try:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                code = f.read()
        except Exception as e:
            print(f"  Could not read file: {e}")
            continue

        if not code.strip():
            print("  Empty file, skipping.")
            continue

        if len(code) > MAX_FILE_CHARS:
            print(f"  File too large ({len(code)} chars), truncating to {MAX_FILE_CHARS}.")
            code = code[:MAX_FILE_CHARS]

        try:
            raw_a = query_model(build_analysis_prompt_a(code, rel_path))
            time.sleep(2)
            raw_b = query_model(build_analysis_prompt_b(code, rel_path))
        except requests.exceptions.ConnectionError:
            print("  ERROR: Could not connect to Ollama. Is it running? (ollama serve)")
            return
        except requests.exceptions.Timeout:
            print("  ERROR: Model timed out after 300s. Skipping this file.")
            continue
        except requests.exceptions.HTTPError as e:
            print(f"  ERROR: Ollama server error ({e}). Skipping this file.")
            continue
        except Exception as e:
            print(f"  ERROR calling model: {e}")
            continue

        result_a = parse_analysis_response(raw_a)
        result_b = parse_analysis_response(raw_b)
        issues_found, summary = merge_analysis(result_a, result_b)

        used_fallback = False
        try:
            fixed_code = get_fixed_code(code, rel_path, summary)
        except (requests.exceptions.ConnectionError, requests.exceptions.Timeout):
            fixed_code = ""

        if not fixed_code:
            fixed_code = code
            used_fallback = True
            summary = (summary.strip() + "\n\n[WARNING: model could not produce a parseable fix "
                       "after retry — original file copied unchanged.]").strip()

        # Save fixed, production-ready version, preserving folder structure
        fixed_file_path = output_path / rel_path
        fixed_file_path.parent.mkdir(parents=True, exist_ok=True)
        with open(fixed_file_path, "w", encoding="utf-8") as f:
            f.write(fixed_code)

        results[rel_path] = {
            "issues_found": issues_found,
            "summary": summary,
            "fixed_code": fixed_code,
            "fixed_path": str(fixed_file_path),
            "used_fallback": used_fallback
        }

        if i < len(files):
            time.sleep(FILE_COOLDOWN_SECONDS)

        report_lines.append(f"## {rel_path}")
        report_lines.append(f"**Issues found:** {issues_found}\n")
        report_lines.append(f"{summary}\n")
        report_lines.append(f"Fixed version saved to: `{fixed_file_path}`\n")
        report_lines.append("---\n")

    report_path = output_path / "report.md"
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("\n".join(report_lines))

    if results:
        print_report(results)
    print(f"{_DIM}Full report saved to: {report_path}{RESET}")
    print(f"{_DIM}Fixed files saved under: {output_path}{RESET}")


if __name__ == "__main__":
    main()