// Valley Ranger · one screenshot per state-art item and state:
//   node scripts/ranger/shot_art.cjs
// Saves scripts/ranger/shots/art-<item>-<state>.png at 1366×768, with the hover pop-up shown.
const path = require('path'), fs = require('fs');
const { open, sleep } = require('./cdp.cjs');
const ROOT = path.join(__dirname, '../..');
const PAGE = 'file://' + path.join(ROOT, 'public/materials/sci7-valley-ranger-game-v1.html');
const SDIR = path.join(__dirname, 'shots');
fs.mkdirSync(SDIR, { recursive: true });

(async () => {
  const p = await open(PAGE + '?debug=1&seed=11', { w: 1366, h: 768 });
  const E = e => p.eval(e);
  await E('document.querySelector("#vr-p-title .vr-btn.big")?.click(); while(RANGER.VR.ui.blocking()) RANGER.VR.ui.closeTop(); document.querySelector("#vr-radio button").click(); document.querySelector("#vr-tut .vr-btn.ghost").click()');
  await sleep(100);

  const items = await E('RANGER.VR.stateArt.STATE_ART.map(i=>({id:i.id,name:i.name,region:i.region,at:i.at,meter:i.meter,needs:i.needs,phase:i.phase,states:i.states.map(s=>({id:s.id,min:s.min,max:s.max,meter:s.meter,pop:s.pop}))}))');
  const regions = await E('RANGER.data.REGIONS.map(r=>({n:r.n,strip:r.strip}))');
  let made = 0;

  for (const item of items) {
    const strip = (regions.find(r => r.n === item.region) || {}).strip;
    for (const st of item.states) {
      const meterKey = st.meter || item.meter;
      const value = st.min !== undefined ? st.min : st.max;
      await E('RANGER.state().art = {};');
      if (item.needs) await E('RANGER.flag(' + JSON.stringify(item.needs) + ', true)');
      if (item.phase) await E('RANGER.state().clock.phase = ' + item.phase[0] + '; RANGER.state().clock.t = 9');
      // Stand a little to the side so the ranger does not hide the drawing.
      await E('RANGER.place(' + (item.at[0] + 0.18) + ', ' + JSON.stringify(strip) + ')');
      await E('RANGER.art(' + JSON.stringify(meterKey) + ', ' + value + ')');
      await E('RANGER.draw()');
      if (st.pop !== null) {
        // Pick a point inside the art hit that no later hit (landmark, sign, border) covers,
        // so the pop-up shows the state's own line and not a landmark's.
        const hb = await E('(()=>{const H=RANGER.G.hits,k=RANGER.G.view.k,id=' + JSON.stringify(item.id) + ';' +
          'const h=H.find(h=>h.kind==="art"&&h.ref.id===id);if(!h)return null;const at=H.indexOf(h);' +
          'for(let fy=0.12;fy<=0.88;fy+=0.08)for(let fx=0.12;fx<=0.88;fx+=0.08){' +
          'const x=h.x+h.w*fx,y=h.y+h.h*fy;' +
          'if(!H.slice(at+1).some(b=>x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h))return [x*k,y*k];}' +
          'return [(h.x+h.w/2)*k,(h.y+h.h/2)*k]})()');
        if (hb) { await p.move(hb[0], hb[1]); await sleep(80); }
        const shown = await E('(()=>{const e=document.getElementById("vr-pop");return e.hidden?null:e.textContent})()');
        if (shown !== item.name + st.pop) {
          console.error('POP MISMATCH ' + item.id + '/' + st.id + ': ' + JSON.stringify(shown));
          process.exitCode = 1;
        }
      }
      await p.shot(path.join(SDIR, 'art-' + item.id + '-' + st.id + '.png'));
      made++;
      await p.move(5, 400);
    }
  }

  console.log('ok ' + made + ' screenshots in scripts/ranger/shots/');
  await p.close();
})();
