// Say It, Trace It: every line the trainer can say aloud, as JSON (read by voice_eleven.py and test_core.cjs).
//   node scripts/say-trace/voice_lines.cjs [words-file]      (default: words-interactions-ecosystems.js)
// lines: whole lines played as recorded (words, descriptions, facts, sentences, button labels, praise, settings).
// words: single words for Tap word, said on their own (lowercase, no punctuation).
const fs = require('fs'), vm = require('vm'), path = require('path');
const dir = path.join(__dirname, '..', '..', 'public', 'materials', 'sci7-say-trace');

function collect(wordsFile) {
  const ctx = { console }; ctx.globalThis = ctx; ctx.window = undefined; vm.createContext(ctx);
  ['saytrace-core.js', wordsFile].forEach(f => vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f }));
  const WORDS = ctx.ST.words.WORDS;
  const js = fs.readFileSync(path.join(dir, 'saytrace.js'), 'utf8');
  const lines = new Set(), words = new Set();
  const key = t => String(t).replace(/\s+/g, ' ').trim();
  const wkey = t => String(t).toLowerCase().replace(/[‘’]/g, "'").replace(/[^a-z0-9'-]/g, '');
  WORDS.forEach(w => [w.word, w.def, w.sentence].concat(w.facts || []).forEach(l => {
    lines.add(key(l));
    l.split(/\s+/).map(wkey).filter(Boolean).forEach(x => words.add(x));
  }));
  // button labels: btn(act, icon, 'Label' …) and data-say="…" written in the page code
  for (const m of js.matchAll(/btn\('[^']+', '[^']+', '([^']+)'/g)) lines.add(key(m[1]));
  for (const m of js.matchAll(/data-say="([A-Za-z][^"$]*)"/g)) lines.add(key(m[1]));
  // fixed lines: anything in a VOICE_LINES list in saytrace.js
  const fixed = js.match(/const VOICE_LINES = \[([^\]]*)\]/);
  if (fixed) for (const m of fixed[1].matchAll(/'([^']+)'/g)) lines.add(key(m[1]));
  return { lines: [...lines].sort(), words: [...words].sort() };
}

if (require.main === module) process.stdout.write(JSON.stringify(collect(process.argv[2] || 'words-interactions-ecosystems.js'), null, 1));
module.exports = { collect };
