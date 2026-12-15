/* Valley Ranger · councilui.js  (batch 7b)
   The county council at the hall in Coulee Bend (rules in council.js, design v2 §14): pick one card
   from your own evidence for each of the three claims, present, then the ending, the "10 years later"
   cards, and Keep playing or New Game+ (§15). Every panel stops the clock. */
(function (root) {
  'use strict';
  var VR = root.VR, C = VR.council;
  var G = null;
  function U() { return VR.ui; }
  function h(a, b, c) { return U().h(a, b, c); }
  function game() { return G || (G = VR.game); }

  // ── build the case ──
  function openCouncil() {
    var s = game().state;
    if (!C.ensure(s).ready) { U().toast('The council isn\'t meeting now.'); return; }
    var cards = C.deck(s), picks = {}, active = 0;
    var body = h('div', { class: 'vr-council' });
    body.appendChild(h('p', { class: 'vr-lead', text: 'Ranger Delgado: "The county council will vote on the Coulee Bend plan. Back each claim with one piece of your own evidence. Pick carefully: some notes people gave you aren\'t evidence at all."' }));
    var claimsBox = h('div', { class: 'vr-claims' }), deckBox = h('div', { class: 'vr-deck', role: 'list' });
    var end = h('div', { class: 'vr-row end' });
    var presentBtn = h('button', { class: 'vr-btn big', text: 'Present to the council', disabled: true, onclick: function () { show(C.present(s, picks)); } });
    function renderClaims() {
      claimsBox.innerHTML = '';
      C.CLAIMS.forEach(function (cl, i) {
        var card = cards.filter(function (c) { return c.id === picks[cl.id]; })[0];
        claimsBox.appendChild(h('button', { class: 'vr-claim' + (i === active ? ' on' : ''), 'data-claim': cl.id, 'aria-pressed': i === active ? 'true' : 'false',
          onclick: function () { active = i; renderClaims(); renderDeck(); } }, [
          h('b', { text: 'Claim ' + (i + 1) + ': ' + cl.t }),
          h('small', { text: 'Needs ' + cl.need + '.' }),
          h('span', { class: 'vr-claimcard', text: card ? card.icon + ' ' + card.name : 'No card yet' })]));
      });
      presentBtn.disabled = C.CLAIMS.some(function (cl) { return !picks[cl.id]; });
    }
    function renderDeck() {
      deckBox.innerHTML = '';
      var cl = C.CLAIMS[active];
      deckBox.appendChild(h('p', { class: 'vr-meta', text: 'Your evidence · pick a card for claim ' + (active + 1) }));
      cards.forEach(function (c) {
        var used = Object.keys(picks).filter(function (k) { return picks[k] === c.id && k !== cl.id; }).length > 0;
        deckBox.appendChild(h('button', { class: 'vr-ecard' + (picks[cl.id] === c.id ? ' on' : ''), role: 'listitem', 'data-card': c.id, disabled: used ? true : null,
          onclick: function () {
            picks[cl.id] = c.id;
            var next = C.CLAIMS.findIndex(function (q) { return !picks[q.id]; });
            if (next >= 0) active = next;
            renderClaims(); renderDeck();
          } }, [h('span', { class: 'vr-ei', 'aria-hidden': 'true', text: c.icon }), h('span', {}, [h('b', { text: c.name }), h('small', { text: c.text })])]));
      });
    }
    renderClaims(); renderDeck();
    body.appendChild(claimsBox); body.appendChild(deckBox);
    end.appendChild(h('button', { class: 'vr-btn ghost', text: 'Later', onclick: function () { U().closeById('council'); } }));
    end.appendChild(presentBtn);
    body.appendChild(end);
    U().openPanel('council', 'The county council', body, { icon: '🏛️', cls: 'wide' });
  }

  // ── what the council said, the ending and the epilogue ──
  function show(meet) {
    var s = game().state;
    if (meet.points) game().addPoints(meet.points, 'Council claims');
    game().savePrestige();
    game().save();
    U().closeById('council');
    var e = C.ending(meet.ending);
    var body = h('div', { class: 'vr-ending' });
    body.appendChild(h('p', { class: 'vr-endname', text: e.name }));
    body.appendChild(h('p', { class: 'vr-lead', text: e.line }));
    var list = h('div', { class: 'vr-chglist' });
    meet.rows.forEach(function (r, i) {
      list.appendChild(h('div', { class: 'vr-claimres ' + (r.fits ? 'ok' : 'no') }, [
        h('b', { text: (r.fits ? '✓ ' : '✗ ') + 'Claim ' + (i + 1) + ': ' + r.t }),
        h('small', { text: (r.card ? r.card.name + '. ' : '') + (r.fits ? 'That backs it up.' : r.why || '') })]));
    });
    body.appendChild(list);
    body.appendChild(h('p', { class: 'vr-meta', text: 'Evidence ' + meet.evidence + ' of 4: ' + meet.fitting + ' claim' + (meet.fitting === 1 ? '' : 's') + ' backed' + (meet.support >= 60 ? ', + 1 for town support ' + meet.support : ' (town support ' + meet.support + ', under 60, adds nothing)') + '. Valley Health ' + meet.vh + '.' }));
    body.appendChild(h('h3', { text: '10 years later' }));
    var ep = h('div', { class: 'vr-epi' });
    C.epilogue(s).forEach(function (c) { ep.appendChild(h('div', { class: 'vr-epicard ' + (c.good ? 'good' : 'weak') }, [h('b', { text: c.region + ' · ' + c.health }), h('small', { text: c.text })])); });
    body.appendChild(ep);
    if (meet.ending !== 'thriving') body.appendChild(h('p', { class: 'vr-meta', text: 'Not the ending you wanted? Species can come back. Keep playing, and the council can meet again in ' + C.RECALL + ' seasons.' }));
    var end = h('div', { class: 'vr-row end' });
    end.appendChild(h('button', { class: 'vr-btn ghost', text: '⭐ New Game+', onclick: confirmPlus }));
    end.appendChild(h('button', { class: 'vr-btn big', text: 'Keep playing', onclick: function () { U().closeById('ending'); VR.world.refillBoard(game().state, game().rand); U().toast('Both valleys stay live. The board keeps filling, and there is more to find.', 'big'); U().refresh(); } }));
    body.appendChild(end);
    U().openPanel('ending', 'The council has voted', body, { icon: '🏛️', cls: 'wide' });
  }
  function confirmPlus() {
    var s = game().state;
    var body = h('div', {}, [
      h('p', { class: 'vr-lead', text: 'Start again in a new Ghost Pine that is already in trouble: lower numbers, and the leopard frogs, burrowing owls and caribou already gone. Restoration jobs come early.' }),
      h('p', { text: 'You keep your gear, journal, museum, album, signs, rare finds and badges, and every truck stop is open. Your ranger badge gets a prestige star (★' + ((s.prestige || 0) + 1) + ').' }),
      h('div', { class: 'vr-row end' }, [
        h('button', { class: 'vr-btn ghost', text: 'Not yet', onclick: function () { U().closeById('plus'); } }),
        h('button', { class: 'vr-btn big', text: 'Start New Game+', onclick: function () { U().closeAll(); game().newGamePlus(); } })])]);
    U().openPanel('plus', 'New Game+', body, { icon: '⭐', cls: 'small' });
  }

  // ── the board: the council, or when it can meet again ──
  function boardItems(item, onDone) {
    var s = game().state, out = [], c = C.ensure(s);
    if (c.ready) out.push(item('🏛️', 'The county council meets', 'Ranger Delgado', 'Bring your evidence to the county hall in Coulee Bend: one card for each of three claims.',
      '➜ Go', function () { s.tracked = 'main'; onDone(); U().go(); }));
    var wait = C.recallIn(s);
    if (wait !== null && s.ending && s.ending.id !== 'thriving')
      out.push(item('🏛️', 'Call the council again', 'Ranger Delgado', 'The council can meet again in ' + wait + ' season' + (wait === 1 ? '' : 's') + '. Use the time to make your valleys and your evidence stronger.', 'Waiting', null));
    return out;
  }

  VR.councilui = { openCouncil: openCouncil, show: show, boardItems: boardItems, confirmPlus: confirmPlus };
})(this);
