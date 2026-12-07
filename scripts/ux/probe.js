/* UX probe, added to pages by scripts/ux/serve.py when they are loaded with ?ux=1.
 * Measures the page as rendered and writes plain-text findings into <pre id="ux-results">,
 * which `chrome --headless --dump-dom` prints. Same-origin iframes run their own probe;
 * the parent copies their results in under "IFRAME".
 * Output lines: "SECTION | detail". Lists are capped so a page never floods the report.
 */
(function () {
  if (window.__uxProbe) return; window.__uxProbe = 1;
  var CAP = 12, out = [], W = innerWidth, H = innerHeight;
  function add(sec, s) { out.push(sec + ' | ' + s); }
  function cap(sec, arr, fmt) {
    arr.slice(0, CAP).forEach(function (x) { add(sec, fmt(x)); });
    if (arr.length > CAP) add(sec, '… and ' + (arr.length - CAP) + ' more');
  }
  function vis(el) {
    var r = el.getBoundingClientRect(), cs = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05;
  }
  function path(el) {
    var p = [];
    for (var e = el; e && e.nodeType === 1 && p.length < 4; e = e.parentElement) {
      var s = e.tagName.toLowerCase();
      if (e.id) { p.unshift(s + '#' + e.id); break; }
      var c = (typeof e.className === 'string' ? e.className : '').trim().split(/\s+/).filter(function (x) { return x && !/[:\[\/]/.test(x); }).slice(0, 2);
      if (c.length) s += '.' + c.join('.');
      p.unshift(s);
    }
    return p.join('>');
  }
  function txt(el) { return (el.innerText || el.getAttribute('aria-label') || el.value || '').replace(/\s+/g, ' ').trim().slice(0, 40); }
  function rgb(s) { var m = s.match(/[\d.]+/g); return m ? m.map(Number) : null; }
  function lum(c) { return [0, 1, 2].map(function (i) { var v = c[i] / 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }).reduce(function (a, v, i) { return a + v * [0.2126, 0.7152, 0.0722][i]; }, 0); }
  function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
  function bgOf(el) {
    for (var e = el; e; e = e.parentElement) {
      var cs = getComputedStyle(e);
      if (cs.backgroundImage && cs.backgroundImage !== 'none') return null; // gradient/image: can't tell
      var c = rgb(cs.backgroundColor);
      if (c && (c.length < 4 || c[3] > 0.9)) return c;
    }
    return [255, 255, 255];
  }

  function run() {
    var all = Array.prototype.slice.call(document.body.querySelectorAll('*'));
    add('PAGE', location.pathname + location.search.replace(/[?&]ux=1/, '') + ' @ ' + W + 'x' + H + ' · title: ' + document.title);
    add('PAGE', 'height ' + document.documentElement.scrollHeight + 'px (' + (document.documentElement.scrollHeight / H).toFixed(1) + ' screens)');

    // 1. Errors (scripts, failed images/CSS/fonts)
    (window.__uxErr || []).slice(0, CAP).forEach(function (e) { add('ERROR', e); });

    // 2. Horizontal overflow
    if (document.documentElement.scrollWidth > W + 1) {
      add('OVERFLOW', 'page is ' + document.documentElement.scrollWidth + 'px wide in a ' + W + 'px window');
      cap('OVERFLOW', all.filter(function (e) {
        var r = e.getBoundingClientRect(); return vis(e) && r.right > W + 1 && e.parentElement && e.parentElement.getBoundingClientRect().right <= W + 1;
      }), function (e) { return path(e) + ' right edge ' + Math.round(e.getBoundingClientRect().right) + 'px'; });
    }

    // 3. Type: families, sizes, small text, long lines
    var fam = {}, sizes = {}, small = [], longl = [];
    all.forEach(function (e) {
      if (!vis(e)) return;
      var own = Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim().length > 1; });
      if (!own) return;
      var cs = getComputedStyle(e), f = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), fs = parseFloat(cs.fontSize);
      fam[f] = (fam[f] || 0) + 1;
      var k = Math.round(fs) + 'px/' + cs.fontWeight; sizes[k] = (sizes[k] || 0) + 1;
      if (fs < 13 && !/^(sup|sub|small|code)$/i.test(e.tagName) && !e.closest('svg')) small.push([e, fs]);
      if (/^(P|LI)$/.test(e.tagName)) { var cpl = e.getBoundingClientRect().width / (fs * 0.5); if (cpl > 95) longl.push([e, cpl]); }
    });
    add('TYPE', 'families: ' + Object.keys(fam).sort(function (a, b) { return fam[b] - fam[a]; }).map(function (f) { return f + ' ×' + fam[f]; }).join(', '));
    var sk = Object.keys(sizes).sort(function (a, b) { return sizes[b] - sizes[a]; });
    add('TYPE', sk.length + ' size/weight combos: ' + sk.slice(0, 16).map(function (k) { return k + ' ×' + sizes[k]; }).join(', '));
    cap('SMALL-TEXT', small, function (x) { return path(x[0]) + ' ' + x[1] + 'px "' + txt(x[0]) + '"'; });
    cap('LONG-LINES', longl, function (x) { return path(x[0]) + ' ~' + Math.round(x[1]) + ' chars/line'; });

    // 4. Headings
    var hs = Array.prototype.slice.call(document.querySelectorAll('h1,h2,h3,h4,h5,h6')).filter(vis), last = 0;
    var h1 = hs.filter(function (h) { return h.tagName === 'H1'; }).length;
    if (h1 !== 1) add('HEADINGS', h1 + ' visible <h1> on the page');
    hs.forEach(function (h) { var l = +h.tagName[1]; if (last && l > last + 1) add('HEADINGS', 'skip h' + last + '→h' + l + ' at "' + txt(h) + '"'); last = l; });

    // 5. Controls: tap targets, names, button-style consistency, focus
    var ctl = Array.prototype.slice.call(document.querySelectorAll('a[href],button,input,select,textarea,summary,[role=button],[tabindex]:not([tabindex="-1"])')).filter(vis);
    var tiny = [], noname = [], styles = {};
    ctl.forEach(function (e) {
      var r = e.getBoundingClientRect(), cs = getComputedStyle(e);
      var inline = e.tagName === 'A' && cs.display === 'inline' && e.closest('p,li,td');
      if (!inline && (r.width < 24 || r.height < 24)) tiny.push([e, r]);
      if (!txt(e) && !e.getAttribute('title') && !e.querySelector('img[alt]:not([alt=""]),svg title') && !(e.labels && e.labels.length)) noname.push(e);
      var looksBtn = e.tagName === 'BUTTON' || e.getAttribute('role') === 'button' || (e.tagName === 'A' && (rgb(cs.backgroundColor) || [0, 0, 0, 0])[3] !== 0 && parseFloat(cs.paddingLeft) >= 6);
      if (looksBtn) {
        var sig = 'radius ' + cs.borderTopLeftRadius + ', ' + Math.round(parseFloat(cs.fontSize)) + 'px/' + cs.fontWeight + ', pad ' + cs.paddingTop + ' ' + cs.paddingLeft + ', bg ' + cs.backgroundColor + ', ' + cs.textTransform;
        (styles[sig] = styles[sig] || []).push(txt(e));
      }
    });
    cap('TAP-TARGET', tiny, function (x) { return path(x[0]) + ' ' + Math.round(x[1].width) + 'x' + Math.round(x[1].height) + 'px "' + txt(x[0]) + '"'; });
    cap('NO-NAME', noname, function (e) { return path(e) + ' has no text or label'; });
    var sigs = Object.keys(styles);
    if (sigs.length) add('BUTTONS', sigs.length + ' distinct button styles');
    cap('BUTTONS', sigs, function (s) { return s + ' — e.g. "' + styles[s].slice(0, 3).join('", "') + '" (×' + styles[s].length + ')'; });

    // 6. Contrast (solid backgrounds only)
    var low = [], seen = {};
    all.forEach(function (e) {
      if (!vis(e) || e.closest('svg')) return;
      var own = Array.prototype.some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim().length > 1; });
      if (!own) return;
      var cs = getComputedStyle(e), fg = rgb(cs.color), bg = bgOf(e);
      if (!fg || !bg || (fg[3] !== undefined && fg[3] < 0.95)) return;
      var r = ratio(fg, bg), fs = parseFloat(cs.fontSize), big = fs >= 24 || (fs >= 18.66 && +cs.fontWeight >= 700);
      var need = big ? 3 : 4.5, key = cs.color + cs.backgroundColor + Math.round(fs);
      if (r < need && !seen[key]) { seen[key] = 1; low.push([e, r, need]); }
    });
    cap('CONTRAST', low, function (x) { return path(x[0]) + ' ' + x[1].toFixed(2) + ':1 (needs ' + x[2] + ') "' + txt(x[0]) + '"'; });

    // 7. Images, ids, lang
    cap('IMG-ALT', Array.prototype.slice.call(document.images).filter(function (i) { return !i.hasAttribute('alt'); }), function (i) { return (i.currentSrc || i.src).split('/').pop(); });
    cap('IMG-BROKEN', Array.prototype.slice.call(document.images).filter(function (i) { return i.complete && i.naturalWidth === 0 && vis(i); }), function (i) { return (i.currentSrc || i.src).split('/').pop(); });
    if (!document.documentElement.lang) add('A11Y', '<html> has no lang');
    var ids = {}; Array.prototype.forEach.call(document.querySelectorAll('[id]'), function (e) { ids[e.id] = (ids[e.id] || 0) + 1; });
    cap('DUP-ID', Object.keys(ids).filter(function (k) { return ids[k] > 1; }), function (k) { return '#' + k + ' ×' + ids[k]; });

    // 8. Links that go nowhere
    cap('DEAD-LINK', Array.prototype.slice.call(document.querySelectorAll('a[href="#"],a[href=""],a[href^="javascript:"]')).filter(vis), function (a) { return path(a) + ' "' + txt(a) + '"'; });

    // 9. First screen: what is visible without scrolling
    var fold = ctl.filter(function (e) { var r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= H && (e.tagName === 'BUTTON' || /btn|cta|button/i.test(e.className)); });
    add('FIRST-SCREEN', fold.length ? fold.slice(0, 6).map(function (e) { return '"' + txt(e) + '"'; }).join(', ') : 'no button-like control visible without scrolling');

    // 10. Same-origin iframes (the material inside a viewer)
    Array.prototype.forEach.call(document.querySelectorAll('iframe'), function (f) {
      try {
        var p = f.contentDocument && f.contentDocument.getElementById('ux-results');
        add('IFRAME', f.getAttribute('src') + (p ? '' : ' (no probe results)'));
        if (p) p.textContent.split('\n').forEach(function (l) { if (l) out.push('  ' + l); });
      } catch (e) { add('IFRAME', f.getAttribute('src') + ' (cross-origin, not probed)'); }
    });

    var pre = document.createElement('pre'); pre.id = 'ux-results'; pre.hidden = true;
    pre.textContent = out.join('\n'); document.body.appendChild(pre);
  }

  // Wait for fonts, a settle delay, then for every same-origin iframe's own probe (up to 8 s).
  var frame = location.pathname === '/__ux/frame';
  function framesDone() {
    return Array.prototype.every.call(document.querySelectorAll('iframe'), function (f) {
      try { return !f.contentDocument || f.contentDocument.getElementById('ux-results'); } catch (e) { return true; }
    });
  }
  function go() {
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(function () {
      var t0 = Date.now();
      setTimeout(function wait() { if (framesDone() || Date.now() - t0 > 8000) (frame ? runFrame : run)(); else setTimeout(wait, 200); }, 1200);
    });
  }
  function runFrame() { // the size wrapper: just pass the page's results up
    var f = document.querySelector('iframe'), p = null;
    try { p = f.contentDocument.getElementById('ux-results'); } catch (e) {}
    var pre = document.createElement('pre'); pre.id = 'ux-results'; pre.hidden = true;
    pre.textContent = p ? p.textContent : 'PROBE | no results from ' + f.getAttribute('src'); document.body.appendChild(pre);
  }
  if (document.readyState === 'complete') go(); else addEventListener('load', go);
})();
