/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { rnd, pick, chance, shuffle } = Q;

  /* 7-1-01 biotic or abiotic (notes: soil is abiotic) */
  const BIOTIC = [
    ['Wolf', '🐺'], ['Aspen tree', '🌳'], ['Mushroom', '🍄'], ['Bacteria', '🦠'], ['Grass', '🌾'], ['Beaver', '🦫'],
    ['Great horned owl', '🦉'], ['Wood frog', '🐸'], ['Bull trout', '🐟'], ['White spruce', '🌲'], ['Bumblebee', '🐝'],
    ['Snowshoe hare', '🐇'], ['Mosquito', '🦟'], ['Earthworm', '🪱'], ['Wild rose', '🌹']
  ].map(([t, i]) => ({ t, i, a: 'bio' })).concat([
    ['Sunlight', '☀️'], ['Water', '💧'], ['Soil', '🟫'], ['Temperature', '🌡️'], ['Air', '💨'], ['Rock', '🪨'],
    ['Snow', '❄️'], ['Rain', '🌧️'], ['Wind', '🌬️'], ['Minerals', '💎']
  ].map(([t, i]) => ({ t, i, a: 'abio' })));
  const BIOTIC_CUES = { bio: 'It is alive: biotic', abio: 'Not alive: abiotic' };
  const lv2 = lv => lv === 1 || lv === 3 ? lv : 2;
  const only = (bank, names) => bank.filter(b => names.indexOf(b.t) >= 0);
  // Level 3: lookalikes. Things that grow or move but are not alive, and living things that do not look alive. Each has its own cue.
  const BIOTIC3 = [
    ['Lichen', '🪨', 'Lichen is a fungus and an alga living together: biotic'], ['Moss', '🌿', 'Moss is a small plant: biotic'],
    ['Pond algae', '🟢', 'Algae are tiny living producers: biotic'], ['Yeast', '🍞', 'Yeast is a living fungus: biotic'],
    ['Soil bacteria', '🦠', 'Too small to see, but alive: biotic'], ['Bread mould', '🦠', 'Mould is a living fungus: biotic']
  ].map(([t, i, cue]) => ({ t, i, cue, a: 'bio' })).concat([
    ['Fire', '🔥', 'Fire grows and moves, but is not alive: abiotic'], ['Ice crystals', '❄️', 'Crystals grow, but are not alive: abiotic'],
    ['Cloud', '☁️', 'Clouds move and change, but are not alive: abiotic'], ['River current', '🌊', 'Moving water is not alive: abiotic'],
    ['Humidity', '💧', 'Water in the air is not alive: abiotic'], ['Sand dune', '🏜️', 'Dunes move with the wind, but are not alive: abiotic']
  ].map(([t, i, cue]) => ({ t, i, cue, a: 'abio' })));
  const bioticAt = lv => (lv = lv2(lv)) === 1 ? only(BIOTIC, ['Wolf', 'Aspen tree', 'Grass', 'Beaver', 'Snowshoe hare', 'Sunlight', 'Water', 'Rock', 'Snow', 'Air']) : lv === 3 ? BIOTIC3 : BIOTIC;

  /* 7-1-02 producer, consumer or decomposer */
  const ROLE = [
    ['Grass', '🌾'], ['Aspen tree', '🌳'], ['White spruce', '🌲'], ['Wild rose', '🌹'], ['Willow', '🌿'], ['Saskatoon bush', '🫐']
  ].map(([t, i]) => ({ t, i, a: 'prod' })).concat([
    ['Snowshoe hare', '🐇'], ['Lynx', '🐈'], ['Wolf', '🐺'], ['Elk', '🦌'], ['Great horned owl', '🦉'], ['Grasshopper', '🦗'],
    ['Red fox', '🦊'], ['Golden eagle', '🦅'], ['Beaver', '🦫'], ['Black bear', '🐻'], ['Bull trout', '🐟']
  ].map(([t, i]) => ({ t, i, a: 'cons' }))).concat([
    ['Mushroom', '🍄'], ['Bacteria', '🦠'], ['Shelf fungus', '🍄'], ['Soil bacteria', '🦠'], ['Mould', '🦠']
  ].map(([t, i]) => ({ t, i, a: 'decomp' })));
  const ROLE_CUES = { prod: 'Makes its own food: producer', cons: 'Eats other living things: consumer', decomp: 'Breaks down dead things: decomposer' };
  // Level 3: a plant that traps insects is still a producer; animals that eat dead animals are consumers, not decomposers.
  const ROLE3 = [
    ['Sundew', '🌱', 'It traps insects, but makes its own food: producer'], ['Pond algae', '🟢', 'Algae make food from sunlight: producer'],
    ['Moss', '🌿', 'Moss makes food from sunlight: producer'], ['Duckweed', '🍃', 'A tiny floating plant: producer']
  ].map(([t, i, cue]) => ({ t, i, cue, a: 'prod' })).concat([
    ['Turkey vulture', '🦅', 'It eats dead animals, but it is an animal that eats: consumer'], ['Raven', '🐦‍⬛', 'Ravens eat what they find: consumer'],
    ['Mosquito', '🦟', 'It feeds on blood: consumer'], ['Grizzly bear', '🐻', 'Berries or fish, it eats: consumer']
  ].map(([t, i, cue]) => ({ t, i, cue, a: 'cons' }))).concat([
    ['Bread mould', '🍞', 'Mould breaks down old food: decomposer'], ['Puffball', '🍄', 'A fungus that breaks down dead wood: decomposer'],
    ['Soil bacteria', '🦠', 'Bacteria break down dead things: decomposer']
  ].map(([t, i, cue]) => ({ t, i, cue, a: 'decomp' })));
  const roleAt = lv => (lv = lv2(lv)) === 1 ? only(ROLE, ['Grass', 'Aspen tree', 'White spruce', 'Snowshoe hare', 'Wolf', 'Elk', 'Lynx', 'Mushroom', 'Bacteria']) : lv === 3 ? ROLE3 : ROLE;

  /* 7-1-02 food chains, food first. Arrows mean "is eaten by". */
  const CHAINS = [
    [['Grass', '🌾'], ['Grasshopper', '🦗'], ['Meadowlark', '🐦'], ['Hawk', '🦅']],
    [['Grass', '🌾'], ['Grasshopper', '🦗'], ['Frog', '🐸'], ['Garter snake', '🐍']],
    [['Grass', '🌾'], ['Mouse', '🐭'], ['Garter snake', '🐍'], ['Great horned owl', '🦉']],
    [['Aspen', '🌳'], ['Snowshoe hare', '🐇'], ['Lynx', '🐈']],
    [['Grass', '🌾'], ['Deer', '🦌'], ['Wolf', '🐺']],
    [['Aspen', '🌳'], ['Beaver', '🦫'], ['Wolf', '🐺']],
    [['Pond algae', '🌿'], ['Insect larva', '🐛'], ['Trout', '🐟'], ['Osprey', '🦅']],
    [['Clover', '🍀'], ['Ground squirrel', '🐿️'], ['Ferruginous hawk', '🦅']],
    [['Willow', '🌿'], ['Snowshoe hare', '🐇'], ['Red fox', '🦊']]
  ];
  const LEVELS = ['prod', 'pri', 'sec', 'ter'];
  // L1 3-link chains; L3 4-link chains, half of them drawn right to left (top eater first)
  function genLevel(n, lv) {
    lv = lv2(lv);
    const ids = CHAINS.map((_, i) => i).filter(i => lv === 1 ? CHAINS[i].length === 3 : lv === 3 ? CHAINS[i].length === 4 : true);
    const c = pick(ids), k = rnd(0, CHAINS[c].length - 1);
    return { c, k, a: LEVELS[k], rev: lv === 3 && chance(.5) };
  }
  function checkLevel(it, r) {
    if (r.v === it.a) return { ok: true };
    const p = LEVELS.indexOf(r.v);
    if (it.k === 0) return { code: 'prod', cue: 'Plants make food: producer' };
    if (p === it.k + 1) return { code: 'counted-producer', cue: 'The producer is not a consumer' };
    if (p === 0) return { code: 'not-prod', cue: 'It eats something: a consumer' };
    return { code: 'count', cue: 'Count the eaters from the producer' };
  }

  /* 7-1-02 which way does the arrow point? Food on the left half the time. */
  // L1 the cards are tagged food and eater; L3 the sentence is said other ways round
  const SAY = [['eats', 1], ['hunts', 1], ['feeds on', 1], ['is eaten by', 0], ['is food for', 0]];
  function genArrow(n, lv) {
    lv = lv2(lv);
    const c = rnd(0, CHAINS.length - 1), k = rnd(0, CHAINS[c].length - 2), foodLeft = chance(.5);
    // 'hunts' only when the food is an animal
    const [verb, eaterFirst] = lv === 3 ? pick(SAY.slice(1).filter(x => k > 0 || x[0] !== 'hunts')) : SAY[0];
    return { c, k, foodLeft, a: foodLeft ? 'r' : 'l', verb, eaterFirst: !!eaterFirst, tags: lv === 1 };
  }
  const checkArrow = (it, r) => r.v === it.a ? { ok: true } : it.eaterFirst === false ? { code: 'passive', cue: 'The second one eats: arrow to it' } : { code: 'eats', cue: 'Arrow points to the eater' };

  /* 7-1-02 food web: remove one, what happens to a directly linked one? */
  const WEB = {
    nodes: { lynx: ['Lynx', '🐈'], owl: ['Owl', '🦉'], wolf: ['Wolf', '🐺'], fox: ['Fox', '🦊'],
      hare: ['Hare', '🐇'], moose: ['Moose', '🦌'], beaver: ['Beaver', '🦫'], mouse: ['Mouse', '🐭'],
      aspen: ['Aspen', '🌳'], grass: ['Grass', '🌾'], willow: ['Willow', '🌿'] },
    rows: [['lynx', 'owl', 'wolf', 'fox'], ['hare', 'moose', 'beaver', 'mouse'], ['aspen', 'grass', 'willow']],
    edges: [['aspen', 'hare'], ['aspen', 'moose'], ['aspen', 'beaver'], ['grass', 'hare'], ['grass', 'moose'], ['grass', 'mouse'],
      ['willow', 'moose'], ['willow', 'beaver'], ['hare', 'lynx'], ['hare', 'owl'], ['hare', 'wolf'], ['hare', 'fox'],
      ['moose', 'wolf'], ['beaver', 'wolf'], ['mouse', 'owl'], ['mouse', 'fox']]
  };
  // L1 the link is lit up; L3 half the items are two links away along a chain (both ways round it goes down)
  function genWeb(n, lv) {
    lv = lv2(lv);
    if (lv === 3 && chance(.5)) {
      const paths = []; WEB.edges.forEach(([x, y]) => WEB.edges.forEach(([y2, z]) => { if (y2 === y) paths.push([x, y, z]); }));
      const [x, y, z] = pick(paths), lostBottom = chance(.5);
      return lostBottom ? { gone: x, mid: y, who: z, a: 'down', form: 'two' } : { gone: z, mid: y, who: x, a: 'down', form: 'two' };
    }
    const [food, eater] = pick(WEB.edges), lostFood = chance(.5);
    return Object.assign(lostFood ? { gone: food, who: eater, a: 'down' } : { gone: eater, who: food, a: 'up' }, { lit: lv === 1 });
  }
  const checkWeb = (it, r) => r.v === it.a ? { ok: true }
    : it.form === 'two' ? { code: 'two-step', cue: 'Follow it: the ' + WEB.nodes[it.mid][0].toLowerCase() + ' changes first' }
    : it.a === 'down' ? { code: 'lost-food', cue: 'It lost food: goes down' } : { code: 'lost-predator', cue: 'Fewer predators eat it: up' };

  /* 7-1-02 / §3 the 10% rule: one level up keeps 1/10 of the energy */
  const BASES = [1000, 2000, 5000, 8000, 10000, 20000, 30000, 40000, 50000, 60000, 100000];
  // L1 one level up from the producers; L3 two or three levels, either way
  function genEnergy(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const base = pick(BASES); return { base, g: 0, a: 1, given: base, v: base / 10 }; }
    const base = lv === 3 ? pick(BASES.filter(b => b >= 10000)) : pick(BASES); let g, a;
    if (lv === 3) { do { g = rnd(0, 3); a = rnd(0, 3); } while (Math.abs(g - a) < 2); return { base, g, a, given: base / Math.pow(10, g), v: base / Math.pow(10, a) }; }
    do { g = rnd(0, 3); a = rnd(0, 3); } while (g === a || Math.abs(g - a) > (chance(.7) ? 1 : 2));
    return { base, g, a, given: base / Math.pow(10, g), v: base / Math.pow(10, a) };
  }
  function checkEnergy(it, r) {
    const x = Q.val(r.v);
    if (x === it.v) return { ok: true };
    const steps = it.a - it.g;
    if (x === it.given * Math.pow(10, steps)) return steps > 0 ? { code: 'up-times', cue: 'Energy shrinks going up' } : { code: 'down-div', cue: 'Lower levels have more energy' };
    if (steps > 0 && Math.abs(x - it.given * Math.pow(.9, steps)) < 1e-6) return { code: 'ninety', cue: 'Only 10% passes up' };
    for (let j = 1; j < Math.abs(steps); j++) if (x === it.given / Math.pow(10, j) || x === it.given * Math.pow(10, j)) return { code: 'one-step', cue: (steps > 0 ? '÷ 10' : '× 10') + ' at every level: ' + Math.abs(steps) + ' times' };
    return { code: 'other', cue: steps > 0 ? 'One level up: ÷ 10' : 'One level down: × 10' };
  }

  /* 7-1-03 biodiversity = number of different species. Trap: the poorer plot has more individuals. */
  const KINDS = ['🌼', '🐞', '🐝', '🦋', '🐜', '🍄', '🐌', '🌿', '🍀', '🦗', '🐛', '🌸', '🕷️', '🌾'];
  // L1 no trap: the richer plot has about as many living things; L2 the poorer plot has more living things;
  // L3 the same trap, and the kinds differ by only 1
  function genBio(n, lv) {
    lv = lv2(lv);
    const rich = lv === 3 ? rnd(4, 6) : rnd(4, 7), poor = lv === 3 ? rich - 1 : rnd(1, Math.min(3, rich - 2)), kinds = shuffle(KINDS);
    if (lv === 1) {
      const rk = kinds.slice(0, rich), pk = kinds.slice(rich, rich + poor), rp = [], pp = [];
      rk.forEach(k => { rp.push(k); if (chance(.4)) rp.push(k); }); while (pp.length < Math.max(poor, rp.length - rnd(1, 3))) pp.push(pk[pp.length % poor]);
      const richLeft = chance(.5);
      return { A: shuffle(richLeft ? rp : pp), B: shuffle(richLeft ? pp : rp), nA: richLeft ? rich : poor, nB: richLeft ? poor : rich, a: richLeft ? 'A' : 'B' };
    }
    const richK = kinds.slice(0, rich), poorK = kinds.slice(rich, rich + poor);
    const richP = [], poorP = [];
    richK.forEach(k => { const m = rnd(1, 2); for (let j = 0; j < m; j++) richP.push(k); });
    const total = Math.min(16, Math.max(richP.length + rnd(2, 4), lv === 3 ? 12 : 10));
    for (let j = 0; j < total; j++) poorP.push(poorK[j % poor]);
    const richLeft = chance(.5);
    return { A: shuffle(richLeft ? richP : poorP), B: shuffle(richLeft ? poorP : richP), nA: richLeft ? rich : poor, nB: richLeft ? poor : rich, a: richLeft ? 'A' : 'B' };
  }
  const checkBio = (it, r) => r.v === it.a ? { ok: true } : { code: 'individuals', cue: 'Count kinds, not individuals: ' + Math.max(it.nA, it.nB) + ' vs ' + Math.min(it.nA, it.nB) };

  /* 7-1-04 natural or human-caused */
  const CHANGE = [
    ['Lightning starts a forest fire', '⚡', 'Cause: lightning'], ['A spring flood covers a valley', '🌊', 'Cause: snowmelt and rain'],
    ['A summer drought dries a slough', '☀️', 'Cause: little rain'], ['A disease kills many hares', '🦠', 'Cause: a disease'],
    ['A beaver dam floods a meadow', '🦫', 'Cause: beavers'], ['A windstorm knocks down trees', '🌪️', 'Cause: wind'],
    ['Hail flattens prairie grass', '🌨️', 'Cause: a storm']
  ].map(([t, i, why]) => ({ t, i, why, a: 'nat' })).concat([
    ['A wetland is drained for a farm', '🚜', 'Cause: people'], ['A forest is cleared for a road', '🛣️', 'Cause: people'],
    ['Oil spills into a river', '🛢️', 'Cause: people'], ['Zebra mussels ride in on a boat', '🚤', 'Cause: people moved them'],
    ['A lake is overfished', '🎣', 'Cause: people'], ['A campfire left burning starts a fire', '🏕️', 'Cause: people'],
    ['Purple loosestrife escapes a garden', '🌸', 'Cause: people planted it'], ['Smoke from a factory', '🏭', 'Cause: people']
  ].map(([t, i, why]) => ({ t, i, why, a: 'hum' })));
  const CHANGE_CUES = { nat: 'Nature caused it: natural', hum: 'People caused it: human-caused' };
  // Level 3: a fire, a flood or animals can be human-caused, and insects or ice can be natural: ask who started it.
  const CHANGE3 = [
    ['An ice storm snaps branches', '🧊', 'Cause: weather', 'Weather started it: natural'], ['Tent caterpillars strip aspen leaves', '🐛', 'Cause: insects', 'Insects started it: natural'],
    ['A landslide blocks a creek', '⛰️', 'Cause: rock and soil sliding', 'Nature started it: natural'], ['Wolves return and elk numbers drop', '🐺', 'Cause: predators', 'Animals started it: natural'],
    ['A spring flood carries silt onto a field', '🌊', 'Cause: snowmelt', 'Snowmelt started it: natural']
  ].map(([t, i, why, cue]) => ({ t, i, why, cue, a: 'nat' })).concat([
    ['Sparks from a train start a grass fire', '🚂', 'Cause: people’s train', 'A train started it: human-caused'], ['Fertilizer runoff turns a lake green', '🧪', 'Cause: farm fertilizer', 'Fertilizer from farms: human-caused'],
    ['Elk overgraze after wolves are hunted out', '🦌', 'Cause: hunting', 'Hunting started it: human-caused'], ['A river floods when a dam is opened', '🏗️', 'Cause: a dam', 'People opened the dam: human-caused'],
    ['Fish die when a plant warms the river', '🏭', 'Cause: warm water from a plant', 'People warmed the water: human-caused']
  ].map(([t, i, why, cue]) => ({ t, i, why, cue, a: 'hum' })));
  const changeAt = lv => (lv = lv2(lv)) === 1 ? only(CHANGE, ['Lightning starts a forest fire', 'A spring flood covers a valley', 'A windstorm knocks down trees', 'A wetland is drained for a farm', 'A forest is cleared for a road', 'Oil spills into a river']) : lv === 3 ? CHANGE3 : CHANGE;

  return { bioticAt, roleAt, changeAt, BIOTIC3, ROLE3, CHANGE3, SAY, BIOTIC, BIOTIC_CUES, ROLE, ROLE_CUES, CHAINS, LEVELS, genLevel, checkLevel, genArrow, checkArrow, WEB, genWeb, checkWeb,
    genEnergy, checkEnergy, KINDS, genBio, checkBio, CHANGE, CHANGE_CUES };
})();
/* ===================== MODEL END ===================== */

