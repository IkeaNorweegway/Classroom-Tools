#!/usr/bin/env node
// Nothing-lost check for the editorial redesign. Compares the main content of
// every student landing, grade, strand, materials-index and unit page between a
// classic build (master's dist) and the current dist: the set of hrefs and the
// set of step hints must match.
// Allowed differences, reported separately: the duplicate warm-up action card, the
// Math 7/8/9 path hints (replaced by approved taglines), "#fragment" links added
// by the editorial hero, and the strand quick links (new links, Math strand pages).
// Usage: node scripts/check_editorial_links.mjs <classic-dist> <new-dist>
import fs from 'node:fs';
import path from 'node:path';

const [A, B] = process.argv.slice(2);
if (!A || !B) { console.error('usage: check_editorial_links.mjs <classic-dist> <new-dist>'); process.exit(2); }

const SKIP = /(^|\/)(parents|teacher|teachers|view|practice|potd|pat-prep|word-problems|fr|resources|style-try|search-index)(\/|$)|\/units\/[^/]+\/lesson|^index\.html$|^materials\/view/;
const COURSES = ['materials', 'units', 'math7', 'math8', 'math9', 'science7', 'social7', 'social8', 'social9', 'steam', 'cefl', 'ela5'];

function walk(dir, out = []) {
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, f.name);
    if (f.isDirectory()) walk(p, out); else if (f.name === 'index.html') out.push(p);
  }
  return out;
}
const decode = (s) => s.replace(/&amp;/g, '&').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
function main(html) { const m = html.match(/<main[\s\S]*?<\/main>/); return m ? m[0] : ''; }
function hrefs(m) {
  return new Set([...m.matchAll(/<a\b[^>]*?\shref="([^"]*)"/g)].map((x) => x[1]).filter((h) => !h.startsWith('#')).map((h) => h.replace(/\/$/, '')));
}
function hints(m) {
  const out = new Set();
  for (const x of m.matchAll(/<p class="mt-1\.5 pl-1 text-sm text-slate-500"[^>]*>([\s\S]*?)<\/p>/g)) out.add(decode(x[1]));
  for (const x of m.matchAll(/<p class="ed-hint"[^>]*>([\s\S]*?)<\/p>/g)) out.add(decode(x[1]));
  return out;
}
const diff = (a, b) => [...a].filter((x) => !b.has(x));

const pages = walk(A).map((p) => path.relative(A, p)).filter((r) => COURSES.includes(r.split('/')[0]) && !SKIP.test(r.replace(/index\.html$/, '')));
let n = 0, edit = 0;
const real = [], expected = [];
for (const rel of pages) {
  const pb = path.join(B, rel);
  if (!fs.existsSync(pb)) { real.push(`${rel}: missing in new build`); continue; }
  const a = main(fs.readFileSync(path.join(A, rel), 'utf8'));
  const b = main(fs.readFileSync(pb, 'utf8'));
  n++;
  if (!(b.includes("ed-page") || b.includes("ed-zone"))) continue;
  edit++;
  const math = /^math[789]\//.test(rel);
  const ha = hrefs(a), hb = hrefs(b);
  const lost = diff(ha, hb), added = diff(hb, ha);
  const ta = hints(a), tb = hints(b);
  const lostHints = diff(ta, tb), addedHints = diff(tb, ta);
  for (const h of lost) {
    // The warm-up card is dropped from "Before the test" when "Get ready" already has it.
    if (h.includes('-prereq-practice-') && hb.has(h)) continue;
    real.push(`${rel}: LOST href ${h}`);
  }
  for (const h of added) expected.push(`${rel}: new href ${h}`);
  for (const t of lostHints) (math ? expected : real).push(`${rel}: ${math ? 'math hint replaced' : 'LOST hint'}: ${t}`);
  for (const t of addedHints) expected.push(`${rel}: new hint ${t}`);
}
console.log(`${pages.length} pages in scope, ${n} compared, ${edit} are editorial.`);
console.log(`\nNot allowed (${real.length}):`); real.forEach((x) => console.log('  ' + x));
const kinds = {};
for (const e of expected) { const k = e.replace(/^[^:]+: /, '').split(' ')[0] + ' ' + e.replace(/^[^:]+: /, '').split(' ')[1]; kinds[k] = (kinds[k] || 0) + 1; }
console.log(`\nAllowed/added differences (${expected.length}):`, kinds);
if (process.env.VERBOSE) expected.forEach((x) => console.log('  ' + x));
process.exit(real.length ? 1 : 0);
