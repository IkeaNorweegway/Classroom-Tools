/* Valley Ranger · collectui.js  (batch 5; rules in collect.js)
   The card for a find in the world (a museum specimen, a field note, a rare find), the photo row on a
   species card, the station's Museum and Album tabs, and the journal's field notes. Every panel stops
   the clock (ui.js openPanel). */
(function (root) {
  'use strict';
  var VR = root.VR, D = VR.data, W = VR.world, C = VR.collect;
  function U() { return VR.ui; }
  function h(a, b, c) { return U().h(a, b, c); }
  function game() { return VR.game; }
  function spById(id) { return ((VR.species && VR.species.SPECIES) || []).filter(function (x) { return x.id === id; })[0]; }
  function noteById(id) { return ((VR.species && VR.species.FIELD_NOTES) || []).filter(function (x) { return x.id === id; })[0]; }
  function rareName(id) { var r = D.RARES.filter(function (x) { return x.id === id; })[0]; return r ? r.name : id; }
  function stars(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }

  // A canvas picture: a rare scene, a field note, or a specimen icon.
  function scenePic(kind, id, w, hh) {
    var c = h('canvas', { class: 'vr-sppic', width: w * 2, height: hh * 2, 'aria-hidden': 'true' });
    c.style.width = w + 'px'; c.style.height = hh + 'px';
    var ctx = c.getContext('2d'); ctx.scale(2, 2);
    if (kind === 'rare' && VR.art) VR.art.rare(ctx, id, w / 2, hh - 8, Math.min(1.4, (hh - 16) / 90));
    if (kind === 'fieldNote' && VR.art) VR.art.fieldNote(ctx, id, w / 2, hh - 10, 4);
    return c;
  }
  function iconPic(icon, w, hh) { return h('span', { class: 'vr-tpic', 'aria-hidden': 'true', text: icon, style: 'width:' + w + 'px;height:' + hh + 'px' }); }

  // ── a find in the world ──
  function openFind(fd) {
    var s = game().state, held = W.isHeld(s, fd.region), body = h('div', { class: 'vr-findcard' });
    var title = 'A closer look';
    if (fd.kind === 'specimen') {
      var sp = fd.ref;
      body.appendChild(iconPic(sp.icon, 120, 96));
      body.appendChild(h('p', { class: 'vr-lead', text: sp.look }));
      if (!held) body.appendChild(h('p', { class: 'vr-muted', text: 'Not my patch yet. Nothing here can be collected.' }));
      else body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: '🧺 Collect for the museum', onclick: function () {
        if (C.collectSpecimen(s, sp.id)) {
          game().addPoints(5, 'Specimen: ' + sp.name);
          var n = C.counts(s).museum;
          U().toast('🏛️ ' + sp.name + ' on the museum shelf. ' + n + ' of ' + C.SPECIMENS.length + '.');
          game().save();
        }
        U().closeById('find'); U().refresh();
      } })]));
    } else if (fd.kind === 'fieldNote') {
      var e = noteById(fd.ref.id);
      body.appendChild(scenePic('fieldNote', fd.ref.id, 200, 110));
      body.appendChild(h('p', { class: 'vr-lead', text: fd.ref.look }));
      if (!held) body.appendChild(h('p', { class: 'vr-muted', text: 'Not my patch yet.' }));
      else body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: '📓 Add a field note', onclick: function () {
        if (C.logFieldNote(s, fd.ref.id)) {
          game().addPoints(5, 'Field note: ' + (e ? e.name : fd.ref.id));
          U().toast('📓 Field note: ' + (e ? e.name + ', a decomposer. It eats ' + e.eats.toLowerCase() + '.' : '') );
          game().checkGear(); game().save();
        }
        U().closeById('find'); U().refresh();
      } })]));
    } else if (fd.kind === 'rare') {
      var rr = fd.ref, art = (VR.species && VR.species.RARE_ART) || {};
      title = 'Something unusual';
      body.appendChild(scenePic('rare', rr.id, 260, 150));
      body.appendChild(h('p', { class: 'vr-lead', text: (art[rr.id] || '') + '.' }));
      body.appendChild(h('div', { class: 'vr-row end' }, [h('button', { class: 'vr-btn big', text: '📷 Photograph it', onclick: function () {
        if (C.logRare(s, rr.id)) {
          game().addPoints(10, 'Rare find: ' + rareName(rr.id));
          U().toast('📷 Rare find: ' + rareName(rr.id) + '. ' + C.counts(s).rares + ' of 16.', 'big');
          game().checkGear(); game().save();
        }
        U().closeById('find'); U().refresh();
      } })]));
    }
    U().openPanel('find', title, body, { icon: fd.kind === 'rare' ? '✨' : '🔎', cls: 'small' });
  }

  // ── the photo row on a species card ──
  function photoRow(f) {
    var s = game().state, box = h('div', { class: 'vr-photo' });
    if (!W.isHeld(s, f.region)) return box;
    C.ensure(s);
    var best = s.album[f.id];
    var live = h('div', { class: 'vr-photosay', 'aria-live': 'polite' });
    var albumNote = h('span', { class: 'vr-meta', text: best ? 'Album: ' + stars(best.stars) : 'Not in the album yet.' });
    box.appendChild(h('div', { class: 'vr-row' }, [
      h('button', { class: 'vr-btn', text: '📷 Take a photo', onclick: function () {
        var r = C.photo(s, f.id, f.region);
        live.innerHTML = '';
        live.appendChild(h('p', { class: 'vr-stars', text: stars(r.stars) + (r.gain ? '  New best for the album.' : r.prev ? '  Your album already has ' + stars(r.prev) + '.' : '') }));
        var ul = h('ul', { class: 'vr-photolist' });
        ul.appendChild(h('li', { text: '★ In frame.' }));
        ul.appendChild(h('li', { text: r.behaviour ? '★ Behaviour: ' + r.behaviour + '.' : '☆ Not doing much right now. Animals and plants have their times.' }));
        ul.appendChild(h('li', { text: r.habitat ? '★ Habitat: good habitat behind it.' : '☆ Habitat: the place behind it is in poor shape for it.' }));
        live.appendChild(ul);
        if (r.gain) game().addPoints(r.gain, 'Album photo');
        var nb = s.album[f.id]; if (nb) albumNote.textContent = 'Album: ' + stars(nb.stars);
        game().save();
      } }),
      albumNote
    ]));
    box.appendChild(live);
    return box;
  }

  // ── station: the museum ──
  function museumBody() {
    var s = C.ensure(game().state), wrap = h('div', { class: 'vr-museum' });
    var n = C.counts(s).museum;
    wrap.appendChild(h('p', { class: 'vr-lead', text: n + ' of ' + C.SPECIMENS.length + ' specimens on the shelves. Each lies somewhere in the valley in its season: look for a small glint on the ground. Hair, feathers and antlers are only picked up where they fell, and nothing is taken from a species at risk.' }));
    var det = h('div', { class: 'vr-jdet', 'aria-live': 'polite' });
    D.REGIONS.forEach(function (reg) {
      var list = C.SPECIMENS.filter(function (x) { return x.region === reg.n; });
      if (!list.length) return;
      wrap.appendChild(h('h3', { text: reg.name + ' · ' + list.filter(function (x) { return s.museum[x.id]; }).length + ' of ' + list.length }));
      var shelf = h('div', { class: 'vr-shelf' });
      list.forEach(function (sp) {
        var got = !!s.museum[sp.id];
        shelf.appendChild(h('button', { class: 'vr-jcell' + (got ? ' got' : ''), 'aria-label': got ? sp.name : 'Not found yet', onclick: function () {
          det.innerHTML = '';
          det.appendChild(got ? h('p', {}, [h('b', { text: sp.name + '. ' }), sp.text])
            : h('p', { text: 'Not found yet. Somewhere in the ' + reg.short.toLowerCase() + (sp.seasons ? ', in ' + sp.seasons.map(function (q) { return D.SEASONS[q].toLowerCase(); }).join(' or ') : ', any time of year') + '.' }));
        } }, [iconPic(got ? sp.icon : '?', 56, 48), h('span', { text: got ? sp.name : '?' })]));
      });
      wrap.appendChild(shelf);
    });
    wrap.appendChild(det);
    return wrap;
  }

  // ── station: the album ──
  function albumBody() {
    var s = C.ensure(game().state), wrap = h('div', { class: 'vr-album' }), c = C.counts(s);
    wrap.appendChild(h('p', { class: 'vr-lead', text: 'The best photo of each species and each rare find. ' + c.threeStar + (c.threeStar === 1 ? ' three-star photo so far. ' : ' three-star photos so far. ') + 'A photo earns a star for being in frame, one for showing what the animal or plant does, and one for good habitat behind it.' }));
    var grid = h('div', { class: 'vr-jgrid' });
    var SP = (VR.species && VR.species.SPECIES) || [];
    var shown = SP.filter(function (e) { return e.regions.some(function (n) { return W.isHeld(s, n); }); });
    shown.forEach(function (e) {
      var a = s.album[e.id];
      grid.appendChild(h('div', { class: 'vr-jcell' + (a ? ' got' : ''), role: 'img', 'aria-label': a ? e.name + ', ' + a.stars + ' stars' : 'No photo yet' },
        [U().speciesPic(e.id, 72, 56, !a), h('span', { text: a ? e.name : '?' }), h('small', { class: 'vr-stars', text: a ? stars(a.stars) : '' })]));
    });
    wrap.appendChild(h('h3', { text: 'Species from your regions · ' + shown.filter(function (e) { return s.album[e.id]; }).length + ' of ' + shown.length }));
    wrap.appendChild(grid);
    wrap.appendChild(h('h3', { text: 'Rare finds · ' + c.rares + ' of ' + C.RARE_RULES.length }));
    var rg = h('div', { class: 'vr-jgrid' });
    C.RARE_RULES.forEach(function (rr) {
      var got = !!s.rares[rr.id], why = got ? null : C.rareBlocked(s, rr);
      rg.appendChild(h('div', { class: 'vr-jcell' + (got ? ' got' : ''), title: got ? rareName(rr.id) : (/gone/.test(why || '') ? why : 'Look at ' + rr.where + ', ' + rr.when + '.') },
        [got ? scenePic('rare', rr.id, 96, 64) : iconPic('?', 72, 56), h('span', { text: got ? rareName(rr.id) : '?' }),
          h('small', { class: 'vr-meta', text: got ? '★★★' : (W.isHeld(s, rr.region) ? rr.where : '') })]));
    });
    wrap.appendChild(rg);
    return wrap;
  }

  // ── journal: the field notes (decomposers) ──
  function fieldNotesBlock() {
    var s = C.ensure(game().state), box = h('div', {});
    if (!C.FIELD_NOTE_SPOTS.some(function (f) { return W.isHeld(s, f.region); })) return box;   // none to find yet
    var FN = (VR.species && VR.species.FIELD_NOTES) || [];
    box.appendChild(h('h3', { text: 'Field notes · ' + Object.keys(s.fieldNotes).length + ' of ' + FN.length + (W.hasGear(s, 'soilProbe') ? '' : ' (3 earn the soil probe)') }));
    var grid = h('div', { class: 'vr-jgrid' });
    FN.forEach(function (e) {
      var got = !!s.fieldNotes[e.id];
      grid.appendChild(h('div', { class: 'vr-jcell' + (got ? ' got' : ''), role: 'img', 'aria-label': got ? e.name : 'Not found yet', title: got ? e.name + ': eats ' + e.eats.toLowerCase() : e.where },
        [got ? scenePic('fieldNote', e.id, 72, 56) : iconPic('?', 72, 56), h('span', { text: got ? e.name : '?' })]));
    });
    box.appendChild(grid);
    return box;
  }

  VR.collectui = { openFind: openFind, photoRow: photoRow, museumBody: museumBody, albumBody: albumBody, fieldNotesBlock: fieldNotesBlock };
})(this);
