/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { rnd, pick, chance, shuffle } = Q;
  const four = (all, ans) => { const o = shuffle(all.filter(x => x !== ans)).slice(0, 3); return all.filter(x => x === ans || o.includes(x)); };

  /* 7-4-01 solid, frame or shell */
  const TYPE = [
    ['A brick', '🧱'], ['A concrete dam', '⬛'], ['A tree trunk', '🪵'], ['A stone statue', '🗿'], ['A block of ice', '🧊']
  ].map(([t, i]) => ({ t, i, a: 'solid' })).concat([
    ['A bicycle', '🚲'], ['A building frame', '🏗️'], ['A spider web', '🕸️'], ['A ladder', '🪜'], ['A transmission tower', '🗼'], ['The Lethbridge Viaduct', '🌉']
  ].map(([t, i]) => ({ t, i, a: 'frame' }))).concat([
    ['An egg', '🥚'], ['A bike helmet', '⛑️'], ['An oil storage tank', '🛢️'], ['A pop can', '🥫'], ['A turtle shell', '🐢'], ['A canoe', '🛶']
  ].map(([t, i]) => ({ t, i, a: 'shell' })));
  const TYPE_CUE = { solid: 'Solid all through: solid', frame: 'Connected parts, open spaces: frame', shell: 'Thin curved surface: shell' };
  // Level 1: the clearest three of each. Level 3: lookalikes, each with its cue (a curved climbing dome is a frame, an igloo a shell).
  const TYPE1 = ['A brick', 'A concrete dam', 'A tree trunk', 'A bicycle', 'A ladder', 'A building frame', 'An egg', 'A bike helmet', 'A pop can'];
  const TYPE3 = [
    ['A stone pyramid', '🔺', 'solid', 'Stone all through: solid'], ['A sandcastle', '🏰', 'solid', 'Packed sand all through: solid'], ['A snow-block wall', '🧱', 'solid', 'Blocks all through: solid'],
    ['A playground climbing dome', '🧗', 'frame', 'Curved, but bars with open spaces: frame'], ['A Ferris wheel', '🎡', 'frame', 'Spokes and open spaces: frame'],
    ['A bird cage', '🐦', 'frame', 'Bars with open spaces: frame'], ['A skeleton', '💀', 'frame', 'Connected bones, open spaces: frame'],
    ['An igloo', '🛖', 'shell', 'A curved dome carries the load: shell'], ['A domed arena roof', '🏟️', 'shell', 'Thin curved roof: shell'], ['A crab shell', '🦀', 'shell', 'Thin curved cover: shell']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue }));
  const typeAt = lv => lv === 1 ? TYPE.filter(x => TYPE1.includes(x.t)) : lv === 3 ? TYPE3 : TYPE;

  /* 7-4-02 dead, live or dynamic load (snow is left out: the notes call it both) */
  const LOAD = [
    ['The steel and concrete of a bridge', '🌉'], ["A roof's own beams and shingles", '🏠'], ['The weight of the bleachers themselves', '🏟️'],
    ["A tower's own weight", '🗼'], ['The bricks of a wall', '🧱']
  ].map(([t, i]) => ({ t, i, a: 'dead' })).concat([
    ['People sitting in the bleachers', '👥'], ['Books on a shelf', '📚'], ['Furniture in a house', '🛋️'], ['Cars parked on a bridge', '🚗'],
    ['Water filling a tank', '💧'], ['Grain inside a grain elevator', '🌾']
  ].map(([t, i]) => ({ t, i, a: 'live' }))).concat([
    ['A wind gust hits a tower', '🌬️'], ['An earthquake shakes a building', '🏚️'], ['Moving traffic on a bridge', '🚚'],
    ['Fans jumping in a stadium', '🙌'], ['A chinook gust rocks a sign', '💨']
  ].map(([t, i]) => ({ t, i, a: 'dyn' })));
  const LOAD_CUE = { dead: "The structure's own weight: dead", live: 'What it holds: live load', dyn: 'Sudden or changing: dynamic' };
  // Level 1: the clearest. Level 3: the same thing as two loads (a parked truck is live, a braking truck dynamic; a tank's steel is dead, its water live).
  const LOAD1 = ['The steel and concrete of a bridge', "A roof's own beams and shingles", 'The bricks of a wall', 'People sitting in the bleachers', 'Books on a shelf',
    'Furniture in a house', 'A wind gust hits a tower', 'An earthquake shakes a building', 'Moving traffic on a bridge'];
  const LOAD3 = [
    ['A truck parked on a bridge', '🚚', 'live', 'Parked: its weight just sits there: live'], ['A truck braking hard on a bridge', '🛑', 'dyn', 'A sudden change: dynamic'],
    ['Cars parked in a parking garage', '🚗', 'live', 'What it holds: live'], ['The concrete floors of a parking garage', '🅿️', 'dead', "The garage's own weight: dead"],
    ['The water in a water tower', '💧', 'live', 'It fills and empties: live'], ['The steel of a water tower', '🗼', 'dead', "The tower's own weight: dead"],
    ['A crowd stomping in rhythm at a concert', '🎵', 'dyn', 'Repeated pushes: dynamic'], ['Hail hammering a roof', '🌨️', 'dyn', 'Sudden hits: dynamic'],
    ['A heavy piano in a classroom', '🎹', 'live', 'Furniture can be moved: live']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue }));
  const loadAt = lv => lv === 1 ? LOAD.filter(x => LOAD1.includes(x.t)) : lv === 3 ? LOAD3 : LOAD;

  /* 7-4-02 internal forces: from an arrow picture or an example */
  const FORCES = ['comp', 'tens', 'shear', 'tors'];
  const FORCE_NAME = { comp: 'Compression', tens: 'Tension', shear: 'Shear', tors: 'Torsion' };
  const FORCE_EX = {
    comp: [['A column holding up a roof', '🏛️'], ['Chair legs under a person', '🪑'], ['Squeezing a sponge', '🧽'], ['The bottom bricks of a wall', '🧱']],
    tens: [['A rope in tug-of-war', '🪢'], ['A suspension bridge cable', '🌉'], ['A stretched rubber band', '➰'], ['A guitar string', '🎸']],
    shear: [['Scissors cutting paper', '✂️'], ['A bolt holding two plates', '🔩'], ['A hole punch cutting paper', '📄'], ['Tearing a sheet of paper', '📃']],
    tors: [['Wringing out a towel', '🧺'], ['Turning a screwdriver', '🪛'], ['Twisting a bottle cap', '🍾'], ['Turning a key', '🔑']]
  };
  const FORCE_CUE = { comp: 'Squeezed together: compression', tens: 'Pulled apart: tension', shear: 'Sliding opposite ways: shear', tors: 'Twisted: torsion' };
  // Level 1: the first two examples of each. Level 3: harder examples, each with its cue (the top and bottom of a loaded shelf, a hinge pin, a drill bit).
  const FORCE_EX3 = {
    comp: [['The top edge of a loaded shelf', '📚', 'The top of a bent shelf is squeezed'], ['Standing on an empty pop can', '🥫', 'Squeezed from above: compression'], ['The stones of an arch', '🌉', 'An arch is squeezed together']],
    tens: [['The bottom edge of a loaded shelf', '📚', 'The bottom of a bent shelf is stretched'], ['A zip-line cable with a rider', '🧗', 'Pulled tight: tension'], ['The chain of a hanging plant', '🪴', 'Pulled down: tension']],
    shear: [['A hinge pin holding a door', '🚪', 'Two parts pushing opposite ways: shear'], ['A paper cutter slicing a stack', '📄', 'Blades slide past: shear'], ['Wind pushing a sign off its bolts', '🪧', 'The bolts are sliced sideways: shear']],
    tors: [['A drill bit boring a hole', '🛠️', 'Twisted: torsion'], ['The shaft of a turning doorknob', '🚪', 'Twisted: torsion'], ['Wringing out a wet swimsuit', '🩱', 'Twisted: torsion']]
  };
  function genForce(n, lv) {
    const a = pick(FORCES);
    if (lv === 3) { if (chance(.25)) return { form: 'arrows', a, flip: chance(.5) }; const [t, i, cue] = pick(FORCE_EX3[a]); return { form: 'example', a, t, i, cue }; }
    if (lv !== 1 && chance(.45)) return { form: 'arrows', a, flip: chance(.5) };
    const [t, i] = pick(lv === 1 ? FORCE_EX[a].slice(0, 2) : FORCE_EX[a]); return { form: 'example', a, t, i };
  }
  const checkForce = (it, r) => r.v === it.a ? { ok: true } : { code: 'is-' + it.a, cue: it.cue || FORCE_CUE[it.a] };

  /* 7-4-02 a beam on two supports: compression on top, tension underneath */
  const BEAMS = ['Wooden shelf', 'Plank bridge', 'Concrete beam', 'Steel beam'];
  // Level 1: squeezed or stretched, load near the middle. Level 3: the force names only (compression, tension), which side gets longer or shorter,
  // and the concrete questions.
  const BEAM_TOP = { squeezed: 1, comp: 1, shorter: 1 };
  function genBeam(n, lv) {
    const form = lv === 1 ? pick(['squeezed', 'stretched']) : lv === 3 ? pick(['comp', 'tens', 'longer', 'shorter', 'crack', 'rebar']) : pick(['squeezed', 'squeezed', 'stretched', 'crack', 'rebar']);
    return { form, beam: form === 'crack' || form === 'rebar' ? 'Concrete beam' : pick(BEAMS), off: lv === 1 ? rnd(-15, 15) : rnd(-60, 60), a: BEAM_TOP[form] ? 'top' : 'bottom' };
  }
  const BEAM_CUE3 = { comp: 'Compression = squeezed: the top', tens: 'Tension = stretched: the bottom', longer: 'The stretched side gets longer: bottom', shorter: 'The squeezed side gets shorter: top' };
  function checkBeam(it, r) {
    if (r.v === it.a) return { ok: true };
    if (BEAM_CUE3[it.form]) return { code: it.form, cue: BEAM_CUE3[it.form] };
    if (it.form === 'squeezed') return { code: 'top', cue: 'Top is squeezed: compression' };
    if (it.form === 'stretched') return { code: 'bottom', cue: 'Bottom is stretched: tension' };
    if (it.form === 'crack') return { code: 'crack', cue: 'Concrete cracks where stretched: bottom' };
    return { code: 'rebar', cue: 'Steel goes on the stretched side' };
  }

  /* 7-4-03 stability: tipping angle = atan((base / 2) / CoG height). Shapes are uniform, so the CoG is exact. */
  // kind 'rect' | 'wide' (trapezoid, wide bottom) | 'narrow' (wide top). b = bottom width, t = top width, H = height (px).
  function shape() {
    const kind = pick(['rect', 'wide', 'narrow']), H = rnd(90, 250), b0 = rnd(50, 190);
    const b = kind === 'narrow' ? Math.round(b0 * .55) : b0, t = kind === 'rect' ? b : kind === 'wide' ? Math.round(b0 * .4) : b0;
    const hc = H * (b + 2 * t) / (3 * (b + t)), ang = Math.atan2(b / 2, hc) * 180 / Math.PI;
    return { kind, b, t, H, hc, ang };
  }
  // Level 1: two plain blocks, 20°+ apart. Level 2 as first built. Level 3: the looks mislead: the more stable block is the taller one,
  // or the one with the narrower base (8°+ apart).
  function genStable(n0, lv) {
    let A, B, n = 0;
    const bad = () => { const d = Math.abs(A.ang - B.ang), w = A.ang > B.ang ? A : B, l = w === A ? B : A;
      if (lv === 1) return A.kind !== 'rect' || B.kind !== 'rect' || d < 20;
      if (lv === 3) return d < 8 || !(w.H > l.H + 20 || w.b < l.b - 15);
      return d < 12; };
    do { A = shape(); B = shape(); if (lv === 1) { A = rectShape(); B = rectShape(); } n++; } while (bad() && n < 4000);
    return { A, B, a: A.ang > B.ang ? 'A' : 'B' };
  }
  function rectShape() { const H = rnd(90, 250), b = rnd(50, 190), hc = H / 2; return { kind: 'rect', b, t: b, H, hc, ang: Math.atan2(b / 2, hc) * 180 / Math.PI }; }
  const checkStable = (it, r) => r.v === it.a ? { ok: true } : { code: 'cog', cue: 'Lower CoG, wider base: more stable' };

  /* 7-4-04 lever class: what is in the middle */
  const LEVER_EX = [['Seesaw', '⚖️', 1], ['Scissors', '✂️', 1], ['Pliers', '🔧', 1], ['Nutcracker', '🌰', 2], ['Bottle opener', '🍾', 2],
    ['Fishing rod', '🎣', 3], ['Broom', '🧹', 3], ['Hockey stick', '🏒', 3], ['Baseball bat', '⚾', 3]];
  const CLASS_CUE = { 1: 'Fulcrum in the middle: 1st class', 2: 'Load in the middle: 2nd class', 3: 'Effort in the middle: 3rd class' };
  // Level 1: diagrams only, drawn left to right with the middle part in the centre. Level 3: mostly everyday levers you have to picture
  // (a wheelbarrow, tweezers, your forearm, a hammer pulling a nail), and diagrams either way round.
  const LEVER_EX3 = [['Wheelbarrow', '🛒', 2, 'The load sits between the wheel and your hands: 2nd'], ['Tweezers', '🤏', 3, 'You squeeze in the middle: 3rd'],
    ['Your forearm lifting a book', '💪', 3, 'The muscle pulls between elbow and hand: 3rd'], ['A hammer pulling a nail', '🔨', 1, 'The head is the fulcrum, between nail and hand: 1st'],
    ['A crowbar prying up a board', '🪵', 1, 'It pivots between the board and your hand: 1st'], ['Nutcracker', '🌰', 2, 'The nut sits in the middle: 2nd']];
  function genLever(n, lv) {
    if (lv === 1) { const c = rnd(1, 3); return { form: 'diagram', cls: c, a: String(c), flip: false, d: 1 }; }
    if (lv === 3 && chance(.65)) { const [t, i, c, cue] = pick(LEVER_EX3); return { form: 'example', t, i, cls: c, a: String(c), flip: chance(.5), cue }; }
    if (lv !== 3 && chance(.35)) { const [t, i, c] = pick(LEVER_EX); return { form: 'example', t, i, cls: c, a: String(c), flip: chance(.5) }; }
    const c = rnd(1, 3); return { form: 'diagram', cls: c, a: String(c), flip: chance(.5), d: rnd(0, 2) };
  }
  const checkLever = (it, r) => r.v === it.a ? { ok: true } : { code: 'class-' + it.a, cue: it.cue || CLASS_CUE[it.cls] };

  /* 7-4-04 mechanical advantage = load force ÷ effort force */
  // Level 1: MA 2 to 5, effort 10, 20 or 50 N. Level 2 as first built. Level 3: MA below 1 (a 3rd-class lever), halves (2.5, 1.5) and big loads.
  function genMA(n, lv) {
    if (lv === 1) { const ma = rnd(2, 5), E = pick([10, 20, 50]); return { L: ma * E, E, v: Q.q(ma), small: false }; }
    if (lv === 3) {
      const f = pick(['small', 'small', 'half', 'big']);
      if (f === 'small') { const L = pick([10, 20, 25, 30, 50]), k = pick([2, 4, 5]); return { L, E: L * k, v: Q.q(1, k), small: true }; }
      if (f === 'half') { const [L, E] = pick([[250, 100], [150, 100], [75, 50], [125, 50], [350, 100], [45, 30]]); return { L, E, v: Q.q(L / Q.gcd(L, E), E / Q.gcd(L, E)), small: false }; }
      const ma = pick([4, 6, 8, 12, 15]), E = pick([150, 200, 250, 300]); return { L: ma * E, E, v: Q.q(ma), small: false };
    }
    if (chance(.2)) { const L = pick([10, 20, 30, 40, 50]), k = pick([2, 4]); return { L, E: L * k, v: Q.q(1, k), small: true }; }
    const ma = pick([2, 3, 4, 5, 6, 8, 10]), E = pick([10, 20, 25, 30, 40, 50, 60, 100]); return { L: ma * E, E, v: Q.q(ma), small: false };
  }
  function checkMA(it, r) {
    const x = Q.val(r.v);
    if (Q.eq(r.v, it.v)) return { ok: true };
    if (Math.abs(x - it.E / it.L) < 1e-9) return { code: 'flip', cue: 'MA = load ÷ effort' };
    if (x === it.L - it.E || x === it.E - it.L) return { code: 'sub', cue: "Divide, don't subtract" };
    if (x === it.L * it.E) return { code: 'mul', cue: "Divide, don't multiply" };
    return { code: 'other', cue: 'MA = load ÷ effort' };
  }

  /* 7-4-04 name the simple machine */
  const MACH = ['lever', 'wheel', 'pulley', 'incline', 'wedge', 'screw'];
  const MACH_NAME = { lever: 'Lever', wheel: 'Wheel and axle', pulley: 'Pulley', incline: 'Inclined plane', wedge: 'Wedge', screw: 'Screw' };
  const MACH_EX = {
    lever: [['Seesaw', '⚖️'], ['Fishing rod', '🎣'], ['Nutcracker', '🌰'], ['Bottle opener', '🍾'], ['Broom', '🧹']],
    wheel: [['Doorknob', '🚪'], ['Steering wheel', '🚗'], ['Screwdriver', '🪛'], ['Water tap', '🚰'], ['Bike pedals and crank', '🚲']],
    pulley: [['Flagpole rope', '🏳️'], ['Window blind cord', '🪟'], ['Crane hook and rope', '🏗️'], ['Well bucket rope', '🪣']],
    incline: [['Wheelchair ramp', '♿'], ['Staircase', '🪜'], ['Switchback mountain road', '🏔️'], ['Loading ramp', '🚚']],
    wedge: [['Axe', '🪓'], ['Knife', '🔪'], ['Chisel', '🔨'], ['Nail tip', '📌'], ['Doorstop', '🛑']],
    screw: [['Wood screw', '🔩'], ['Jar lid', '🥫'], ['Lightbulb base', '💡'], ['Car jack', '🚘']]
  };
  const MACH_CUE = { lever: 'A bar on a pivot: lever', wheel: 'Big wheel turns small axle', pulley: 'Rope over a wheel: pulley', incline: 'A sloped surface: inclined plane', wedge: 'Two slopes that split: wedge', screw: 'Ramp wrapped around: screw' };
  // Level 1: the two plainest of each. Level 3: lookalikes, always offered with the machine they look like (a screwdriver with "screw",
  // a switchback road with "screw", a jar lid with "wheel and axle", a doorstop with "inclined plane").
  const MACH1 = { lever: ['Seesaw', 'Bottle opener'], wheel: ['Steering wheel', 'Doorknob'], pulley: ['Flagpole rope', 'Well bucket rope'], incline: ['Wheelchair ramp', 'Loading ramp'],
    wedge: ['Axe', 'Knife'], screw: ['Wood screw', 'Lightbulb base'] };
  const MACH3 = [['Screwdriver', '🪛', 'wheel', 'screw', 'The handle is a wheel turning an axle'], ['Water tap', '🚰', 'wheel', 'screw', 'The handle is a wheel turning an axle'],
    ['Jar lid', '🥫', 'screw', 'wheel', 'A ramp wrapped around: screw'], ['Car jack', '🚘', 'screw', 'lever', 'A ramp wrapped around: screw'],
    ['Switchback mountain road', '🏔️', 'incline', 'screw', 'A sloped road, not wrapped round a post: inclined plane'], ['Staircase', '🪜', 'incline', 'wedge', 'A sloped surface: inclined plane'],
    ['Doorstop', '🛑', 'wedge', 'incline', 'Pushed under a door to jam it: wedge'], ['Nail tip', '📌', 'wedge', 'screw', 'Two slopes that split: wedge'],
    ['Window blind cord', '🪟', 'pulley', 'wheel', 'Cord over a wheel: pulley'], ['Hockey stick', '🏒', 'lever', 'wedge', 'A bar that pivots: lever']];
  function genMach(n, lv) {
    if (lv === 3) { const [t, i, a, near, cue] = pick(MACH3), rest = shuffle(MACH.filter(x => x !== a && x !== near)).slice(0, 2); return { a, t, i, near, cue, opts: MACH.filter(x => x === a || x === near || rest.includes(x)) }; }
    const a = pick(MACH), [t, i] = pick(lv === 1 ? MACH_EX[a].filter(e => MACH1[a].includes(e[0])) : MACH_EX[a]); return { a, t, i, opts: four(MACH, a) };
  }
  const checkMach = (it, r) => r.v === it.a ? { ok: true } : { code: 'is-' + it.a, cue: it.cue || MACH_CUE[it.a] };

  return { TYPE, TYPE_CUE, TYPE3, typeAt, LOAD, LOAD_CUE, LOAD3, loadAt, FORCES, FORCE_NAME, FORCE_EX, FORCE_EX3, genForce, checkForce, genBeam, checkBeam, shape, genStable, checkStable,
    LEVER_EX, LEVER_EX3, genLever, checkLever, genMA, checkMA, MACH, MACH_NAME, MACH_EX, MACH1, MACH3, genMach, checkMach };
})();
/* ===================== MODEL END ===================== */

