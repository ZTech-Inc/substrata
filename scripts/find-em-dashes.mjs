#!/usr/bin/env node
// find-em-dashes.mjs: list every em dash (U+2014), en dash (U+2013), and every
// "--" used as a dash, in a project's source and markdown files.
// Exit 0 if clean, 1 if anything is found.
//
// Usage:
//   node find-em-dashes.mjs [dir|file]   defaults to cwd; an explicit file is
//                                        scanned directly, regardless of extension
//   node find-em-dashes.mjs --selftest   verify the detector itself; exits non-zero
//                                        on any regression (wire into CI / hooks)
//
// Detection rules:
//   - U+2014 EM DASH and U+2013 EN DASH are ALWAYS flagged. This house style is
//     ASCII-punctuation only: use commas, colons, semicolons, periods, parentheses.
//   - "--" is flagged only when it reads as a dash (whitespace or word adjacency),
//     never a CLI flag ("--noEmit"), a CSS var ("--font-display"), a decrement
//     ("a--b" / "i--;"), a markdown rule ("---"), an HTML comment ("<!-- -->"),
//     or a "--" inside a URL.
//
// The dash characters are referenced ONLY by \u escape below, never as literal
// glyphs, so this file stays pure ASCII and cannot be corrupted by an em-dash
// sweep of its own source (the original bug this guards against).

import { readdir, readFile, stat } from "node:fs/promises";
import { extname, basename, join } from "node:path";

const EM = "\u2014"; // EM DASH (referenced by \u escape, never a literal glyph)
const EN = "\u2013"; // EN DASH (referenced by \u escape, never a literal glyph)
const EM_OR_EN = new RegExp("[" + EM + EN + "]");
// "--" with whitespace/word adjacency that reads as a sentence dash. Excludes
// "--flag", "a--b", and bare "--" with a word char immediately after.
const DASH_DASHES = /(?<![\w/-])--(?=\s)|(?<=\s)--(?![\w-])|(?<=\w)\s--\s(?=\w)/;

const SKIP_DIRS = new Set([
  "node_modules", ".next", ".git", "dist", "build", "out", "coverage",
  ".turbo", ".vercel", ".portfolio-factory", ".impeccable", ".claude",
]);

// Extensions scanned during DIRECTORY traversal. An explicitly-passed single file
// is scanned regardless of extension (the caller chose it deliberately, e.g. a
// hook handing us the path that was just edited, or a quick .txt repro).
const TEXT_EXT = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs",
  ".css", ".scss", ".json", ".html", ".md", ".mdx",
]);

const SELF = "find-em-dashes.mjs";

// Classify one file's content. Returns [{ line, text, kind }]. One hit per line:
// an em/en dash takes priority over a "--" on the same line.
function scanContent(content) {
  const out = [];
  const lines = content.split(/\r?\n/);
  lines.forEach((line, i) => {
    if (EM_OR_EN.test(line)) {
      const kind = line.includes(EM) ? "em-dash (U+2014)" : "en-dash (U+2013)";
      out.push({ line: i + 1, text: line.trim(), kind });
      return;
    }
    const looksLikeNonDash =
      /https?:\/\/\S*--/.test(line) || // URL containing --
      /<!--|-->/.test(line) ||          // HTML comment marker
      /^\s*---+\s*$/.test(line);        // markdown rule / YAML fence (--- or longer)
    if (!looksLikeNonDash && DASH_DASHES.test(line)) {
      out.push({ line: i + 1, text: line.trim(), kind: "double-hyphen-as-dash" });
    }
  });
  return out;
}

const hits = [];

async function scanFile(file) {
  let content;
  try {
    content = await readFile(file, "utf8");
  } catch {
    return;
  }
  for (const h of scanContent(content)) hits.push({ file, ...h });
}

async function walk(dir) {
  let entries;
  try {
    entries = await readdir(dir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of entries) {
    if (SKIP_DIRS.has(e.name)) continue;
    const full = join(dir, e.name);
    if (e.isDirectory()) {
      await walk(full);
    } else if (e.isFile()) {
      if (!TEXT_EXT.has(extname(e.name))) continue;
      if (basename(e.name) === SELF) continue;
      await scanFile(full);
    }
  }
}

// --- self-test: assert the detector against known fixtures. Fixtures use \u
// escapes (never literal glyphs), so the test cannot rot if someone "cleans" this
// file. Run: node scripts/find-em-dashes.mjs --selftest
function selftest() {
  const cases = [
    { s: "a " + EM + " b", expect: true, why: "em dash U+2014 between words" },
    { s: "1990" + EN + "1995", expect: true, why: "en dash U+2013 in a range" },
    { s: "a " + EN + " b", expect: true, why: "en dash U+2013 used as a dash" },
    { s: "foo -- bar", expect: true, why: "double hyphen used as a dash" },
    { s: "the value -- which is large -- wins", expect: true, why: "paired -- parenthetical" },
    { s: "run tsc --noEmit now", expect: false, why: "CLI flag --noEmit" },
    { s: "npx playwright --version", expect: false, why: "CLI flag --version" },
    { s: "  --font-display: 1px;", expect: false, why: "CSS custom property --name" },
    { s: "for (let i = n; i > 0; i--) {}", expect: false, why: "decrement i--" },
    { s: "count-- ;", expect: false, why: "postfix decrement count--" },
    { s: "---", expect: false, why: "markdown rule / YAML fence ---" },
    { s: "<!-- a comment -->", expect: false, why: "HTML comment" },
    { s: "see https://x.test/a--b path", expect: false, why: "-- inside a URL" },
    { s: "plain ascii line, no dashes at all", expect: false, why: "clean line" },
    { s: "a hyphenated-word is fine", expect: false, why: "single hyphen in a word" },
  ];
  let failed = 0;
  for (const c of cases) {
    const got = scanContent(c.s).length > 0;
    const ok = got === c.expect;
    if (!ok) failed++;
    console.log(
      "  [" + (ok ? "PASS" : "FAIL") + "] " + c.why +
      ": expected " + (c.expect ? "FLAG" : "clean") +
      ", got " + (got ? "FLAG" : "clean"),
    );
  }
  if (failed > 0) {
    console.error("SELFTEST FAILED: " + failed + " case(s). The detector has regressed.");
    process.exit(1);
  }
  console.log("SELFTEST OK: all " + cases.length + " detector cases pass.");
  process.exit(0);
}

const arg = process.argv[2];
if (arg === "--selftest") {
  selftest();
}

const ROOT = arg || process.cwd();
const rootStat = await stat(ROOT).catch(() => null);

if (rootStat && rootStat.isFile()) {
  // Explicit file: scan it regardless of extension (the caller chose it), but
  // still respect skip-dirs and never scan this script itself.
  const inSkipped = ROOT.split(/[\\/]/).some((seg) => SKIP_DIRS.has(seg));
  if (!inSkipped && basename(ROOT) !== SELF) {
    await scanFile(ROOT);
  }
} else {
  await walk(ROOT);
}

if (hits.length === 0) {
  console.log("OK: no em dashes (U+2014), en dashes (U+2013), or double-hyphen dashes found.");
  process.exit(0);
}

console.log(
  "Found " + hits.length +
  " occurrence(s) to fix (replace with commas, colons, semicolons, periods, or parentheses; never change meaning):\n",
);
for (const h of hits) {
  const rel = h.file.startsWith(ROOT) ? h.file.slice(ROOT.length).replace(/^[\\/]+/, "") : h.file;
  console.log("  " + rel + ":" + h.line + "  [" + h.kind + "]  " + h.text);
}
process.exit(1);
