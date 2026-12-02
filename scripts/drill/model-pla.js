/* ===================== MODEL START (no DOM) ===================== */
const MODEL = (() => {
  const { rnd, pick, chance, shuffle } = Q;
  // Four choices from a fixed list: the answer plus three others, kept in list order.
  const lv2 = lv => lv === 1 || lv === 3 ? lv : 2;
  const only = (bank, names) => bank.filter(b => names.indexOf(b.t) >= 0);
  const four = (all, ans, not) => { const others = shuffle(all.filter(x => x !== ans && !(not || []).includes(x))).slice(0, 3); return all.filter(x => x === ans || others.includes(x)); };

  /* 7-2-01 plant cell parts (the five in the notes) */
  const CELL = ['wall', 'membrane', 'vacuole', 'chloro', 'nucleus'];
  const CELL_NAME = { wall: 'Cell wall', membrane: 'Cell membrane', vacuole: 'Vacuole', chloro: 'Chloroplast', nucleus: 'Nucleus' };
  const CELL_JOB = { wall: 'support and shape', membrane: 'controls what moves in and out', vacuole: 'stores water, keeps the cell firm', chloro: 'photosynthesis happens here', nucleus: 'control centre, holds DNA' };
  const CELL_CUE = { wall: 'Stiff outer layer: cell wall', membrane: 'Thin layer inside the wall: membrane', vacuole: 'Big water store: vacuole', chloro: 'Green ovals: chloroplasts', nucleus: 'Control centre: nucleus' };
  // L1 three choices, the easy-to-see parts; L3 the job is given, nothing is lit up until the answer, all five offered
  function genCell(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const a = pick(['wall', 'chloro', 'nucleus', 'vacuole']), o = shuffle(CELL.filter(x => x !== a)).slice(0, 2); return { a, opts: CELL.filter(x => x === a || o.includes(x)), lay: rnd(0, 2) }; }
    if (lv === 3) { const a = pick(CELL); return { a, opts: CELL.slice(), lay: rnd(0, 2), job: CELL_JOB[a] }; }
    const a = pick(CELL); return { a, opts: four(CELL, a), lay: rnd(0, 2) };
  }
  const checkCell = (it, r) => r.v === it.a ? { ok: true } : { code: 'is-' + it.a, cue: CELL_CUE[it.a] };

  /* 7-2-01 plant or animal cell. Onion skin cells are plant cells with no chloroplasts. */
  // L1 plant cells always show chloroplasts; L3 plant cells never do (onion skin), so the wall and vacuole decide
  function genKind(n, lv) { lv = lv2(lv); const a = chance(.5) ? 'plant' : 'animal'; return { a, onion: a === 'plant' && (lv === 3 || (lv === 2 && chance(.35))), seed: rnd(1, 9999) }; }
  const checkKind = (it, r) => r.v === it.a ? { ok: true } : it.a === 'plant' ? { code: 'plant', cue: it.onion ? 'Cell wall, big vacuole: still plant' : 'Cell wall and chloroplasts: plant' } : { code: 'animal', cue: 'No cell wall: animal cell' };

  /* 7-2-02 which part does this job (root and shoot systems) */
  const PARTS = ['root', 'stem', 'leaf', 'flower'];
  const JOBS = [
    ['Absorbs water and minerals', 'root'], ['Anchors the plant', 'root'], ['Stores food, like a carrot', 'root'],
    ['Holds the leaves up to the light', 'stem'], ['Carries water up to the leaves', 'stem'], ['Supports the plant', 'stem'],
    ["Makes the plant's food", 'leaf'], ['Main place for photosynthesis', 'leaf'], ['Takes in carbon dioxide', 'leaf'],
    ['Makes seeds', 'flower'], ['Attracts pollinators', 'flower'], ['Makes pollen', 'flower']
  ].map(([t, a]) => ({ t, a }));
  const JOB_CUE = { root: 'Roots absorb, anchor, store', stem: 'Stems support and carry', leaf: 'Leaves make the food', flower: 'Flowers are for reproduction' };
  // L3: the part we eat (a potato is a stem tuber, as in the notes; broccoli is flower buds) and other jobs, each with a cue
  const JOBS3 = [
    ['Carrot: the part we eat', 'root', 'A carrot stores food in its root'], ['Beet: the part we eat', 'root', 'A beet is a swollen root'],
    ['Potato: the part we eat', 'stem', 'A potato is a stem tuber, not a root'], ['Asparagus: the part we eat', 'stem', 'Asparagus spears are young stems'],
    ['Lettuce: the part we eat', 'leaf', 'We eat lettuce leaves'], ['Spinach: the part we eat', 'leaf', 'We eat spinach leaves'],
    ['Broccoli: the part we eat', 'flower', 'Broccoli heads are flower buds'], ['Cauliflower: the part we eat', 'flower', 'Cauliflower is a mass of flower buds'],
    ['Has root hairs that take in water', 'root', 'Root hairs grow on roots'], ['Becomes the fruit after pollination', 'flower', 'The ovary in the flower becomes the fruit'],
    ['Full of chloroplasts', 'leaf', 'Leaf cells hold the most chloroplasts']
  ].map(([t, a, cue]) => ({ t, a, cue }));
  const EASYJOB = ['Absorbs water and minerals', 'Holds the leaves up to the light', "Makes the plant's food", 'Makes seeds'];
  function genJob(n, lv) { lv = lv2(lv); return Object.assign({}, pick(lv === 1 ? only(JOBS, EASYJOB) : lv === 3 ? JOBS3 : JOBS)); }
  function checkJob(it, r) {
    if (r.v === it.a) return { ok: true };
    if (it.cue) return { code: 'is-' + it.a, cue: it.cue };
    if (it.a === 'leaf' && r.v === 'root' && /food/.test(it.t)) return { code: 'root-food', cue: 'Roots take water, not food' };
    return { code: 'is-' + it.a, cue: JOB_CUE[it.a] };
  }

  /* 7-2-02 xylem or phloem. Form 'cargo': what moves -> which tube. Form 'tube': tube -> what it carries. */
  const CARGO = [
    ['Water and minerals moving up from the roots', 'xylem'], ['Red dye climbing a celery stalk', 'xylem'], ['Water reaching the leaves', 'xylem'],
    ['Sugar moving out of the leaves', 'phloem'], ['Maple sap carrying sugar', 'phloem'], ['Food from the leaves going to the roots', 'phloem']
  ].map(([t, a]) => ({ t, a }));
  // L3 sugar going up or into fruit and roots (phloem goes wherever sugar is needed, as the notes say) and water to flowers
  const CARGO3 = [
    ['Sugar reaching a growing apple', 'phloem', 'Sugar from the leaves: phloem'], ['Sugar stored in a carrot root', 'phloem', 'Sugar from the leaves: phloem'],
    ['Food moving up to new buds in spring', 'phloem', 'Phloem takes sugar wherever it is needed, even up'],
    ['Minerals reaching a new leaf', 'xylem', 'Minerals travel with the water: xylem'], ['Water reaching a flower petal', 'xylem', 'Water up from the roots: xylem'],
    ['Blue dye in the water colouring a white carnation', 'xylem', 'The dye is in the water: xylem']
  ].map(([t, a, cue]) => ({ t, a, cue }));
  function genTube(n, lv) {
    lv = lv2(lv);
    const left = chance(.5) ? 'xylem' : 'phloem';
    if (lv === 3) return Object.assign({ form: 'cargo', left, bare: true }, pick(CARGO3));   // bare: nothing lit or moving until the answer
    if (lv === 1) { const tube = chance(.5) ? 'xylem' : 'phloem'; return { form: 'tube', tube, left, a: tube === 'xylem' ? 'water' : 'sugar', easy: true }; }
    if (chance(.6)) return Object.assign({ form: 'cargo', left }, pick(CARGO));
    const tube = chance(.5) ? 'xylem' : 'phloem';
    return { form: 'tube', tube, left, a: tube === 'xylem' ? 'water' : 'sugar' };
  }
  function checkTube(it, r) {
    if (r.v === it.a) return { ok: true };
    if (r.v === 'soil') return { code: 'soil-food', cue: 'Plants make food; soil gives water' };
    if (it.cue) return { code: it.a, cue: it.cue };
    const isX = it.form === 'cargo' ? it.a === 'xylem' : it.tube === 'xylem';
    return { code: isX ? 'xylem' : 'phloem', cue: isX ? 'Xylem: water up from roots' : 'Phloem: sugar from the leaves' };
  }

  /* 7-2-03 photosynthesis: carbon dioxide + water (+ light) -> glucose + oxygen. One box is blank. */
  const PHOTO = ['light', 'water', 'co2', 'glucose', 'oxygen', 'soil'];
  const PHOTO_NAME = { light: 'Light', water: 'Water', co2: 'Carbon dioxide', glucose: 'Glucose', oxygen: 'Oxygen', soil: 'Soil' };
  const PHOTO_CUE = { light: 'Light is the energy in', water: 'Water comes up from the soil', co2: 'Carbon dioxide comes from the air', glucose: 'Glucose is the food made', oxygen: 'Oxygen goes out into the air' };
  // L1 no soil offered; L3 a clue names the part, and soil is offered on the input side
  const CLUES = {
    light: ['The energy that drives it', 'What a plant in a dark cupboard is missing'], water: ['Roots take this in', 'It comes up the xylem'],
    co2: ['Leaves take this gas from the air', 'Animals breathe it out; plants use it'], glucose: ['The sugar the plant makes', 'The phloem carries it'],
    oxygen: ['Bubbles from a pond plant in sunlight', 'The gas plants give off']
  };
  function genPhoto(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const a = pick(['light', 'water', 'co2', 'glucose', 'oxygen']); return { a, opts: four(PHOTO.filter(x => x !== 'soil'), a) }; }
    if (lv === 3) { const a = pick(['light', 'water', 'co2', 'glucose', 'oxygen']), inSide = ['light', 'water', 'co2'].includes(a), others = shuffle(PHOTO.filter(y => y !== a && y !== 'soil')).slice(0, inSide ? 2 : 3); return { a, opts: PHOTO.filter(x => x === a || others.includes(x) || (inSide && x === 'soil')), clue: pick(CLUES[a]) }; }
    const a = pick(['light', 'water', 'co2', 'glucose', 'oxygen']), inSide = ['light', 'water', 'co2'].includes(a);
    // 'Soil' is offered often on the input side: the "food from soil" idea.
    const others = shuffle(PHOTO.filter(y => y !== a && y !== 'soil')).slice(0, 2);
    const opts = inSide && chance(.7) ? PHOTO.filter(x => x === a || x === 'soil' || others.includes(x)) : four(PHOTO, a);
    return { a, opts };
  }
  function checkPhoto(it, r) {
    if (r.v === it.a) return { ok: true };
    if (r.v === 'soil') return { code: 'soil', cue: 'Soil gives water, not food' };
    return { code: 'is-' + it.a, cue: PHOTO_CUE[it.a] };
  }

  /* 7-2-04 flower parts. A part and the whole it belongs to are never both offered. */
  const FLOWER = ['petal', 'sepal', 'stamen', 'anther', 'pistil', 'stigma', 'ovary'];
  const FLOWER_NAME = { petal: 'Petal', sepal: 'Sepal', stamen: 'Stamen', anther: 'Anther', pistil: 'Pistil', stigma: 'Stigma', ovary: 'Ovary' };
  const FLOWER_JOB = { petal: 'attracts pollinators', sepal: 'protects the bud', stamen: 'makes pollen', anther: 'makes the pollen', pistil: 'receives pollen, holds the ovules', stigma: 'catches pollen', ovary: 'holds ovules; becomes the fruit' };
  const CLASH = { stamen: ['anther'], anther: ['stamen'], pistil: ['stigma', 'ovary'], stigma: ['pistil'], ovary: ['pistil'] };
  // L1 the four big parts; L3 the job is given and nothing is lit up until the answer
  function genFlower(n, lv) {
    lv = lv2(lv);
    if (lv === 1) { const BIG = ['petal', 'sepal', 'stamen', 'pistil'], a = pick(BIG); return { a, opts: BIG.slice() }; }
    const a = pick(FLOWER); return { a, opts: four(FLOWER, a, CLASH[a]), job: lv === 3 ? FLOWER_JOB[a] : undefined };
  }
  const checkFlower = (it, r) => r.v === it.a ? { ok: true } : { code: 'is-' + it.a, cue: FLOWER_NAME[it.a] + ': ' + FLOWER_JOB[it.a] };

  /* 7-2-04 sexual or asexual */
  const REPRO = [
    ['A bee carries pollen to another flower', '🐝'], ['Canola seeds form after pollination', '🌼'], ['Saskatoon berry seeds sprout', '🫐'],
    ['Apple seeds grow into new trees', '🍎'], ['Wind carries wheat pollen', '🌾'], ['Pollen joins an egg in the ovary', '🌸']
  ].map(([t, i]) => ({ t, i, a: 'sex', why: 'Two parents: offspring differ' })).concat([
    ['Strawberry runners root nearby', '🍓'], ['A potato tuber sprouts', '🥔'], ['A tulip bulb splits in two', '🌷'],
    ['A willow cutting grows roots', '🌿'], ['A garlic clove grows a new plant', '🧄'], ['Aspen roots send up new trees', '🌳']
  ].map(([t, i]) => ({ t, i, a: 'asex', why: 'One parent: identical offspring' })));
  const REPRO_CUE = { sex: 'Pollen and seeds: sexual', asex: 'One parent, a clone: asexual' };
  // L3: a "seed" potato and grafting are asexual; hybrid seed is sexual. Each with its own cue.
  const REPRO3 = [
    ['Hybrid canola seed from two parent lines', '🌼', 'sex', 'Two parents, a seed: sexual'], ['Pine pollen blows onto a cone', '🌲', 'sex', 'Pollen joins an egg: sexual'],
    ['A pea pod fills with seeds after pollination', '🫛', 'sex', 'Seeds from pollination: sexual'], ['A sunflower head ripens into seeds', '🌻', 'sex', 'Seeds from pollination: sexual']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue, why: 'Two parents: offspring differ' })).concat([
    ['A seed potato piece is planted', '🥔', 'asex', 'A “seed” potato is a piece of tuber: asexual'], ['An apple branch is grafted onto another tree', '🍏', 'asex', 'A piece of one plant grows on: asexual'],
    ['A spider plant grows baby plantlets', '🪴', 'asex', 'Plantlets are clones: asexual'], ['A raspberry cane tip roots in the soil', '🍇', 'asex', 'A stem tip roots: asexual'],
    ['A geranium cutting roots in water', '🌺', 'asex', 'A cutting is a clone: asexual']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue, why: 'One parent: identical offspring' })));
  const reproAt = lv => (lv = lv2(lv)) === 1 ? only(REPRO, ['A bee carries pollen to another flower', 'Apple seeds grow into new trees', 'Canola seeds form after pollination', 'Strawberry runners root nearby', 'A potato tuber sprouts', 'A willow cutting grows roots']) : lv === 3 ? REPRO3 : REPRO;

  /* 7-2-05 selective breeding or genetic modification */
  const BIOTECH = [
    ['Farmers save seeds from their best wheat each year', '🌾'], ['Wild mustard bred into broccoli', '🥦'],
    ['Breeders cross two barleys and keep the best', '🌾'], ['Farmers kept seeds of the best corn for centuries', '🌽'],
    ['Only the biggest saskatoons are planted again', '🫐']
  ].map(([t, i]) => ({ t, i, a: 'breed', why: 'Choosing parents, many generations' })).concat([
    ['Scientists add a gene so canola resists a weed killer', '🧬'], ['A lab adds a drought gene to wheat', '🧪'],
    ['A bacteria gene makes corn resist insects', '🌽'], ["A gene is switched off so apples don't brown", '🍎']
  ].map(([t, i]) => ({ t, i, a: 'gmo', why: 'A gene changed directly' })));
  const BIOTECH_CUE = { breed: 'Choosing parents: selective breeding', gmo: 'Genes changed directly: GMO' };
  // L3: scientists and labs can do selective breeding too; the question is whether a gene was changed directly
  const BIOTECH3 = [
    ['Scientists hand-pollinate peas and keep the best plants', '🫛', 'breed', 'Crossing and choosing, even by scientists: breeding'],
    ['A lab grows thousands of wheat lines and crosses the best', '🌾', 'breed', 'Crossing the best, no gene changed: breeding'],
    ['Canola was bred from rapeseed by crossing and choosing', '🌼', 'breed', 'Crossing and choosing over generations: breeding'],
    ['Ranchers choose the calmest cows to raise calves', '🐄', 'breed', 'Choosing parents: selective breeding']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue, why: 'Choosing parents, many generations' })).concat([
    ['A gene from a soil bacterium is added to cotton', '🧬', 'gmo', 'A gene added directly: GMO'], ['Gene editing stops mushrooms going brown', '🍄', 'gmo', 'A gene changed directly: GMO'],
    ['Golden rice is given genes to make vitamin A', '🍚', 'gmo', 'Genes added directly: GMO'], ['One gene is switched off in a potato in one step', '🥔', 'gmo', 'One gene changed directly: GMO']
  ].map(([t, i, a, cue]) => ({ t, i, a, cue, why: 'A gene changed directly' })));
  const biotechAt = lv => (lv = lv2(lv)) === 1 ? only(BIOTECH, ['Farmers save seeds from their best wheat each year', 'Wild mustard bred into broccoli', 'Scientists add a gene so canola resists a weed killer', 'A lab adds a drought gene to wheat']) : lv === 3 ? BIOTECH3 : BIOTECH;

  return { JOBS3, CARGO3, CLUES, REPRO3, BIOTECH3, reproAt, biotechAt, CELL, CELL_NAME, CELL_JOB, genCell, checkCell, genKind, checkKind, PARTS, JOBS, genJob, checkJob, CARGO, genTube, checkTube,
    PHOTO, PHOTO_NAME, genPhoto, checkPhoto, FLOWER, FLOWER_NAME, FLOWER_JOB, CLASH, genFlower, checkFlower, REPRO, REPRO_CUE, BIOTECH, BIOTECH_CUE };
})();
/* ===================== MODEL END ===================== */

