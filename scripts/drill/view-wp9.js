/* ===================== PAGE: tabs (pictures and the step chain are in wp.js) ===================== */
const NOTES9 = {
  rn: { notes: '../notes/rational-numbers/math9-rational-numbers-notes-answers-v1.html' },
  sr: { notes: '../notes/square-roots/math9-square-roots-notes-answers-v1.html' },
  pe: { notes: '../notes/powers-exponents/math9-powers-notes-answers-v1.html', sep: '·' },
  lr: { notes: '../notes/linear-relations/math9-linear-relations-notes-answers-v1.html' },
  le: { notes: '../notes/linear-equations/math9-linear-equations-notes-answers-v1.html' },
  po: { notes: '../notes/polynomials/math9-polynomials-notes-answers-v1.html' },
  cg: { notes: '../notes/circle-geometry/math9-circle-geometry-notes-answers-v1.html' },
  me: { notes: '../notes/measurement/math9-measurement-notes-answers-v1.html' },
  si: { notes: '../notes/similarity/math9-similarity-notes-answers-v1.html' },
  st: { notes: '../notes/statistics/math9-statistics-notes-answers-v1.html' },
  pr: { notes: '../notes/probability/math9-probability-notes-answers-v1.html' }
};
// Each item opens the notes at its own section (RN2, LR3, PO6 ...).
const link9 = topic => it => Object.assign({ sec: +it.code.replace(/\D/g, '') }, NOTES9[it.topic || topic]);
// Part C: test-style situations in linked parts (wpc.js), one tab for every unit that has them; students pick the units.
const UNITC = { rn: 'Rational', sr: 'Roots', pe: 'Powers', lr: 'Relations', le: 'Equations', po: 'Polynomials', cg: 'Circles', me: 'Solids', si: 'Similarity', st: 'Scatter', pr: 'Probability' };
const tabC = () => WPC.tab({ id: 'pc', code: 'TEST', name: 'Part C', link: it => link9(it.topic)(it), notes: NOTES9.pe.notes, sep: NOTES9.pe.sep,
  units: Object.keys(UNITC).filter(id => WPC.SCEN[id]).map(id => ({ id, code: id.toUpperCase(), name: UNITC[id] })) });
const tab9 = (id, code, name) => WP.tab(Object.assign({ id, code, name, gen: n => MODEL.gen(id, n), link: link9(id) }, NOTES9[id]));
const PAGE = {
  key: 'math9-word-problems-trainer-v1', course: 'Math 9 · Word problems', title: 'Word Problems',
  notes: NOTES9.rn.notes,
  tabs: [
    tab9('rn', 'RN', 'Rational'), tab9('sr', 'SR', 'Roots'), tab9('pe', 'PE', 'Powers'),
    tab9('lr', 'LR', 'Relations'), tab9('le', 'LE', 'Equations'), tab9('po', 'PO', 'Polynomials'),
    tab9('cg', 'CG', 'Circles'), tab9('me', 'ME', 'Solids'), tab9('si', 'SI', 'Similarity'),
    tab9('st', 'ST', 'Scatter'), tab9('pr', 'PR', 'Probability'),
    WP.tab({ id: 'mix', code: 'All', name: 'Mixed', gen: n => MODEL.genMix(n), link: link9('rn'), notes: NOTES9.rn.notes }),
    tabC()
  ]
};
DRILL.boot(PAGE);
