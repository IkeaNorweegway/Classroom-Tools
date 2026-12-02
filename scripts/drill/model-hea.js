/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { rnd, pick, chance, shuffle } = Q;
  const val = Q.val;

  /* 7-3-01 Celsius and Kelvin: K = °C + 273 */
  const TEMPS = [-273, -200, -100, -40, -30, -20, -15, -10, -5, 0, 5, 10, 15, 20, 21, 22, 25, 30, 37, 40, 50, 60, 75, 80, 90, 100, 150, 200];
  // Level 1: to kelvin from 0 °C and up. Level 2 as first built. Level 3: below 0 °C both ways (a K under 273 is a negative °C).
  const TEMPS_UP = TEMPS.filter(c => c >= 0), TEMPS_NEG = TEMPS.filter(c => c < 0).concat([-50, -35, -25, -18]);
  function genK(n, lv) {
    if (lv === 1) { const c = pick(TEMPS_UP); return { form: 'toK', c, k: c + 273, v: c + 273 }; }
    const c = pick(lv === 3 ? TEMPS_NEG : TEMPS), form = chance(lv === 3 ? .45 : .6) ? 'toK' : 'toC'; return { form, c, k: c + 273, v: form === 'toK' ? c + 273 : c };
  }
  function checkK(it, r) {
    const x = val(r.v);
    if (x === it.v) return { ok: true };
    if (it.form === 'toC' && it.c < 0 && x === -it.c) return { code: 'sign', cue: 'Under 273 K is below 0 °C' };
    if (it.form === 'toK' && it.c < 0 && x === 273 - it.c) return { code: 'sign', cue: 'Add a negative: 273 − ' + -it.c };
    if (it.form === 'toK') {
      if (x < 0) return { code: 'neg-k', cue: 'No negative kelvin' };
      if (x === it.c - 273) return { code: 'sub', cue: 'K = °C + 273' };
      if (x === it.c) return { code: 'same', cue: 'Add 273 for kelvin' };
    } else {
      if (x === it.k + 273) return { code: 'add', cue: '°C = K − 273' };
      if (x === it.k) return { code: 'same', cue: 'Subtract 273 for °C' };
    }
    return { code: 'other', cue: 'Kelvin is 273 more than °C' };
  }

  /* 7-3-01 heat (thermal energy) vs temperature */
  // r = how much water: 0 a small container, 1 bathtub, 2 pool, 3 lake.
  const SMALL = [['Cup', '☕'], ['Mug', '☕'], ['Kettle', '🫖']], BIG = [['Bathtub', '🛁'], ['Swimming pool', '🏊'], ['Lake', '🏞️']];
  const big = o => ({ o, big: true, r: BIG.indexOf(o) + 1 }), small = o => ({ o, big: false, r: 0 });
  // Level 1: same object at two temperatures, or a cup and a big one at the same reading. Level 2 as first built.
  // Level 3: a hot cup against a cool lake, two big ones at the same reading (the bigger has more), two identical ones (same).
  function genMore(n, lv) {
    const kase = lv === 1 ? pick(['sameT', 'sameSize']) : lv === 3 ? pick(['hotSmall', 'bigOnly', 'bigOnly', 'twin']) : pick(['sameT', 'sameSize', 'hotSmall']);
    const ask = lv === 3 && kase !== 'bigOnly' ? 'thermal' : chance(.55) ? 'thermal' : 'temp';
    let A, B;
    if (kase === 'sameT') { const t = pick([20, 30, 40, 60, 80, 90]); A = Object.assign(small(pick(SMALL)), { t }); B = Object.assign(big(pick(BIG)), { t }); }
    else if (kase === 'sameSize') { const o = pick(SMALL), t1 = pick([20, 30, 40]), t2 = pick([70, 80, 90]); A = Object.assign(small(o), { t: t1 }); B = Object.assign(small(o), { t: t2 }); }
    else if (kase === 'bigOnly') { const [p, q] = shuffle(BIG.slice()).slice(0, 2), t = pick([15, 20, 25, 30]); A = Object.assign(big(p), { t }); B = Object.assign(big(q), { t }); }
    else if (kase === 'twin') { const o = pick(chance(.5) ? SMALL : BIG), t = pick([20, 40, 60, 80]); A = Object.assign(SMALL.includes(o) ? small(o) : big(o), { t }); B = Object.assign({}, A); }
    else { A = Object.assign(small(pick(SMALL)), { t: pick([80, 85, 90, 95]) }); B = Object.assign(big(pick(BIG)), { t: pick([15, 20, 25]) }); }
    if (chance(.5)) [A, B] = [B, A];
    let a;
    if (ask === 'temp') a = A.t === B.t ? 'same' : A.t > B.t ? 'A' : 'B';
    else a = A.r !== B.r ? (A.r > B.r ? 'A' : 'B') : A.t !== B.t ? (A.t > B.t ? 'A' : 'B') : 'same';
    return { ask, kase, A, B, a };
  }
  function checkMore(it, r) {
    if (r.v === it.a) return { ok: true };
    if (it.ask === 'temp') return it.a === 'same' ? { code: 'temp-amount', cue: 'Same reading: same temperature' } : { code: 'temp-amount', cue: 'Temperature ignores the amount' };
    if (it.kase === 'twin') return { code: 'twin', cue: 'Same amount, same temperature: same' };
    if (it.kase === 'bigOnly') return { code: 'thermal-amount', cue: 'Same temperature: more water has more' };
    if (it.kase === 'sameSize') return { code: 'hotter', cue: 'Same amount: hotter has more' };
    return { code: 'thermal-amount', cue: 'More particles: more thermal energy' };
  }

  /* 7-3-01 which way does heat flow (hot to cold; none at the same temperature) */
  const PAIRS = [
    [['Your hand', '🖐️', 34], ['Snowball', '⛄', 0]], [['Soup', '🍲', 80], ['Spoon', '🥄', 20]], [['Ice cube', '🧊', 0], ['Juice', '🧃', 22]],
    [['Warm house', '🏠', 21], ['Winter air', '❄️', -20]], [['Frozen peas', '🧊', -18], ['Your hand', '🖐️', 34]], [['Hot pan', '🍳', 150], ['Egg', '🥚', 5]],
    [['Hot cocoa', '☕', 70], ['Room air', '💨', 21]], [['Metal desk', '🔩', 21], ['Wood desk', '🪵', 21]], [['Drink', '🥤', 21], ['Room air', '💨', 21]]
  ];
  // Level 3: both below 0 °C (the warmer one still gives heat), heat flowing into you, and pairs that have reached the same temperature.
  const PAIRS3 = [
    [['Ice cube', '🧊', 0], ['Freezer air', '❄️', -18]], [['Snowbank', '⛄', -5], ['Winter air', '❄️', -30]], [['Lake water', '🏞️', 4], ['Winter air', '❄️', -25]],
    [['Your hand', '🖐️', 34], ['Hot tub', '🛁', 40]], [['Warm soup', '🍲', 50], ['Hot pan', '🍳', 150]],
    [['Spoon left in soup', '🥄', 60], ['Soup', '🍲', 60]], [['Pop can in the fridge', '🥫', 4], ['Fridge air', '💨', 4]]
  ];
  function genFlow(n, lv) {
    const bank = lv === 1 ? PAIRS.filter(([a, b]) => a[2] !== b[2]) : lv === 3 ? PAIRS3 : PAIRS;
    let [L, R] = pick(bank); if (chance(.5)) [L, R] = [R, L];
    return { L, R, a: L[2] === R[2] ? 'none' : L[2] > R[2] ? 'r' : 'l' };
  }
  function checkFlow(it, r) {
    if (r.v === it.a) return { ok: true };
    if (it.a === 'none') return { code: 'none', cue: 'Same temperature: no heat flows' };
    if (r.v === 'none') return { code: 'flows', cue: 'Different temperatures: heat flows' };
    if (it.L && it.L[2] <= 0 && it.R[2] <= 0) return { code: 'below-zero', cue: 'Heat flows from the warmer, even below 0 °C' };
    return { code: 'cold-flows', cue: 'Heat flows hot to cold' };
  }

  /* 7-3-02 particle model: expand or contract, and why */
  const SCEN = [
    ['Power lines on a hot day', 'exp'], ['A bridge in July heat', 'exp'], ['Thermometer liquid in a warm room', 'exp'], ['Railroad tracks in summer sun', 'exp'],
    ['A jar lid under hot water', 'exp'], ['Air in a balloon in the sun', 'exp'],
    ['Power lines at −30 °C', 'con'], ['A balloon in a freezer', 'con'], ['A sidewalk on a cold night', 'con'], ['Thermometer liquid outside in winter', 'con'], ['A bridge in January', 'con']
  ];
  // Level 3: work out heated or cooled from what you see (gaps close, a tire looks flat), and a "why" with a fourth choice (more particles).
  const SCEN3 = [
    ['A dented ping-pong ball pops out in hot water', 'exp'], ['Gaps between sidewalk slabs close up in summer', 'exp'], ['Train tracks buckle on a hot day', 'exp'],
    ['Power lines sag lower in July', 'exp'], ['A bridge\'s expansion joints are wide open in January', 'con'], ['A car tire looks flatter on a −25 °C morning', 'con'],
    ['An empty plastic bottle carried outside at −20 °C caves in', 'con'], ['Power lines pulled tight in a cold snap', 'con']
  ];
  function genPart(n, lv) {
    if (lv === 1 || chance(.6)) { const [t, a] = pick(lv === 3 ? SCEN3 : SCEN); return { form: 'scen', t, a, hot: a === 'exp' }; }
    const hot = chance(.6); return lv === 3 ? { form: 'why', hot, a: hot ? 'apart' : 'closer', four: true } : { form: 'why', hot, a: hot ? 'apart' : 'closer' };
  }
  function checkPart(it, r) {
    if (r.v === it.a) return { ok: true };
    if (r.v === 'bigger' || r.v === 'smaller') return { code: 'size', cue: 'Particles stay the same size' };
    if (r.v === 'more' || r.v === 'fewer') return { code: 'number', cue: 'Same number of particles' };
    if (it.form === 'scen') return it.a === 'exp' ? { code: 'exp', cue: 'Heated: particles spread apart' } : { code: 'con', cue: 'Cooled: particles move closer' };
    return it.hot ? { code: 'apart', cue: 'Heated: faster and farther apart' } : { code: 'closer', cue: 'Cooled: slower and closer together' };
  }

  /* 7-3-03 conduction, convection, radiation */
  const MODE = [
    ['A spoon in hot soup gets hot', '🥄'], ['A pan handle heats up', '🍳'], ['Bare feet on a cold tile floor', '🦶'], ['A hand on a cold metal railing', '🖐️'],
    ['Ironing a shirt', '👕'], ['An ice cube melts in your hand', '🧊']
  ].map(([t, i]) => ({ t, i, a: 'cond' })).concat([
    ['Warm air rises from a heater', '♨️'], ['Water circles in a boiling pot', '🍲'], ['A sea breeze blows onto land', '🌊'],
    ['Cool air sinks near a cold window', '🪟'], ['Warm air rises up a chimney', '🏠']
  ].map(([t, i]) => ({ t, i, a: 'conv' }))).concat([
    ['Feeling a campfire from 2 m away', '🔥'], ['The Sun warms Earth through space', '☀️'], ['A heat lamp keeps fries warm', '💡'],
    ['A dark car seat gets hot in the sun', '🚗'], ['Warmth from a glowing stove element', '🟠']
  ].map(([t, i]) => ({ t, i, a: 'rad' })));
  const MODE_CUE = { cond: 'Touching: conduction', conv: 'A moving fluid: convection', rad: 'Waves, no contact: radiation' };
  // Level 1: the three clearest of each. Level 3: lookalikes, each with its own cue (sand the Sun heated, a hair dryer, a toaster).
  const MODE1 = ['A spoon in hot soup gets hot', 'A pan handle heats up', 'Bare feet on a cold tile floor', 'Warm air rises from a heater', 'Water circles in a boiling pot',
    'A sea breeze blows onto land', 'Feeling a campfire from 2 m away', 'The Sun warms Earth through space', 'A heat lamp keeps fries warm'];
  const MODE3 = [
    ['Hot beach sand burns your bare feet', '🏖️', 'cond', 'Your feet touch the sand: conduction'], ['A metal slide burns your legs', '🛝', 'cond', 'Your legs touch the metal: conduction'],
    ['A pot sits on a hot burner', '🍳', 'cond', 'The pot touches the burner: conduction'], ['Chocolate melts in your closed hand', '🍫', 'cond', 'Touching: conduction'],
    ['A hair dryer blows hot air on wet hair', '💨', 'conv', 'Moving hot air: convection'], ['A furnace vent warms the whole room', '🏠', 'conv', 'Warm air circulates: convection'],
    ['Lake water turns over in the fall', '🏞️', 'conv', 'Cold water sinks: convection'], ['Hot air rises above a candle', '🕯️', 'conv', 'Rising hot air: convection'],
    ['The Sun warms your face through a window', '🪟', 'rad', 'Waves through glass, no contact: radiation'], ['A toaster browns bread without touching it', '🍞', 'rad', 'No contact, no moving air: radiation'],
    ['Your hand beside a hot stove, not touching it', '✋', 'rad', 'Beside it, not above: radiation'], ['Black asphalt gets hot on a sunny day', '🛣️', 'rad', 'Sunlight absorbed: radiation']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue }));
  const modeAt = lv => lv === 1 ? MODE.filter(m => MODE1.includes(m.t)) : lv === 3 ? MODE3 : MODE;

  /* 7-3-03 conductors and insulators; metal and wood at room temperature */
  const MATS = [[['Metal spoon', '🥄'], ['Wooden spoon', '🪵']], [['Copper pot', '🍲'], ['Foam cup', '🥤']], [['Steel railing', '🔩'], ['Wooden bench', '🪑']],
    [['Aluminum pan', '🍳'], ['Oven mitt', '🧤']], [['Metal desk', '🔩'], ['Wooden desk', '🪵']]];
  // Level 1: better conductor or insulator. Level 2 as first built. Level 3: which feels colder (metal) against which is colder (same),
  // on a winter day too, and which burns your hand faster when both sit in the sun at 50 °C (metal: it conducts heat in fast).
  function genCond(n, lv) {
    const ask = lv === 1 ? pick(['conductor', 'insulator']) : lv === 3 ? pick(['colder', 'colder', 'feels', 'burns']) : pick(['conductor', 'insulator', 'colder', 'faster']);
    const T = ask === 'burns' ? 50 : lv === 3 && ask === 'colder' && chance(.5) ? -20 : 21;
    const [m, w] = pick(ask === 'colder' || lv === 3 ? MATS.filter(p => /desk|spoon|railing/i.test(p[0][0])) : MATS), metalLeft = chance(.5);
    const A = metalLeft ? m : w, B = metalLeft ? w : m;
    const a = ask === 'colder' ? 'same' : (ask === 'insulator') === metalLeft ? 'B' : 'A';
    return { ask, A, B, metalLeft, a, T };
  }
  function checkCond(it, r) {
    if (r.v === it.a) return { ok: true };
    if (it.ask === 'colder') return { code: 'metal-colder', cue: 'Same temperature; metal conducts faster' };
    if (it.ask === 'feels') return r.v === 'same' ? { code: 'feels-same', cue: 'Same temperature, but metal pulls heat faster' } : { code: 'cond', cue: 'Metal conducts heat away faster' };
    if (it.ask === 'burns') return { code: 'burns', cue: 'Metal conducts heat into you faster' };
    if (r.v === 'same') return { code: 'same', cue: it.ask === 'insulator' ? 'Wood, foam and wool insulate' : 'Metals conduct heat fast' };
    return it.ask === 'insulator' ? { code: 'ins', cue: 'Wood, foam and wool insulate' } : { code: 'cond', cue: 'Metals conduct heat fast' };
  }

  /* 7-3-04 specific heat: water warms and cools slowly */
  const SPEC = [
    { q: 'Sunny afternoon: warms faster?', lo: ['Sand', '🏖️'], hi: ['Water', '🌊'], heat: true },
    { q: 'At night: cools faster?', lo: ['Sand', '🏖️'], hi: ['Water', '🌊'], heat: false },
    { q: 'On the stove: heats faster?', lo: ['Empty metal pot', '🍳'], hi: ['Pot of water', '🍲'], heat: true },
    { q: 'Bigger temperature swings?', lo: ['Calgary (inland)', '🏙️'], hi: ['Vancouver (ocean)', '🌊'], heat: true },
    { q: 'Changes temperature faster?', lo: ['Air', '💨'], hi: ['Lake', '🏞️'], heat: true },
    { q: 'Freezes first in the fall?', lo: ['Soil', '🟫'], hi: ['River', '🌊'], heat: false },
    // Level 3 only: the question asks for the water side (hiAns), so "the fast one" is the wrong habit.
    { q: 'Stays warm longer after sunset?', lo: ['Sand', '🏖️'], hi: ['Water', '🌊'], heat: false, hiAns: true },
    { q: 'Smaller temperature swings?', lo: ['Calgary (inland)', '🏙️'], hi: ['Vancouver (ocean)', '🌊'], heat: true, hiAns: true, cue: 'Ocean nearby: smaller swings' },
    { q: 'Takes more energy to warm by 1 °C?', lo: ['1 g of sand', '🏖️'], hi: ['1 g of water', '💧'], heat: true, hiAns: true },
    { q: 'Better coolant for a car engine?', lo: ['Air', '💨'], hi: ['Water', '💧'], heat: true, hiAns: true, cue: 'Water soaks up heat with little warming' }
  ];
  SPEC[3].cue = 'No ocean nearby: bigger swings';
  const SPEC_AT = { 1: [0, 2, 4], 2: [0, 1, 2, 3, 4, 5], 3: [1, 3, 5, 6, 7, 8, 9] };   // Level 1: daytime, "warms faster", water the slow one
  function genSpec(n, lv) { const s = pick(SPEC_AT[lv || 2]), loLeft = chance(.5), loAns = !SPEC[s].hiAns; return { s, loLeft, a: loLeft === loAns ? 'A' : 'B' }; }
  const checkSpec = (it, r) => r.v === it.a ? { ok: true } : { code: 'water-slow', cue: SPEC[it.s].cue || 'Water heats and cools slowly' };

  /* 7-3-05 insulation slows heat transfer both ways; it makes no heat */
  const INS = [
    { form: 'rate', t: 'A wool coat on a snowman. It melts…', i: '⛄', hot: false },
    { form: 'rate', t: 'Foam around an ice-cold drink. It warms up…', i: '🥤', hot: false },
    { form: 'rate', t: 'Hot soup in a thermos. It cools…', i: '🍲', hot: true },
    { form: 'rate', t: 'A blanket over a cooler of ice. The ice melts…', i: '🧊', hot: false },
    { form: 'rate', t: 'A tea cozy on a hot teapot. It cools…', i: '🫖', hot: true },
    { form: 'rate', t: 'Take the wool coat off the snowman. It melts…', i: '⛄', hot: false, bare: true },
    { form: 'rate', t: 'Hot soup poured out of the thermos into a bowl. It cools…', i: '🍲', hot: true, bare: true },
    { form: 'rate', t: 'The blanket comes off the cooler. The ice melts…', i: '🧊', hot: false, bare: true },
    { form: 'pick', t: 'Loses less heat?', A: ['Single-pane window', '🪟', 0], B: ['Double-pane window', '🪟', 1] },
    { form: 'pick', t: 'Loses less heat?', A: ['Thin attic insulation', '🏠', 0], B: ['Thick attic insulation', '🏠', 1] },
    { form: 'pick', t: 'Keeps cocoa hot longer?', A: ['Metal mug', '☕', 0], B: ['Foam cup', '🥤', 1] },
    { form: 'pick', t: 'Keeps a popsicle frozen longer?', A: ['Bare in a bag', '🍭', 0], B: ['In a foam cooler', '🧊', 1] },
    // Level 3 only (x3): warm-feeling wraps on cold things, a lid left off, and R-values.
    { form: 'rate', t: 'An ice cube wrapped in a wool sweater. It melts…', i: '🧊', hot: false, x3: true },
    { form: 'rate', t: 'A frozen turkey wrapped in a towel on the counter. It thaws…', i: '🦃', hot: false, x3: true },
    { form: 'rate', t: 'A blanket over a hot casserole. It cools…', i: '🥘', hot: true, x3: true },
    { form: 'rate', t: 'The thermos lid is left off. The soup cools…', i: '🍲', hot: true, bare: true, x3: true },
    { form: 'pick', t: 'Keeps an ice cube frozen longer?', A: ['Bare on a plate', '🧊', 0], B: ['In a wool sock', '🧦', 1], x3: true },
    { form: 'pick', t: 'Loses less heat in winter?', A: ['House with R-12 walls', '🏠', 0], B: ['House with R-40 walls', '🏠', 1], x3: true },
    { form: 'pick', t: 'Keeps soup hot longer?', A: ['Open thermos', '🍲', 0], B: ['Closed thermos', '🍲', 1], x3: true }
  ];
  // Level 1: the picks and the hot things kept hot. Level 2 as first built. Level 3: the new items, the snowman's coat and its removal.
  const INS_AT = lv => INS.map((x, k) => k).filter(k => { const x = INS[k];
    return lv === 1 ? !x.x3 && (x.form === 'pick' || (x.hot && !x.bare)) : lv === 3 ? x.x3 || x.bare || k === 0 : !x.x3; });
  function genIns(n, lv) {
    const k = pick(INS_AT(lv || 2)), x = INS[k];
    if (x.form === 'rate') return { k, form: 'rate', a: x.bare ? 'faster' : 'slower' };
    const swap = chance(.5); return { k, form: 'pick', swap, a: swap ? 'A' : 'B' };
  }
  function checkIns(it, r) {
    if (r.v === it.a) return { ok: true };
    if (it.form === 'rate' && INS[it.k].bare) return { code: 'bare', cue: 'No insulation: heat moves faster' };
    if (it.form === 'rate') return r.v === 'faster' && !INS[it.k].hot ? { code: 'makes-heat', cue: 'Insulation makes no heat' } : { code: 'slows', cue: 'Insulation slows heat both ways' };
    return { code: 'trapped-air', cue: 'More insulation: slower heat loss' };
  }

  return { TEMPS, genK, checkK, genMore, checkMore, PAIRS, PAIRS3, genFlow, checkFlow, SCEN, SCEN3, genPart, checkPart, MODE, MODE_CUE, MODE3, modeAt,
    MATS, genCond, checkCond, SPEC, SPEC_AT, genSpec, checkSpec, INS, INS_AT, genIns, checkIns };
})();
/* ===================== MODEL END ===================== */

