/* Valley Ranger · alertsui.js
   The "What would help?" alert panel (rules in alerts.js, design v2 §10), the drone's herd counts (C)
   and the sound recorder's calls (R), and the board's Alerts lines. Every panel stops the clock. */
(function (root) {
  'use strict';
  var VR = root.VR, D = VR.data, W = VR.world, A = VR.alerts, T = VR.tasks;
  var G = null;
  function U() { return VR.ui; }
  function h(a, b, c) { return U().h(a, b, c); }
  function game() { return G || (G = VR.game); }
  function dialName(id) { var d = D.DIALS[id]; return d ? d.name : id; }

  // ── the alert ──
  function openAlert() {
    var s = game().state, a = A.ensure(s), o = a.open;
    if (!o) return;
    var k = A.kind(o.id), body = h('div', { class: 'vr-alert' });
    var reg = W.region(k.n);
    var what = k.label || T.nameOf(k.key);
    body.appendChild(h('p', { class: 'vr-lead' }, [h('b', { text: k.title + '.' }), ' ' + what + ' in the ' + reg.short.toLowerCase() + ' now: ' + o.value + '. What would help most?']));
    var list = h('div', { class: 'vr-why' }), live = h('p', { class: 'vr-signwrong', 'aria-live': 'polite' }), end = h('div', { class: 'vr-row end' });
    function finish(r) {
      list.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
      live.className = 'vr-whyok';
      var d = r.dial, now = s.dials[d[0]];
      live.textContent = (r.firstTry ? 'Right. ' : 'That\'s the one. ') + r.why + ' At the station: ' + (d[2] === 'up' ? 'raise' : 'lower') + ' "' + dialName(d[0]) + '" to about ' + d[1] + ' (it\'s ' + now + ' now). It takes a season or two to show.';
      if (r.points) game().addPoints(r.points, 'What would help?');
      end.innerHTML = '';
      end.appendChild(h('button', { class: 'vr-btn big', text: 'Got it', onclick: function () { A.close(s); U().closeById('alert'); game().save(); U().refresh(); } }));
      game().save();
    }
    A.choices(s, o.id).forEach(function (c) {
      list.appendChild(h('button', { class: 'vr-btn ghost vr-whyopt', text: c.t, onclick: function (ev) {
        var r = A.answer(s, c.i); if (!r) return;
        if (r.ok) { ev.currentTarget.classList.add('right'); finish(r); }
        else { ev.currentTarget.classList.add('wrong'); ev.currentTarget.disabled = true; live.textContent = 'Not that one. ' + r.why; }
      } }));
    });
    body.appendChild(list); body.appendChild(live);
    end.appendChild(h('button', { class: 'vr-btn ghost', text: 'Not now', onclick: function () { A.dismiss(s); U().closeById('alert'); game().save(); } }));
    body.appendChild(end);
    U().openPanel('alert', 'What would help?', body, { icon: '⚠️', cls: 'wide', onClose: function () { if (A.ensure(s).open && !A.ensure(s).open.done) A.dismiss(s); } });
  }

  // ── the drone: herd counts for the region you stand in ──
  function here() {
    var s = game().state, n = game().region().n;
    if (game().inPeek() || s.held.indexOf(n) < 0) { U().toast('Not your patch yet. Fly the drone over a region you look after.'); return null; }
    return n;
  }
  function openDrone() {
    var s = game().state;
    if (!W.hasGear(s, 'drone')) return;
    var n = here(); if (!n) return;
    if (s.clock.phase === 3) { U().toast('🛸 Too dark for the drone camera. Try at dawn or by day.'); return; }
    var rows = A.droneCount(s.model, n), body = h('div', { class: 'vr-change' });
    body.appendChild(h('p', { class: 'vr-lead', text: 'The drone flies a grid over the ' + W.region(n).short.toLowerCase() + ' and counts the herds from above.' }));
    if (!rows.length) body.appendChild(h('p', { text: 'No herds to count here: the animals in this region don\'t move in herds.' }));
    var list = h('div', { class: 'vr-chglist' });
    rows.forEach(function (r) {
      var d = r.last === null ? '' : r.now > r.last ? ' ▲' : r.now < r.last ? ' ▼' : ' =';
      list.appendChild(h('div', { class: 'vr-chgrow' }, [U().speciesPic(r.id, 54, 40),
        h('div', { class: 'vr-jt' }, [h('p', { class: 'vr-jtitle', text: T.nameOf(r.id) + ': ' + r.now + d }),
          h('p', { class: 'vr-meta', text: r.last === null ? 'First count.' : 'Last season: ' + r.last + '.' })])]));
    });
    body.appendChild(list);
    var key = 'drone:' + n + ':' + s.model.step;
    s.counts = s.counts || {};
    if (rows.length && !s.counts[key]) { s.counts[key] = rows.map(function (r) { return [r.id, r.now]; }); game().addPoints(2, 'Drone count'); }
    body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn', text: 'Close', onclick: function () { U().closeById('drone'); } })]));
    U().openPanel('drone', 'Drone count', body, { icon: '🛸' });
    game().save();
  }

  // ── the sound recorder: who is calling here, now ──
  function openRecorder() {
    var s = game().state;
    if (!W.hasGear(s, 'hydrophone')) return;
    var n = here(); if (!n) return;
    var sn = W.seasonOf(s.clock), cl = W.clockLabel(s.clock);
    var r = A.recordCalls(s.model, n, sn, function (id) { return W.speciesOut(id, s.clock); });
    var body = h('div', { class: 'vr-change' });
    body.appendChild(h('p', { class: 'vr-lead', text: 'Five minutes of sound, ' + cl.season.toLowerCase() + ' ' + D.PHASES[s.clock.phase].toLowerCase() + ', in the ' + W.region(n).short.toLowerCase() + '.' }));
    var list = h('div', { class: 'vr-chglist' });
    r.heard.forEach(function (c) {
      list.appendChild(h('div', { class: 'vr-chgrow' }, [U().speciesPic(c.id, 54, 40),
        h('div', { class: 'vr-jt' }, [h('p', { class: 'vr-jtitle', text: T.nameOf(c.id) + ' (' + c.many + ')' }), h('p', { class: 'vr-meta', text: c.call.charAt(0).toUpperCase() + c.call.slice(1) + '.' })])]));
    });
    if (!r.heard.length) body.appendChild(h('p', { text: 'Only wind and water. Nothing calling here right now. Try another time of day or season.' }));
    body.appendChild(list);
    if (r.quiet.length) body.appendChild(h('p', { class: 'vr-signwrong', text: 'Quiet: ' + r.quiet.map(function (q) { return T.nameOf(q.id); }).join(', ') + '. This is when they call, and you didn\'t hear them. Check the station.' }));
    var key = 'calls:' + n + ':' + s.model.step + ':' + s.clock.phase;
    s.counts = s.counts || {};
    if (r.heard.length && !s.counts[key]) { s.counts[key] = r.heard.map(function (c) { return c.id; }); game().addPoints(2, 'Sound recording'); }
    body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn', text: 'Close', onclick: function () { U().closeById('calls'); } })]));
    U().openPanel('calls', 'Sound recorder', body, { icon: '🎙️' });
    game().save();
  }

  // ── the job board's Alerts lines: what an alert named that is still past its line ──
  function boardItems(item) {
    var s = game().state;
    return A.boardLine(s).map(function (b) {
      return item('⚠️', 'Alert: ' + b.title, 'Field station', b.right + (b.fixed ? ' The dial is set. Give it a season or two.' : ' Set it at the station.'), b.fixed ? 'Dial set' : 'At the station', null);
    });
  }

  VR.alertsui = { openAlert: openAlert, openDrone: openDrone, openRecorder: openRecorder, boardItems: boardItems };
})(this);
