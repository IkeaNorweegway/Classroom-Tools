/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { rnd, pick, chance, shuffle } = Q;

  /* 7-5-01 Earth's layers: name the yellow layer, or match a property */
  const LAYERS = ['crust', 'mantle', 'outer', 'inner'];
  const LAYER_NAME = { crust: 'Crust', mantle: 'Mantle', outer: 'Outer core', inner: 'Inner core' };
  const LAYER_FACT = {
    crust: ['Thinnest layer', 'Has oceanic and continental parts', 'The rock we stand on'],
    mantle: ['Hot rock that flows very slowly', 'Convection currents move the plates', 'Thickest layer'],
    outer: ['Liquid iron and nickel', "Makes Earth's magnetic field"],
    inner: ['Solid iron and nickel ball', 'Solid because the pressure is extreme', "At Earth's centre"]
  };
  const LAYER_CUE = { crust: 'Thin outer rock: crust', mantle: 'Thick, slowly flowing rock: mantle', outer: 'Liquid iron and nickel: outer core', inner: 'Solid iron and nickel: inner core' };
  // Level 1: name the yellow layer. Level 2 as first built. Level 3: facts that fight intuition (solid but flows; hottest but solid; the only liquid layer).
  const LAYER_FACT3 = {
    crust: ['Oceanic parts are only 5–10 km thick', 'With the upper mantle, makes the lithosphere'],
    mantle: ['Solid rock, yet it flows very slowly', 'Where magma comes from'],
    outer: ['The only liquid layer', 'Liquid metal between two solid layers'],
    inner: ['Hottest layer, yet solid', 'Iron and nickel squeezed solid']
  };
  function genLayer(n, lv) {
    const a = pick(LAYERS);
    if (lv === 1) return { form: 'pic', a };
    if (lv === 3) return { form: 'fact', a, t: pick(LAYER_FACT3[a]) };
    return chance(.5) ? { form: 'pic', a } : { form: 'fact', a, t: pick(LAYER_FACT[a]) };
  }
  const checkLayer = (it, r) => r.v === it.a ? { ok: true } : { code: 'is-' + it.a, cue: LAYER_CUE[it.a] };

  /* 7-5-02 igneous, sedimentary or metamorphic */
  const ROCK = [
    ['Lava cools at the surface', '🌋'], ['Magma cools slowly underground', '🔥'], ['Granite', '🪨'], ['Basalt', '⬛'], ['Obsidian (volcanic glass)', '🖤'], ['Rock melts, then cools', '🌋']
  ].map(([t, i]) => ({ t, i, a: 'ign' })).concat([
    ['Sand pressed and cemented', '🏖️'], ['Layers of shells cemented together', '🐚'], ['Sandstone', '🟫'], ['Shale', '🪨'], ['Limestone', '⬜'], ['Rock with fossils in its layers', '🦴']
  ].map(([t, i]) => ({ t, i, a: 'sed' }))).concat([
    ['Heat and pressure change a rock without melting it', '🔥'], ['Limestone changed into marble', '🏛️'], ['Shale changed into slate', '⬛'], ['Granite changed into gneiss', '🪨'], ['Marble', '🏛️'], ['Slate', '⬛']
  ].map(([t, i]) => ({ t, i, a: 'met' })));
  const ROCK_CUE = { ign: 'Melted rock that cooled: igneous', sed: 'Sediment pressed and cemented: sedimentary', met: 'Heat and pressure, no melting: metamorphic' };
  // Level 1: how it formed, said plainly. Level 3: the rock cycle (the last change names the rock: melted marble is igneous) and less familiar rocks.
  const ROCK1 = ['Lava cools at the surface', 'Magma cools slowly underground', 'Sand pressed and cemented', 'Layers of shells cemented together',
    'Heat and pressure change a rock without melting it', 'Limestone changed into marble'];
  const ROCK3 = [
    ['Marble melts deep underground, then cools', '🔥', 'ign', 'Melted, then cooled: igneous, whatever it was before'], ['Pumice: a light rock full of gas bubbles from a volcano', '🌋', 'ign', 'From lava: igneous'],
    ['Basalt breaks into sand, which is cemented into new rock', '🏖️', 'sed', 'Sand cemented: sedimentary, whatever it was before'], ['Conglomerate: pebbles cemented together', '🪨', 'sed', 'Pieces cemented: sedimentary'],
    ['Coal, from buried plants pressed for millions of years', '⬛', 'sed', 'Plant remains pressed and cemented: sedimentary'], ['Rock salt left when seawater dries up', '🧂', 'sed', 'Minerals left by water: sedimentary'],
    ['Granite heated and squeezed but never melted', '🪨', 'met', 'Heat and pressure, no melting: metamorphic'], ['Quartzite: sandstone baked hard by heat and pressure', '⬜', 'met', 'Changed by heat and pressure: metamorphic'],
    ['Gneiss', '🪨', 'met', 'Gneiss is granite changed by heat and pressure']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue }));
  const rockAt = lv => lv === 1 ? ROCK.filter(x => ROCK1.includes(x.t)) : lv === 3 ? ROCK3 : ROCK;

  /* 7-5-02 crystal size: slow cooling underground gives large crystals */
  // Level 1: the picture only. Level 3: the words intrusive and extrusive with no hint, and new settings to judge (a lava splash into the sea,
  // magma that fills a crack deep underground).
  const CRYS3 = [['Lava pours into the ocean and hardens at once', false], ['A lava flow in Hawaii hardens in a day', false], ['Ash and lava blast into the air and cool', false],
    ['A huge magma chamber under a mountain cools over a million years', true], ['Magma squeezes into a crack deep underground and cools for thousands of years', true]];
  function genCrys(n, lv) {
    if (lv === 3) { if (chance(.4)) { const slow = chance(.5); return { form: 'term', slow, seed: rnd(1, 99999), a: slow ? 'slow' : 'fast' }; }
      const [t, slow] = pick(CRYS3); return { form: 'cond', t, slow, seed: rnd(1, 99999), a: slow ? 'slow' : 'fast' }; }
    const slow = chance(.5); return { form: lv === 1 || chance(.6) ? 'pic' : 'cond', slow, seed: rnd(1, 99999), a: slow ? 'slow' : 'fast' };
  }
  const checkCrys = (it, r) => r.v === it.a ? { ok: true } : it.form === 'term' ? { code: 'term', cue: it.slow ? 'Large crystals: cooled underground: intrusive' : 'Small crystals: cooled at the surface: extrusive' }
    : it.slow ? { code: 'slow', cue: 'Slow cooling: crystals grow large' } : { code: 'fast', cue: 'Fast cooling: crystals stay small' };

  /* 7-5-03 plate boundaries */
  const BOUND = ['div', 'conv', 'trans'];
  const BOUND_NAME = { div: 'Divergent', conv: 'Convergent', trans: 'Transform' };
  const BOUND_FACT = {
    div: ['Mid-Atlantic Ridge', 'New seafloor forms', 'A rift opens in Iceland'],
    conv: ['Himalaya Mountains', 'An ocean trench with volcanoes', 'The Rocky Mountains form', 'Cascade volcanoes'],
    trans: ['San Andreas Fault', 'Plates grind past: earthquakes', 'No crust made or destroyed']
  };
  const BOUND_CUE = { div: 'Moving apart: divergent', conv: 'Moving together: convergent', trans: 'Sliding past: transform' };
  // Level 1: arrows only. Level 3: harder evidence (matching magnetic stripes, a plate sinking under another, a fence shifted sideways).
  const BOUND_FACT3 = {
    div: ['Magnetic stripes match on both sides of a ridge', 'Iceland is slowly splitting in two', 'Magma rises and fills the gap'],
    conv: ['The Juan de Fuca Plate sinks under North America', 'Oceanic crust is destroyed (subduction)', "Japan's volcanoes and deep earthquakes"],
    trans: ['A fence is shifted sideways after an earthquake', 'Two plates slide past without a gap opening']
  };
  function genBound(n, lv) {
    const a = pick(BOUND);
    if (lv === 1) return { form: 'arrows', a, flip: chance(.5) };
    if (lv === 3) return { form: 'fact', a, t: pick(BOUND_FACT3[a]) };
    return chance(.5) ? { form: 'arrows', a, flip: chance(.5) } : { form: 'fact', a, t: pick(BOUND_FACT[a]) };
  }
  const checkBound = (it, r) => r.v === it.a ? { ok: true } : { code: 'is-' + it.a, cue: BOUND_CUE[it.a] };

  /* 7-5-04 focus, epicenter (the notes' spelling) or fault */
  const QUAKE = ['focus', 'epi', 'fault'];
  const QUAKE_NAME = { focus: 'Focus', epi: 'Epicenter', fault: 'Fault' };
  const QUAKE_CUE = { focus: 'Underground, where rock breaks: focus', epi: 'Surface point above: epicenter', fault: 'The break in the crust: fault' };
  // Level 1: focus or epicenter only (two choices). Level 3: no part lit up; a description names it (the place in the news, the hypocenter).
  const QUAKE_DESC = { focus: ['Where the rock first breaks', 'Also called the hypocenter', 'The underground point where energy is released'],
    epi: ['The place named in news reports', 'The surface point straight above where the rock broke'], fault: ['The break the rock slides along', 'The San Andreas is one of these'] };
  function genQuake(n, lv) {
    const a = pick(lv === 1 ? ['focus', 'epi'] : QUAKE), base = { a, x: rnd(220, 420), d: rnd(110, 200), lean: chance(.5) ? 1 : -1 };
    if (lv === 1) base.two = true;
    if (lv === 3) { base.form = 'desc'; base.t = pick(QUAKE_DESC[a]); }
    return base;
  }
  const checkQuake = (it, r) => r.v === it.a ? { ok: true } : { code: 'is-' + it.a, cue: QUAKE_CUE[it.a] };

  /* 7-5-04 shield or composite volcano */
  const VOLC_FACT = { shield: ['Runny lava flows out gently', 'Low-viscosity lava', 'Mauna Loa, Hawaii', 'Kilauea, Hawaii', 'Wide, with gentle slopes'],
    comp: ['Thick lava traps gas: it explodes', 'High-viscosity lava', 'Mt. St. Helens', 'Mt. Fuji', 'A steep cone'] };
  // Level 1: the shape, drawn at its most typical. Level 3: facts about the lava and gas you have to reason from.
  const VOLC_FACT3 = { shield: ['Lava flows like warm syrup for kilometres', 'Gas escapes easily from its lava', 'Built from many thin, runny lava flows'],
    comp: ['Lava as thick as toothpaste', 'Gas builds up until it blasts out', 'Layers of ash and lava', 'Mt. Rainier, near Seattle'] };
  function genVolc(n, lv) {
    const a = chance(.5) ? 'shield' : 'comp';
    if (lv === 1) return { form: 'shape', a, w: a === 'shield' ? rnd(6, 9) : rnd(0, 3), h: a === 'shield' ? rnd(0, 3) : rnd(6, 9) };
    if (lv === 3) return { form: 'fact', a, t: pick(VOLC_FACT3[a]), w: rnd(0, 9), h: rnd(0, 9) };
    return chance(.5) ? { form: 'shape', a, w: rnd(0, 9), h: rnd(0, 9) } : { form: 'fact', a, t: pick(VOLC_FACT[a]), w: rnd(0, 9), h: rnd(0, 9) };
  }
  const checkVolc = (it, r) => r.v === it.a ? { ok: true } : it.a === 'shield' ? { code: 'shield', cue: 'Runny lava, gentle slopes: shield' } : { code: 'comp', cue: 'Thick lava, steep, explosive: composite' };

  /* 7-5-05 weathering, erosion or deposition */
  const SURF = [
    ['Water freezes in a crack and splits a rock', '🧊'], ['Tree roots crack a rock', '🌳'], ['Acid rain dissolves limestone', '🌧️'], ['Iron in a rock rusts', '🟠'], ['Wind-blown sand wears down a hoodoo', '💨']
  ].map(([t, i]) => ({ t, i, a: 'weath' })).concat([
    ['A river carries sand downstream', '🏞️'], ['Wind blows soil off a field', '🌬️'], ['A glacier drags boulders along', '🏔️'], ['A landslide moves rock downhill', '⛰️']
  ].map(([t, i]) => ({ t, i, a: 'eros' }))).concat([
    ['A river drops sand at its mouth (a delta)', '🏝️'], ['A sandbar forms where a river slows', '🏖️'], ['A melting glacier leaves a boulder behind', '🪨'], ['Glacial till spread across the prairies', '🌾']
  ].map(([t, i]) => ({ t, i, a: 'depo' })));
  const SURF_CUE = { weath: 'Breaks rock where it sits: weathering', eros: 'Moves the pieces: erosion', depo: 'Drops them somewhere new: deposition' };
  // Level 1: two plain cases of each. Level 3: one agent doing different jobs (a glacier scrapes, carries, drops; wind carries, then piles).
  const SURF1 = ['Water freezes in a crack and splits a rock', 'Acid rain dissolves limestone', 'A river carries sand downstream', 'Wind blows soil off a field',
    'A river drops sand at its mouth (a delta)', 'A melting glacier leaves a boulder behind'];
  const SURF3 = [
    ['A glacier scrapes scratches into bedrock', '🏔️', 'weath', 'Scraping wears rock down where it is: weathering'], ['A sidewalk lifted and cracked by tree roots', '🌳', 'weath', 'Breaks it where it sits: weathering'],
    ['A limestone statue wears smooth in acid rain', '🗿', 'weath', 'Dissolved where it stands: weathering'], ['Salt underground dissolves, leaving a hollow', '🕳️', 'weath', 'Dissolving rock in place: weathering'],
    ['Wind carries sand across the Athabasca dunes', '🌬️', 'eros', 'Moving the sand: erosion'], ['Rain washes soil down a hillside', '🌧️', 'eros', 'Carrying soil away: erosion'], ['A rockfall tumbles down a slope', '⛰️', 'eros', 'Gravity moves the rock: erosion'],
    ['Wind-blown sand piles up into a dune', '🏜️', 'depo', 'Dropped in a new place: deposition'], ['Mud settles on the bottom of a lake', '🏞️', 'depo', 'Settling out: deposition'],
    ['A lone boulder on the prairie, dropped by an ice sheet', '🪨', 'depo', 'Left behind by the ice: deposition']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue }));
  const surfAt = lv => lv === 1 ? SURF.filter(x => SURF1.includes(x.t)) : lv === 3 ? SURF3 : SURF;

  /* 7-5-06 law of superposition: lower layers are older (undisturbed rock) */
  const FOSSILS = [['Trilobite', '🦐'], ['Ammonite', '🐚'], ['Fish', '🐟'], ['Leaf imprint', '🍃'], ['Dinosaur bone', '🦴'], ['Footprint', '🐾']];
  // Level 1: oldest or youngest in 3 or 4 layers. Level 2 as first built. Level 3: which layer formed just after or just before a named one,
  // and three fossils: which lived most recently.
  function genOld(n0, lv) {
    const n = lv === 1 ? rnd(3, 4) : rnd(4, 5), letters = shuffle(['A', 'B', 'C', 'D', 'E'].slice(0, n));
    const form = lv === 1 ? pick(['oldest', 'youngest']) : lv === 3 ? pick(['after', 'before', 'last']) : pick(['oldest', 'youngest', 'fossil']);
    const m = form === 'last' ? 3 : 2, fos = shuffle(FOSSILS.slice()).slice(0, m), spots = shuffle([...Array(n).keys()]).slice(0, m);
    // letters[k] is the layer k from the top. Fossils sit in different layers; spots[j] is fossil j's layer.
    const lower = spots[0] > spots[1] ? 0 : 1, top = spots.indexOf(Math.min(...spots));
    if (form === 'after' || form === 'before') {
      const k = form === 'after' ? rnd(1, n - 1) : rnd(0, n - 2), ref = letters[k];
      return { n, letters, form, fos, spots, ref, a: letters[form === 'after' ? k - 1 : k + 1] };
    }
    const a = form === 'oldest' ? letters[n - 1] : form === 'youngest' ? letters[0] : form === 'last' ? fos[top][0] : fos[lower][0];
    return { n, letters, form, fos, spots, a };
  }
  function checkOld(it, r) {
    if (r.v === it.a) return { ok: true };
    if (it.form === 'after') return { code: 'after', cue: 'The layer just above formed next' };
    if (it.form === 'before') return { code: 'before', cue: 'The layer just below formed first' };
    if (it.form === 'last') return { code: 'last', cue: 'The highest fossil is the youngest' };
    if (it.form === 'youngest') return { code: 'young', cue: 'The top layer formed last' };
    return { code: 'old', cue: 'Lower layers are older' };
  }

  return { LAYERS, LAYER_NAME, LAYER_FACT, LAYER_FACT3, genLayer, checkLayer, ROCK, ROCK_CUE, ROCK3, rockAt, genCrys, checkCrys, BOUND, BOUND_NAME, BOUND_FACT, BOUND_FACT3, genBound, checkBound,
    QUAKE, QUAKE_NAME, QUAKE_DESC, genQuake, checkQuake, VOLC_FACT, VOLC_FACT3, genVolc, checkVolc, SURF, SURF_CUE, SURF3, surfAt, FOSSILS, genOld, checkOld };
})();
/* ===================== MODEL END ===================== */

