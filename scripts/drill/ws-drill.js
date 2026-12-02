/* ===== PRINT DRILL (Worksheet Creator only) =====
   Stands in for the trainer shell so each trainer's model and view run unchanged on a printable page.
   The drawing kit below is copied from shell.js at build time (ws-build.sh), so pictures match the trainers.
   Colours are print colours: dark ink on white, each hue darkened so it reads on paper and in greyscale.
   DRILL.boot(PAGE) does not start a trainer: it records the page's tabs under DRILL.cur (the topic being loaded). */
const DRILL = (() => {
  const $ = id => document.getElementById(id);
  const NS = 'http://www.w3.org/2000/svg';
  const RM = true;                     // no motion: later() and tween() finish at once
  const gen = 0, timers = [];
  const C = { stage: '#ffffff', grid: '#eef1f5', grid2: '#d9dee6', axis: '#222831', tick: '#4a5361', text: '#111418', muted: '#4f5866',
    blue: '#1769aa', yellow: '#9a6b00', teal: '#0f7a64', gold: '#b45309', green: '#2e7d32', red: '#c62828', pink: '#a3266f', edge: '#b9c1cc', panel: '#f4f6f9' };
@@KIT@@
  const reg = {};
  return { C, el, tx, mtx, frac, plane, numLine, later, tween, fmt, pt, defs, mathHTML, fracHTML, qHTML, reg, cur: null,
    boot(P) { reg[DRILL.cur] = P; } };
})();
