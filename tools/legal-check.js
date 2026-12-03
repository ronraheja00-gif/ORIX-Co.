#!/usr/bin/env node
// Legal and claims check for the site. Run before every publish:  node tools/legal-check.js
// It reads the files as text (nothing is executed) and exits with code 1 if a rule fails.
// It is a safety net, not legal advice.
"use strict";
const fs = require("fs");
const path = require("path");
const root = path.join(__dirname, "..");
const read = (f) => fs.readFileSync(path.join(root, f), "utf8");
const js = read("script.js");
const sql = read("supabase/schema.sql");
const pages = fs.readdirSync(root).filter((f) => f.endsWith(".html"));
// Strip comments so rules apply to what visitors see, not to notes for you.
const code = js.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "").replace(/\s\/\/ .*$/gm, "");
const visibleHtml = pages.map((f) => [f, read(f).replace(/<!--[\s\S]*?-->/g, "").replace(/<script[\s\S]*?<\/script>/g, "")]);

const fails = [];
const warns = [];
const ok = [];
const rule = (name, pass, detail, warnOnly) => (pass ? ok : warnOnly ? warns : fails).push(pass ? name : `${name}: ${detail}`);
const strings = (src) => [...src.matchAll(/"((?:[^"\\]|\\.)*)"/g)].map((m) => m[1]);

// 1. No guaranteed outcomes (Consumer Protection Act 2019; CCPA coaching-ad guidelines 2024).
const claimRe = /\b100\s*%\s*[a-z]|guarantee[ds]?\b|assured (job|placement|internship)|sure[- ]shot/i;
const badClaims = [...strings(code), ...visibleHtml.map(([, t]) => t.replace(/<[^>]+>/g, " "))].filter((s) => claimRe.test(s));
rule("No '100%' or guaranteed-outcome claims", !badClaims.length, badClaims.map((s) => `"${s.trim().slice(0, 80)}"`).join("; "));

// 2. CS50 lectures are never sold (CC BY-NC-SA non-commercial; YouTube terms forbid charging
//    for embedded videos). They play only on resources.html, free and with no account;
//    the paid guided track sells our own service and never gates the video.
const course = js.slice(js.indexOf("courses: {"), js.indexOf("programs: {"));
const paid = /\baccess:\s*{/.test(course);
const fStart = code.indexOf('"free-courses"(el)');
const fEnd = code.indexOf("\n    },\n", fStart);
const aStart = code.indexOf("function aiSection(");
const aiBlock = aStart < 0 ? "" : code.slice(aStart, code.indexOf("\n  }\n", aStart));
const freeBlock = (fStart < 0 ? "" : code.slice(fStart, fEnd)) + "\n" + aiBlock;
const embedRe = /youtube(-nocookie)?\.com\/embed|player\.vimeo\.com/;
rule("Video embeds live only in the Resources renderer", !embedRe.test(code.replace(code.slice(fStart, fEnd), "").replace(aiBlock, "")), "an embed URL is outside the free-courses renderer");
rule("Resources page has no price, sign-in or payment", freeBlock && !/₹|price|backend\(|sb\.|rpc\(|has_course_access/.test(freeBlock) && !/<script[^>]*supabase/i.test(read("resources.html")), "resources.html must stay free and account-free");
rule("Only resources.html may frame video (CSP)", pages.every((f) => (f === "resources.html" ? /frame-src https:\/\/www\.youtube-nocookie\.com;/.test(read(f)) : /frame-src 'none'/.test(read(f)))), "frame-src must be 'none' everywhere else, and only youtube-nocookie on resources.html");
rule("Resources page (free lectures) is linked from every page's menu", pages.filter((f) => f !== "resources.html" && f !== "404.html").every((f) => /href="resources\.html"/.test(read(f))), "add the Resources link to the nav");
rule("Watch on the paid course opens the free player", /window\.open\(`resources\.html#/.test(code), "Watch must open resources.html");
const accessNote = (course.match(/access:\s*{[\s\S]*?\bnote:\s*"([^"]*)"/) || [])[1] || "";
rule("Paid track is sold as our service, not the lectures", !paid || (/covers Adore's guided track/i.test(accessNote) && !/(lecture|video|course) access/i.test(accessNote)), "access.note must say the payment covers the guided track");
// Business rule: "free" lectures are talked about only on resources.html.
const fc = code.indexOf("freeCourses: {");
const metaFree = code.indexOf('    free: {\n      title: "Resources');
const sharedCopy = (code.slice(0, fc) + code.slice(code.indexOf("\n  },\n", fc))).replace(metaFree < 0 ? "" : code.slice(metaFree, code.indexOf("},", metaFree)), "");
const freeTalk = /\bfree\b[^".]{0,40}\b(course|lecture|video)s?|\b(course|lecture|video)s?\b[^".]{0,40}\bfree\b/i;
const freeHits = [
  ...strings(sharedCopy.replace(code.slice(fStart, fEnd), "").replace(aiBlock, "")).filter((t) => freeTalk.test(t)),
  ...visibleHtml.filter(([f, t]) => f !== "resources.html" && freeTalk.test(t.replace(/<[^>]+>/g, " "))).map(([f]) => f),
];
rule("'Free' courses are mentioned only on the Resources page", !freeHits.length, freeHits.join("; ").slice(0, 200));
const payPages = pages.filter((f) => /data-pay\b/.test(read(f)));
rule("Every payment window has the no-refund checkbox before the QR", payPages.length > 0 && payPages.every((f) => /data-pay-agree/.test(read(f)) && /no refunds/i.test(read(f))), payPages.join(", "));
rule("CS50 credit and licence line present", /CC BY-NC-SA 4\.0/.test(course) && /not affiliated/i.test(course), "credit line must name CC BY-NC-SA 4.0 and say not affiliated");
rule("Certificate says it is not a Harvard/CS50 credential", /not issued by[^"]*Harvard/i.test(js), "certificate small print missing");

// 3. No fake reference prices (CP Act s.2(28); Dark Patterns Guidelines 2023).
for (const m of js.matchAll(/regularPrice:\s*(\d+),\s*offerEnds:\s*"([^"]*)"/g)) {
  const [, reg, ends] = m;
  if (Number(reg) > 0) {
    const d = new Date(`${ends}T23:59:59`);
    rule(`Struck-out price ₹${reg} has a real end date`, ends && !isNaN(d), "not shown until you set offerEnds to the date the price really goes up", true);
    if (ends && !isNaN(d)) rule(`Launch offer ending ${ends} is still running`, d > new Date(), "offer has ended: charge the regular price everywhere or remove regularPrice", true);
  }
}
const staticStrike = visibleHtml.filter(([, t]) => /<s>|<del>|<strike>/i.test(t)).map(([f]) => f);
rule("No hard-coded struck-out prices in HTML", !staticStrike.length, staticStrike.join(", "));

// 4. Third-party logos: only in the "Find courses from" bar, the course source credit and the video poster.
const logoUses = (js.match(/assets\/sources\/harvard\.png/g) || []).length;
rule("Harvard logo used in at most 2 config places (bar + course source)", logoUses <= 2, `${logoUses} uses`);
const htmlLogo = visibleHtml.filter(([, t]) => /assets\/sources\//.test(t)).map(([f]) => f);
rule("No third-party logos hard-coded in HTML pages", !htmlLogo.length, htmlLogo.join(", "));
rule("No Harvard/CS50 marks in our own badge or certificate", !/harvard|veritas|cs50/i.test(read("assets/institute/python-course-badge.svg")) && !/assets\/sources\//.test(read("certificate.html")), "badge or certificate uses Harvard/CS50 marks");
const note = (js.match(/\bnote:\s*"(Names and logos[^"]*)"/) || [])[1] || "";
rule("Logo bar small print present", /not affiliated/i.test(note) && /belong to their owners/i.test(note), "sources.note must stay");

// 5. Only real partners / no fabricated placement claims.
const placement = (js.match(/PLACEMENT_CLAIM:\s*"([^"]*)"/) || [])[1] || "";
rule("Placement claim is not an outcome promise", !claimRe.test(placement), placement);

// 6. Payments: prices on the site match the database; no-refund terms shown before paying.
const dbPrice = (id) => Number((sql.match(new RegExp(`\\('${id}',\\s*'[^']*',\\s*(\\d+)`)) || [])[1]);
for (const m of js.matchAll(/buy:\s*{\s*id:\s*"([^"]+)",\s*price:\s*(\d+)/g)) rule(`Price of ${m[1]} matches database`, dbPrice(m[1]) === Number(m[2]), `site ₹${m[2]}, database ₹${dbPrice(m[1])}`);
for (const m of js.matchAll(/access:\s*{\s*id:\s*"([^"]+)",[\s\S]*?price:\s*(\d+)/g)) rule(`Price of ${m[1]} matches database`, dbPrice(m[1]) === Number(m[2]), `site ₹${m[2]}, database ₹${dbPrice(m[1])}`);
rule("No-refund terms are agreed before payment", /agree:\s*"I understand that all sales are final/.test(js), "terms checkbox text missing");

// 7. Secrets never ship in the site.
const secretRe = /service_role"?\s*[:=]\s*"ey|sb_secret_|-----BEGIN [A-Z ]*PRIVATE KEY/;
const leaked = ["script.js", ...pages].filter((f) => secretRe.test(read(f)));
rule("No secret keys in site files", !leaked.length, leaked.join(", "));

// 8. Privacy: every page sets the security policy and a referrer policy.
const noCsp = pages.filter((f) => !/Content-Security-Policy/.test(read(f)) || !/name="referrer"/.test(read(f)));
rule("Every page has CSP and referrer policy", !noCsp.length, noCsp.join(", "));

console.log(`\nLegal check: ${ok.length} passed, ${warns.length} warnings, ${fails.length} failed\n`);
for (const w of warns) console.log("  WARN  " + w);
for (const f of fails) console.log("  FAIL  " + f);
if (!fails.length && !warns.length) console.log("  All rules pass.");
process.exit(fails.length ? 1 : 0);
