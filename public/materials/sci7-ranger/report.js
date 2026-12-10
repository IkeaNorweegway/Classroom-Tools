/* Valley Ranger · report.js  (batch 7c: the teacher report; design v2 §17, games rule 4)
   No DOM: runs in Node. `build(s, rec)` gathers everything the teacher report shows from the save;
   `html(rep)` turns it into one printable page (a string), keyed to the unit's outcomes:
   LO 7-1-01 abiotic and biotic factors · 7-1-02 energy flow, food webs · 7-1-03 biodiversity ·
   7-1-04 natural and human-caused change, stewardship · 7-1-05 Alberta ecosystems. */
(function (root) {
  'use strict';
  function VRd() { return root.VR; }
  function D() { return VRd().data; }
  function keys(o) { return o && typeof o === 'object' ? Object.keys(o) : []; }
  var SEASONS = ['Spring', 'Summer', 'Fall', 'Winter'];

  function spName(id) {
    var S = VRd().species, e = S && S.SPECIES.filter(function (x) { return x.id === id; })[0];
    return e ? e.name : id;
  }
  function regionOf(n) { return D().REGIONS.filter(function (r) { return r.n === n; })[0]; }
  function seasonName(abs) { return SEASONS[((abs % 4) + 4) % 4] + ' Y' + (Math.floor(abs / 4) + 1); }
  function mins(ms) { var m = Math.round((ms || 0) / 60000); return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + (m % 60) + ' min'; }

  // The season each region was gained (region 1 at the start).
  function gainedAt(s, n) {
    if (n === 1) return 0;
    var p = (s.promotions || []).filter(function (x) { return x.region === n; })[0];
    return p ? p.season : null;
  }

  function build(s, rec) {
    var W = VRd().world, M = VRd().model, hist = (s.model && s.model.history) || [];
    var rank = W && W.rankOf ? W.rankOf(s.points || 0).name : '';
    var rep = {
      name: (s.settings && s.settings.name) || '',
      time: mins(s.playMs), seasons: (s.clock && s.clock.season) || 0, points: s.points || 0, rank: rank,
      prestige: s.prestige || 0, regions: [], answers: [], notes: [], web: null, pyramid: null, council: [],
      counts: {}, badges: [], plan: null, changeLog: '', log: []
    };
    (s.held || []).slice().sort(function (a, b) { return a - b; }).forEach(function (n) {
      var reg = regionOf(n); if (!reg) return;
      var dials = keys(D().DIALS).filter(function (id) { return D().DIALS[id].region === n; });
      var series = hist.filter(function (h) { return h.rh && h.rh[n] !== undefined; });
      var got = gainedAt(s, n), sol = s.solved && s.solved[n];
      rep.regions.push({
        n: n, name: reg.name, gained: got, problem: reg.problem ? reg.problem.title : '',
        solved: sol ? sol.season : null, toSolve: sol && got !== null ? sol.season - got : null,
        hints: (s.hints && s.hints[n]) || 0, consultant: !!(s.consult && s.consult[n]),
        rh: series.map(function (h) { return Math.round(h.rh[n]); }),
        health: M && s.model ? Math.round(M.regionHealth(s.model, n)) : null,
        dials: dials.map(function (id) {
          var d = D().DIALS[id];
          return { id: id, name: d.name, unit: d.unit, start: d.start, now: s.dials ? s.dials[id] : d.start,
            values: series.map(function (h) { return h.dials && h.dials[id] !== undefined ? h.dials[id] : null; }) };
        })
      });
    });
    rep.answers = (s.answers || []).map(function (a) {
      var reg = regionOf(a.region);
      return { region: reg ? reg.short : a.region, q: a.q, chose: a.chose, right: !!a.right, firstTry: !!a.right && a.try === 1, tries: a.try };
    });
    rep.notes = keys(s.notes).map(function (k) { var e = s.notes[k]; return { id: k, prompt: e.prompt || '', text: e.text || '', season: e.season }; });
    var t = s.tasks || {};
    if (t.web) {
      rep.web = {
        right: keys(t.web.links).map(function (k) { var p = k.split('>'); return spName(p[0]) + ' → ' + spName(p[1]); }),
        wrong: (t.web.wrong || []).map(function (w) { var p = w.link.split('>'); return { link: spName(p[0]) + ' → ' + spName(p[1]), why: w.why }; }),
        done: !!t.web.done
      };
    }
    var T = VRd().tasks;
    if (t.pyr && T && T.PYR) {
      rep.pyramid = {
        rows: T.PYR.rows.map(function (r) {
          var e = t.pyr.rows && t.pyr.rows[r.id];
          return { name: r.name, answer: r.answer, typed: e ? (e.typed || []) : [], firstTry: !!(e && e.ok), done: !!(e && e.done) };
        }),
        perfect: !!t.pyr.perfect, done: !!t.pyr.done
      };
    }
    if (t.plan && (t.plan.done || (t.plan.tries || []).length)) rep.plan = { sentence: t.plan.sentence || '', tries: (t.plan.tries || []).length, done: !!t.plan.done };
    rep.changeLog = (t.chg && t.chg.log) || '';
    rep.council = ((s.council && s.council.meetings) || []).map(function (m) {
      var K = VRd().council, end = K && K.ENDINGS ? K.ENDINGS.filter(function (e) { return e.id === m.ending; })[0] : null;
      return { season: m.season, evidence: m.evidence, support: m.support, vh: m.vh, ending: end ? end.name : m.ending,
        rows: m.rows.map(function (r) { return { claim: r.t, card: r.card ? r.card.name + ': ' + r.card.text : '(no card)', fits: r.fits, why: r.why }; }) };
    });
    var S = VRd().species, SG = VRd().signs;
    rep.counts = {
      journal: keys(s.journal).length, journalOf: S ? S.SPECIES.length : null,
      rares: keys(s.rares).length, raresOf: 16,
      museum: keys(s.museum).length, album: keys(s.album).length,
      signs: keys(s.signs).filter(function (k) { return s.signs[k].level >= 3; }).length, signsOf: SG ? SG.SIGNS.length : null
    };
    var B = VRd().badges;
    if (B) rep.badges = B.progress(s, rec).filter(function (p) { return B.best(s, p) > 0; }).map(function (p) { return p.name; });
    rep.badgeCount = B ? B.earnedCount(s, rec) : 0;
    rep.log = (s.log || []).slice(-40).map(function (l) { return { season: l.season, what: l.what, pts: l.pts }; });
    return rep;
  }

  // ── the printable page ──
  function esc(x) { return String(x === null || x === undefined ? '' : x).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function spark(vals, w, hgt) {
    var v = vals.filter(function (x) { return x !== null; });
    if (v.length < 2) return '';
    var lo = 0, hi = 100, pts = vals.map(function (x, i) { return x === null ? null : (i / (vals.length - 1) * w).toFixed(1) + ',' + (hgt - (x - lo) / (hi - lo) * hgt).toFixed(1); }).filter(Boolean);
    return '<svg class="rp-spark" viewBox="0 0 ' + w + ' ' + hgt + '" width="' + w + '" height="' + hgt + '" aria-hidden="true">' +
      '<line x1="0" x2="' + w + '" y1="' + (hgt * 0.3) + '" y2="' + (hgt * 0.3) + '" class="rp-goal"/>' +
      '<polyline points="' + pts.join(' ') + '"/></svg>';
  }
  // A dial's settings as runs: "40 m (seasons 1–6) → 120 m (7–12)".
  function dialRuns(d) {
    var runs = [], cur = null;
    d.values.forEach(function (v, i) { if (v === null) return; if (!cur || cur.v !== v) { cur = { v: v, a: i + 1, b: i + 1 }; runs.push(cur); } else cur.b = i + 1; });
    if (!runs.length) return 'start ' + d.start + ' ' + d.unit + ', now ' + d.now;
    return runs.map(function (r) { return r.v + ' ' + esc(d.unit) + (r.a === r.b ? ' (season ' + r.a + ')' : ' (seasons ' + r.a + '–' + r.b + ')'); }).join(' → ');
  }
  function sec(title, lo, inner) { return '<section class="rp-sec"><h3>' + esc(title) + (lo ? ' <span class="rp-lo">' + esc(lo) + '</span>' : '') + '</h3>' + inner + '</section>'; }

  function html(rep) {
    var o = [];
    o.push('<div class="rp-head"><h2>Valley Ranger · teacher report</h2>' +
      '<p><b>Name:</b> ' + (rep.name ? esc(rep.name) : '____________________') + ' &nbsp; <b>Time played:</b> ' + esc(rep.time) +
      ' &nbsp; <b>Seasons:</b> ' + rep.seasons + ' &nbsp; <b>Rank:</b> ' + esc(rep.rank) + ' (' + rep.points + ' pts)' +
      (rep.prestige ? ' &nbsp; <b>New Game+</b> ★' + rep.prestige : '') + '</p></div>');
    // regions
    var rg = rep.regions.map(function (r) {
      return '<div class="rp-reg"><h4>' + esc(r.name) + ' <span class="rp-meta">health ' + (r.health === null ? '–' : r.health) + '</span></h4>' +
        '<p>' + esc(r.problem) + ': ' + (r.solved !== null ? '<b>solved</b>' + (r.toSolve !== null ? ' in ' + r.toSolve + ' season' + (r.toSolve === 1 ? '' : 's') : '') : 'not solved yet') +
        ' · hints ' + r.hints + ' · consultant ' + (r.consultant ? 'yes' : 'no') + '</p>' +
        (r.rh.length > 1 ? '<p class="rp-meta">Region Health by season (line at 70)</p>' + spark(r.rh, 260, 40) : '') +
        (r.dials.length ? '<ul class="rp-dials">' + r.dials.map(function (d) { return '<li><b>' + esc(d.name) + ':</b> ' + dialRuns(d) + '</li>'; }).join('') + '</ul>' : '') +
        '</div>';
    }).join('');
    o.push(sec('Regions: what they set and what happened', 'LO 7-1-01, 7-1-04, 7-1-05', rg || '<p>No regions yet.</p>'));
    // answers
    var an = rep.answers.length ? '<table class="rp-t"><tr><th>Region</th><th>Question</th><th>Chose</th><th>Result</th></tr>' + rep.answers.map(function (a) {
      return '<tr><td>' + esc(a.region) + '</td><td>' + esc(a.q) + '</td><td>' + esc(a.chose) + '</td><td>' + (a.firstTry ? '✓ first try' : a.right ? '✓ try ' + a.tries : '✗') + '</td></tr>';
    }).join('') + '</table>' : '<p>None answered yet.</p>';
    o.push(sec('"Why did this happen?" answers', 'LO 7-1-04', an));
    // notes
    o.push(sec('Field notes (typed)', 'LO 7-1-01, 7-1-03', rep.notes.length ? rep.notes.map(function (n) {
      return '<div class="rp-note"><p class="rp-meta">' + esc(n.prompt) + '</p><p>' + esc(n.text) + '</p></div>'; }).join('') : '<p>No typed notes yet.</p>'));
    // food web + pyramid
    var fw = '';
    if (rep.web) fw += '<p><b>Food-web arrows drawn (' + rep.web.right.length + '):</b> ' + esc(rep.web.right.join('; ') || 'none') + '</p>' +
      '<p><b>Wrong arrows tried (' + rep.web.wrong.length + '):</b> ' + (rep.web.wrong.length ? rep.web.wrong.map(function (w) { return esc(w.link) + ' <span class="rp-meta">(' + esc(w.why) + ')</span>'; }).join('; ') : 'none') + '</p>';
    if (rep.pyramid) fw += '<p><b>Energy pyramid</b>' + (rep.pyramid.perfect ? ' (right on the first try)' : '') + ':</p><ul>' + rep.pyramid.rows.map(function (r) {
      return '<li>' + esc(r.name) + ': answer ' + r.answer + ' · typed ' + esc(r.typed.join(', ') || '–') + (r.firstTry ? ' ✓ first try' : r.done ? ' ✓' : '') + '</li>'; }).join('') + '</ul>';
    o.push(sec('Food web and energy pyramid', 'LO 7-1-02', fw || '<p>Not reached yet.</p>'));
    // change, plan, council
    var st = '';
    if (rep.changeLog) st += '<p><b>Change log (natural or human-caused):</b> ' + esc(rep.changeLog) + '</p>';
    if (rep.plan) st += '<p><b>Stewardship plan</b> (' + rep.plan.tries + ' tr' + (rep.plan.tries === 1 ? 'y' : 'ies') + '): ' + esc(rep.plan.sentence || '(not written yet)') + '</p>';
    rep.council.forEach(function (m, i) {
      st += '<div class="rp-reg"><h4>Council meeting ' + (i + 1) + ' · ' + esc(seasonName(m.season)) + ' · ' + esc(m.ending) + '</h4><p>Evidence strength ' + m.evidence + ' of 4 · public support ' + m.support + ' · valley health ' + m.vh + '</p><ul>' +
        m.rows.map(function (r) { return '<li>' + (r.fits ? '✓ ' : '✗ ') + '<b>' + esc(r.claim) + '</b> ' + esc(r.card) + (r.why ? ' <span class="rp-meta">(' + esc(r.why) + ')</span>' : '') + '</li>'; }).join('') + '</ul></div>';
    });
    o.push(sec('Change, stewardship and the council', 'LO 7-1-04', st || '<p>Not reached yet.</p>'));
    // counts
    var c = rep.counts;
    o.push(sec('Collections and badges', 'LO 7-1-03, 7-1-05',
      '<p>Journal ' + c.journal + (c.journalOf ? '/' + c.journalOf : '') + ' species · rare finds ' + c.rares + '/' + c.raresOf + ' · museum ' + c.museum + ' · album ' + c.album +
      ' photos · signs identified ' + c.signs + (c.signsOf ? '/' + c.signsOf : '') + '</p>' +
      '<p><b>Badges (' + rep.badgeCount + ' tiers):</b> ' + esc(rep.badges.join(', ') || 'none yet') + '</p>'));
    // log
    o.push(sec('Ranger log (last 40)', '', rep.log.length ? '<p class="rp-log">' + rep.log.map(function (l) { return esc(seasonName(l.season)) + ': ' + esc(l.what) + ' (+' + l.pts + ')'; }).join(' · ') + '</p>' : '<p>Empty.</p>'));
    return '<div class="rp">' + o.join('') + '</div>';
  }

  var REPORT = { build: build, html: html, dialRuns: dialRuns };
  if (typeof module !== 'undefined' && module.exports) module.exports = REPORT;
  else (root.VR = root.VR || {}).report = REPORT;
})(this);
