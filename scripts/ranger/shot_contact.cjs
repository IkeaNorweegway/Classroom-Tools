// Valley Ranger · art contact sheet shots and checks:
//   node scripts/ranger/shot_contact.cjs
// Saves scripts/ranger/shots/contact-<group>.png and checks that every species, field note,
// rare scene and person draws, and that each species' drawn height is within 15% of its size.
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'scripts/ranger/contact.html');
const SDIR = path.join(__dirname, 'shots');
fs.mkdirSync(SDIR, { recursive: true });

(async () => {
  const p = await open(PAGE, { w: 1400, h: 900 });
  const E = e => p.eval(e);
  let fail = 0;
  const bad = m => { fail++; console.log('FAIL ' + m); };

  // Every id draws at least one pixel.
  const probes = await E('CONTACT.probeAll()');
  if (!probes.length) bad('no drawings reported');
  probes.forEach(r => { if (!r.px) bad(r.kind + ' ' + r.id + ' draws nothing'); });

  // Species heights within +/-15% of size.
  const meas = await E('CONTACT.measureAll()');
  meas.forEach(m => {
    if (!m.size) return;
    const d = Math.abs(m.height - m.size) / m.size;
    if (d > 0.15) bad('height ' + m.id + ': drew ' + m.height + ' px, size ' + m.size + ' (' + (d * 100).toFixed(1) + '% off)');
  });

  const groups = await E('CONTACT.groups');
  for (const g of groups) {
    const h = await E('CONTACT.render(' + JSON.stringify(g) + ')');
    await p.resize(1400, h);
    await sleep(80);
    await p.shot(path.join(SDIR, 'contact-' + g + '.png'));
    console.log('shot contact-' + g + '.png  (1400x' + h + ')');
  }

  if (p.logs.length) { p.logs.forEach(l => console.log('CONSOLE ' + l)); bad('console errors/warnings on the page'); }
  console.log(fail ? ('FAILED ' + fail) : ('ok ' + groups.length + ' contact sheets, ' + probes.length + ' drawings, heights within 15%'));
  await p.close();
  if (fail) process.exitCode = 1;
})();
