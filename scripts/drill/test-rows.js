<script>
/* Works out what the student is shown. SHOWN.run plays Level 3 items of one tab, presses Show, and checks the prompt and
   every line drawn with the rows kit.
   spec(item, answer) -> { yes, no, want, sub, prompt }
     yes   list of values of the letters, such as [{ x: 3 }]: every line with = < > ≤ ≥ must be true for each
     no    list of values for which a line must be false (only lines that use one of those letters)
     want  function(values) or a number: what a line with no relation sign must work out to
     sub   list of [text or regex, replacement] done on the HTML first (a missing part shown as ?)
     π is worked out as 3.14159…, ° is left out, × ÷ · as usual
     prompt false: do not check the prompt (it is only a question)                                  */
window.SHOWN = (() => {
  const text = html => {
    const d = document.createElement('div'); d.innerHTML = html;
    const walk = nd => [...nd.childNodes].map(c => {
      if (c.nodeType === 3) return c.textContent;
      if (c.tagName === 'SUP') return '^(' + walk(c) + ')';
      if (c.classList.contains('fr')) return '((' + walk(c.children[0]) + ')/(' + walk(c.children[1]) + '))';
      return walk(c);
    }).join('');
    return walk(d).replace(/\s+/g, '').replace(/−/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/').replace(/²/g, '^(2)').replace(/³/g, '^(3)').replace(/°/g, '');
  };
  // value of one side; a power before a minus sign, and a product written without a sign before a division
  const value = (s, vals) => {
    let k = 0;
    const prim = () => { if (s[k] === '(') { k++; const v = sum(); if (s[k] !== ')') throw Error('bracket in ' + s); k++; return v; } const mt = /^(\d+(\.\d+)?|[a-z]|π)/.exec(s.slice(k)); if (!mt) throw Error('? at ' + k + ' in ' + s); k += mt[0].length; if (mt[0] === 'π') return Math.PI; if (/[a-z]/.test(mt[0])) { if (!(mt[0] in vals)) throw Error('letter ' + mt[0] + ' in ' + s); return vals[mt[0]]; } return Number(mt[0]); };
    const pow = () => { let v = prim(); while (s[k] === '^') { k++; v = Math.pow(v, prim()); } return v; };
    const imp = () => { let v = pow(); while (k < s.length && /[\d(a-zπ]/.test(s[k])) v *= pow(); return v; };
    const un = () => { if (s[k] === '-') { k++; return -un(); } return imp(); };
    const prod = () => { let v = un(); while (s[k] === '*' || s[k] === '/') { const o = s[k++]; const w = un(); v = o === '*' ? v * w : v / w; } return v; };
    const sum = () => { let v = prod(); while (s[k] === '+' || s[k] === '-') { const o = s[k++]; const w = prod(); v = o === '+' ? v + w : v - w; } return v; };
    const v = sum(); if (k !== s.length) throw Error('left over "' + s.slice(k) + '" in ' + s); return v;
  };
  const near = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  const R = { '=': near, '<': (a, b) => a < b && !near(a, b), '>': (a, b) => a > b && !near(a, b), '≤': (a, b) => a < b || near(a, b), '≥': (a, b) => a > b || near(a, b) };
  function line(html, vals) {
    const s = text(html).replace(/^=/, ''), sides = s.split(/[=<>≤≥]/), rels = s.match(/[=<>≤≥]/g) || [];
    const vs = sides.map(t => value(t, vals));
    return { s, rels, v: vs[0], vs, ok: rels.every((r, i) => R[r](vs[i], vs[i + 1])) };
  }
  function run(ok, id, n, spec, min) {
    const D = window.DRILL, t = D.PAGE.tabs.find(x => x.id === id); D.setTab(id); D.setLevel(3);
    let bad = 0, seen = 0, msg = ''; const forms = {};
    const no = (why, h, it) => { bad++; if (!msg) msg = why + ': ' + h.replace(/<[^>]*>/g, ' ') + ' ' + JSON.stringify(it); };
    for (let i = 0; i < n; i++) {
      D.newItem(); const it = D.state().item, an = t.answer(it), sp = spec(it, an);
      ROWS.log = []; D.show(); const drawn = ROWS.log; ROWS.log = null;
      if (!sp) continue;
      const lines = (sp.prompt === false ? [] : [document.getElementById('prompt').innerHTML]).concat(drawn);
      forms[it.form] = Math.max(forms[it.form] || 0, drawn.length);
      lines.forEach(h => {
        if (/NaN|undefined|\[object/.test(h) || /-\s*[\dx]/.test(text(h).length ? h.replace(/<[^>]*>/g, '') : '')) no('bad text', h, it);
        (sp.sub || []).forEach(([a, b]) => { h = h.replace(a, b); });
        try {
          (sp.yes || [{}]).forEach(vals => {
            const r = line(h, vals); seen++;
            if (r.rels.length) { if (!r.ok) no('not true, ' + r.vs, h, it); }
            else if (sp.want != null) { const w = typeof sp.want === 'function' ? sp.want(vals) : sp.want; if (!near(r.v, w)) no('gives ' + r.v + ', wanted ' + w, h, it); }
          });
          (sp.no || []).forEach(vals => { const s = text(h); if (Object.keys(vals).some(k => !sp.keep || sp.keep.indexOf(k) < 0 ? s.indexOf(k) >= 0 : false)) { const r = line(h, vals); if (r.rels.length && r.ok) no('true for a wrong value ' + JSON.stringify(vals), h, it); } });
        } catch (e) { no(e.message, h, it); }
      });
    }
    ok(bad === 0 && seen >= (min || n), id + ' L3: what is shown works out, ' + seen + ' lines, ' + bad + ' bad, lines drawn ' + JSON.stringify(forms) + ' ' + msg.slice(0, 400));
  }
  return { text, value, line, run };
})();
</script>
