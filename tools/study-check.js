#!/usr/bin/env node
// Runs every code sample in assets/learn/*.js with Python and checks what it prints.
// Needs python3 on your computer. Run after editing the study material:  node tools/study-check.js
"use strict";
const fs = require("fs"), os = require("os"), path = require("path"), vm = require("vm");
const { spawnSync } = require("child_process");
const dir = path.join(__dirname, "..", "assets", "learn");
const box = { window: {} };
fs.readdirSync(dir).filter((f) => f.endsWith(".js")).forEach((f) => vm.runInNewContext(fs.readFileSync(path.join(dir, f), "utf8"), box));
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "study-"));
const tidy = (s) => s.split("\n").map((l) => l.trimEnd()).join("\n").trim();
let ran = 0;
const bad = [];
const run = (code) => {
  ran++;
  const r = spawnSync("python3", ["-I", "-W", "ignore", "-c", code], { cwd: tmp, encoding: "utf8" });
  const err = r.status === 0 ? "" : ((r.stderr || "").trim().split("\n").pop() || "error").split(":")[0];
  return { out: tidy(r.stdout || ""), err };
};
for (const [course, weeks] of Object.entries(box.window.ORIX_STUDY)) {
  weeks.forEach((wk, w) => {
    wk.sheets.forEach((s) => {
      if (s.o == null) {
        const r = spawnSync("python3", ["-I", "-c", "import ast,sys; ast.parse(sys.stdin.read())"], { input: s.c, encoding: "utf8" });
        ran++;
        if (r.status) bad.push(`${course} week ${w} "${s.t}": does not parse`);
        return;
      }
      const r = run(s.c);
      if (r.err || r.out !== tidy(s.o)) bad.push(`${course} week ${w} "${s.t}": printed ${JSON.stringify(r.out)} ${r.err}, page says ${JSON.stringify(s.o)}`);
    });
    wk.warm.forEach((q, k) => {
      const r = run(q.c);
      const got = r.err ? (r.out ? `${r.out}\n!${r.err}` : "An error") : r.out;
      const said = q.v != null ? q.v : q.a[q.i];
      const flat = (x) => x.replace(/\s+/g, " ");
      if (flat(got) !== flat(said)) bad.push(`${course} week ${w} warm-up ${k + 1}: printed ${JSON.stringify(got)}, answer says ${JSON.stringify(said)}`);
    });
  });
}
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`Study check: ${ran} samples run, ${bad.length} wrong`);
bad.forEach((b) => console.log("  WRONG  " + b));
process.exit(bad.length ? 1 : 0);
