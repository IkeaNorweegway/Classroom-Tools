/* ===================== MODEL START (no DOM) ===================== */
/* Science 7 word problems v3: scenarios like the workbook and unit-test application questions.
   A scenario: { p: passage, parts: [part, …], pic }. The passage is a list of sentences S(text, tag) and tables
   TB(head, [[cells, tag], …]). A tag says which parts need the chunk as a key fact:
     'ab'  a key fact for parts a and b      'B'  fine to tap for part b, not needed (evidence that rules a choice out)
     '*'   setup: fine to tap, never needed  ''   a detail to skip in every part (believable, but it changes no answer)
   A key fact for one part is fine to tap in the others. A part:
     { lvl: 'ap' (apply) | 'an' (analyze), code (LO), sec (notes section), ask, idea (key in IDEAS), a,
       errs: [[choice, cue (≤ 6 words), step it breaks]], steps: [[label, text]],
       assume: [right, [wrong, cue], [wrong, cue]], explain (last part): [best, [no reasoning, cue], [misconception, cue]],
       pic (else the scenario's) }
   Numbers change from play to play inside ranges where every answer still holds (all data is made up). */
const MODEL = (() => {
  const { rnd, pick, shuffle } = Q;
  const NAMES = ['Ava', 'Liam', 'Noah', 'Maya', 'Ethan', 'Zoe', 'Owen', 'Priya', 'Jayden', 'Hana', 'Lucas', 'Amara', 'Kai', 'Sofia', 'Mateo', 'Leah'];
  const S = (t, k) => ({ t, k: k || '' });
  const TB = (head, rows) => ({ head, rows: rows.map(([cells, k]) => ({ cells: cells.map(String), k: k || '' })) });
  const nf = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const cd = (c, r, i, t, o) => Object.assign({ c, r, i, t }, o || {});

  /* ============ 7-1 · Interactions and Ecosystems ============ */
  function ecoBeaver() {
    const d0 = rnd(3, 6) * 10, d1 = rnd(12, 18) * 10, n0 = rnd(1, 3), n1 = rnd(9, 15), w0 = rnd(70, 95), w1 = rnd(20, 40), cows = pick([35, 40, 45]);
    return {
      p: [S('A creek winds through a cattle pasture near Cold Lake.', '*'),
        S('Last fall, a family of beavers built a dam across it.', 'a'),
        S('Behind the dam, the water rose from ' + d0 + ' cm deep to ' + d1 + ' cm, and a pond formed.', 'a'),
        S('Beavers are most active at night.'),
        S('They eat the bark and twigs of willows, and they cut willow stems to build their dams.', 'b'),
        S('An adult beaver can weigh about 20 kg.'),
        TB(['Along the creek', 'Before the dam', 'One year later'], [[['Duck pairs nesting', n0, n1], 'a'], [['Willow shrubs', w0, w1], 'b'], [['Cattle in the pasture', cows, cows], 'AB']])],
      parts: [
        { lvl: 'ap', code: '7-1-01', sec: 1, idea: 'bio', ask: 'Why did more ducks nest after the dam was built?', a: 'The deeper pond gave them habitat',
          errs: [['Beavers bring the ducks food', 'Beavers feed only themselves', 1], ['Fewer cattle came near', 'The cattle count didn’t change', 0]],
          steps: [['abiotic change', 'the dam raised the water from ' + d0 + ' to ' + d1 + ' cm'], ['living things', 'ducks gained open water to nest and feed: ' + n0 + ' → ' + n1]],
          pic: { k: 'scene', cards: [cd(0, 0, '🦫', 'beaver dam'), cd(1, 0, '💧', 'deeper pond', { s: 0 }), cd(2, 0, '🦆', '?', { q: true, d: 'more ducks' })], arrows: [{ a: 0, b: 1, t: 'water rises', k: 'L', s: 0 }, { a: 1, b: 2, t: 'habitat', k: 'N', s: 1 }] } },
        { lvl: 'an', code: '7-1-02', sec: 2, idea: 'role', ask: 'Why did the willow shrubs drop from ' + w0 + ' to ' + w1 + '?', a: 'Beavers cut and ate them',
          errs: [['Cattle grazed them', 'The cattle count stayed the same', 1], ['The ducks ate them', 'Ducks don’t eat willow stems', 0]],
          assume: ['Nothing else changed in the pasture', ['Beavers also eat ducks', 'Beavers eat plants only'], ['The willows grow back in a year', 'Stick to the data given']],
          steps: [['beaver role', 'beavers are consumers of willow bark and twigs'], ['rule out', 'the cattle stayed at ' + cows + ', so grazing didn’t change'], ['conclusion', 'the beavers cut the willows: ' + w0 + ' → ' + w1]],
          explain: ['Beavers caused it: they eat willow bark and cut stems for the dam, and the cattle stayed at ' + cows + ', so grazing did not change.',
            ['Beavers caused it, because beavers live in the pond now.', 'Say how beavers use willows'],
            ['Beavers caused it: beavers are producers, so they need the willows to make their own food, and the cattle count stayed the same.', 'Beavers are consumers, not producers']],
          pic: { k: 'scene', cards: [cd(0, 0, '🦫', 'beavers'), cd(1, 0, '🌿', '?', { q: true, d: 'willows ' + w0 + ' → ' + w1 }), cd(2, 0, '🐄', 'cattle: ' + cows + ' → ' + cows, { s: 1 })], arrows: [{ a: 1, b: 0, t: 'eaten, cut', k: 'G', s: 0 }, { a: 2, b: 1, k: 'R', dash: true, x: true, s: 1 }] } }
      ]
    };
  }
  function ecoSlough() {
    const o0 = rnd(85, 95) / 10, o1 = rnd(70, 80) / 10, o2 = rnd(20, 35) / 10, f0 = rnd(110, 150), f1 = f0 - rnd(0, 8), f2 = rnd(5, 20);
    return {
      p: [S('A slough sits beside a canola field near Vermilion.', '*'),
        S('In June, heavy rain washed fertilizer from the field into the water.', 'ac'),
        S('The farmer had seeded the canola in early May.'),
        S('Two weeks later, the slough turned bright green with algae.', 'a'),
        S('In late July the algae died and sank, and bacteria began to break them down.', 'b'),
        S('Sticklebacks are small fish, about 5 cm long.'),
        TB(['Slough survey', 'Oxygen (mg/L)', 'Sticklebacks'], [[['June 1', o0, f0], 'B'], [['July 1', o1, f1], 'B'], [['August 15', o2, f2], 'b']])],
      parts: [
        { lvl: 'ap', code: '7-1-04', sec: 5, idea: 'change', ask: 'Why did the algae grow so fast?', a: 'The fertilizer added nutrients',
          errs: [['The rain cooled the water', 'The rain carried fertilizer in', 0], ['The fish stopped eating algae', 'The fish were still there', 0]],
          steps: [['cause', 'rain washed fertilizer into the slough'], ['effect', 'the extra nutrients fed a burst of algae']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌧️', 'heavy rain'), cd(1, 0, '🧪', 'fertilizer', { s: 0 }), cd(2, 0, '🟢', '?', { q: true, d: 'algae boom' })], arrows: [{ a: 0, b: 1, t: 'washes in', k: 'L', s: 0 }, { a: 1, b: 2, t: 'nutrients', k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-1-02', sec: 2, idea: 'role', ask: 'Why did the oxygen drop to ' + o2 + ' mg/L by August?', a: 'Decomposers used it on dead algae',
          errs: [['Living algae used it all', 'Living algae add oxygen in light', 1], ['The fish breathed it all', 'The fish were there all summer', 1]],
          assume: ['The fish need oxygen from the water', ['Bacteria make oxygen', 'Decomposers use oxygen'], ['The fish died in June', 'The table shows them in July']],
          steps: [['dead algae', 'the algae died and sank in late July'], ['decomposers', 'bacteria used oxygen to break them down'], ['data', 'oxygen fell to ' + o2 + ' mg/L; fish fell to ' + f2]],
          pic: { k: 'chart', cats: ['June 1', 'July 1', 'August 15'], series: [{ t: 'oxygen (mg/L)', k: 'L', v: [o0, o1, o2] }], y: 'oxygen (mg/L)', hl: [2] } },
        { lvl: 'an', code: '7-1-04', sec: 6, idea: 'steward', ask: 'What is the best way to stop this next year?', a: 'Plant a grass strip beside the slough',
          errs: [['Add more fish to the slough', 'That doesn’t stop the cause', 0], ['Scoop out the dead fish', 'That treats the result only', 0]],
          steps: [['the cause', 'fertilizer washing in from the field'], ['the fix', 'a grass strip soaks it up first'], ['the result', 'fewer algae, so less oxygen used up']],
          explain: ['A grass strip soaks up fertilizer before it reaches the water, so fewer algae grow and die, and decomposers use up less oxygen.',
            ['A grass strip is the best fix, because it is good for the environment.', 'Say how it stops the cause'],
            ['A grass strip is best: the grass gives off extra oxygen into the slough, so the fish can still breathe when the algae die.', 'It works by blocking the fertilizer']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌾', 'canola field'), cd(1, 0, '🌱', '?', { q: true, d: 'grass strip' }), cd(2, 0, '💧', 'slough', { s: 2 })], arrows: [{ a: 0, b: 1, t: 'fertilizer', k: 'G', s: 0 }, { a: 1, b: 2, t: 'blocked', k: 'R', dash: true, x: true, s: 1 }] } }
      ]
    };
  }
  function ecoLake() {
    const A = pick([10000, 20000, 30000, 50000]), extra = pick([300, 500, 800]);
    return {
      p: [S('Biologists measure the energy in a small lake in the boreal forest.', '*'),
        S('Algae are the producers. Water fleas eat algae, minnows eat water fleas, and northern pike eat minnows.', 'ab'),
        S('Northern pike can grow more than 1 m long.'),
        TB(['Level', 'Energy (kJ per m² per year)'], [[['Algae', nf(A)], 'a'], [['Water fleas', nf(A / 10)], 'a'], [['Minnows', nf(A / 100)], 'aB'], [['Northern pike', '?'], 'a']]),
        S('The lake is about 8 m deep in the middle.'),
        S('An angler wants to add ' + extra + ' more pike so there will be more to catch.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-1-02', sec: 3, idea: 'ten', ask: 'About how much energy reaches the pike?', a: nf(A / 1000) + ' kJ',
          errs: [[nf(A / 100) + ' kJ', 'That is the minnows’ level', 1], [nf(A * 10) + ' kJ', 'Energy shrinks going up', 0]],
          steps: [['pattern', 'each level gets about 10% of the one below'], ['pike', '10% of ' + nf(A / 100) + ' = ' + nf(A / 1000) + ' kJ']],
          pic: { k: 'layers', bands: [{ i: '🐟', t: 'pike', q: true, d: 'pike: ' + nf(A / 1000) + ' kJ', w: .4, k: 'Y' }, { i: '🐠', t: 'minnows: ' + nf(A / 100) + ' kJ', w: .6, k: 'G' }, { i: '🦐', t: 'water fleas: ' + nf(A / 10) + ' kJ', w: .8, k: 'G' }, { i: '🟢', t: 'algae: ' + nf(A) + ' kJ', w: 1, k: 'N' }] } },
        { lvl: 'an', code: '7-1-02', sec: 3, idea: 'ten', ask: 'What will most likely happen to the extra pike?', a: 'Many will starve or leave',
          errs: [['They will all thrive', 'Little energy reaches the top', 1], ['They will eat the algae', 'Pike are carnivores', 0]],
          assume: ['No new food comes into the lake', ['Pike can eat algae', 'Pike eat other animals'], ['More pike means more energy', 'Energy comes from the level below']],
          steps: [['energy at the top', 'only about 1/1000 of the algae’s energy reaches pike'], ['food limit', 'the minnows can feed only a few pike'], ['prediction', 'many of the ' + extra + ' extra pike starve or leave']],
          explain: ['Many will starve, because only about 1/1000 of the algae’s energy reaches the pike level, so there are not enough minnows for ' + extra + ' more pike.',
            ['Many will starve, because the lake is too small.', 'Use the energy numbers'],
            ['Many will starve, because pike are the biggest animals in the lake, and the biggest animals always need the most energy in a chain.', 'Use the energy at each level']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐠', 'minnows: ' + nf(A / 100) + ' kJ'), cd(1, 0, '🐟', '?', { q: true, d: 'too many pike' }), cd(2, 0, '➕', '+' + extra + ' pike', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'only 10% passes', k: 'G', s: 0 }, { a: 2, b: 1, k: 'R', s: 2 }] } }
      ]
    };
  }
  function ecoFire() {
    const f = [rnd(40, 60), rnd(20, 30), rnd(2, 6)], j = [rnd(8, 14), rnd(26, 40), rnd(12, 18)], s = [0, rnd(2, 5), rnd(8, 14)];
    return {
      p: [S('A forest fire burned a stand of jack pine and spruce north of Lac La Biche.', '*'),
        S('Jack pine cones stay sealed with resin until the heat of a fire opens them.', 'a'),
        S('The fire burned for eleven days before rain put it out.'),
        S('Firefighters came from three provinces to help.'),
        S('Biologists then counted young plants in the same plots for 20 years.', '*'),
        TB(['Plants per 100 m²', 'Year 1', 'Year 5', 'Year 20'], [[['Fireweed', f[0], f[1], f[2]], 'b'], [['Jack pine', j[0], j[1], j[2]], 'aB'], [['White spruce', s[0], s[1], s[2]], 'b']])],
      parts: [
        { lvl: 'ap', code: '7-1-04', sec: 5, idea: 'recover', ask: 'Why do jack pines sprout so soon after the fire?', a: 'Fire opened their cones',
          errs: [['Fire makes new jack pine seeds', 'The seeds were in sealed cones', 0], ['People planted them', 'The cones open from fire heat', 0]],
          steps: [['the cones', 'sealed with resin until heated'], ['the fire', 'heat opened the cones and freed the seeds']],
          pic: { k: 'scene', cards: [cd(0, 0, '🔥', 'fire'), cd(1, 0, '🌰', 'sealed cones', { s: 0 }), cd(2, 0, '🌲', '?', { q: true, d: 'jack pine seedlings' })], arrows: [{ a: 0, b: 1, t: 'heat', k: 'R', s: 0 }, { a: 1, b: 2, t: 'seeds fall', k: 'N', s: 1 }] } },
        { lvl: 'an', code: '7-1-04', sec: 5, idea: 'recover', ask: 'What does the table show about the forest’s recovery?', a: 'Different plants take over in stages',
          errs: [['The forest is back in one year', 'Look at the Year 20 column', 1], ['The fire ended the forest for good', 'Plants returned in Year 1', 0]],
          assume: ['No new fire burns the plots', ['People planted the fireweed', 'It spreads on its own'], ['Spruce seeds can’t reach the plots', 'Spruce shows up by Year 5']],
          steps: [['first', 'fireweed spreads in the open sun: ' + f[0] + ' in Year 1'], ['next', 'jack pine peaks at ' + j[1] + ' in Year 5'], ['later', 'spruce grows to ' + s[2] + ' as the trees shade out fireweed']],
          explain: ['The forest recovers in stages: fireweed spreads first in the open sun, then jack pine and spruce grow and shade it out over 20 years.',
            ['The forest recovers because plants grow back after a fire.', 'Use the numbers in the table'],
            ['The forest recovers in stages: the fireweed slowly turns into jack pine as it grows, and the jack pine later turns into spruce.', 'Each grows from its own seeds']],
          pic: { k: 'chart', cats: ['Year 1', 'Year 5', 'Year 20'], series: [{ t: 'fireweed', k: 'P', v: f }, { t: 'jack pine', k: 'N', v: j }, { t: 'white spruce', k: 'T', v: s }], y: 'plants per 100 m²' } }
      ]
    };
  }
  function ecoBeetle() {
    const c = [-rnd(39, 43), -rnd(24, 29), -rnd(27, 31)], neg = v => String(v).replace('-', '−'), t = [rnd(20, 60), rnd(400, 700), 0]; t[2] = t[1] + rnd(300, 600);
    return {
      p: [S('Mountain pine beetles lay their eggs under the bark of lodgepole pines.', '*'),
        S('The young beetles feed under the bark all winter, and the tree can die.', 'a'),
        S('A long cold snap below −35 °C kills most of the young beetles.', 'ab'),
        S('Lodgepole pines can grow 30 m tall.'),
        S('An adult beetle is about the size of a grain of rice.'),
        TB(['Near Hinton', 'Coldest week (°C)', 'Pines attacked'], [[['Winter 1', neg(c[0]), t[0]], 'b'], [['Winter 2', neg(c[1]), t[1]], 'b'], [['Winter 3', neg(c[2]), t[2]], 'b']]),
        S('Forest A is almost all lodgepole pine. Forest B mixes pine with spruce, aspen and fir.', 'c'),
        S('Both forests are about the same size.', '*')],
      parts: [
        { lvl: 'ap', code: '7-1-01', sec: 1, idea: 'bio', ask: 'Which factor keeps the beetles in check?', a: 'Very cold winters (abiotic)',
          errs: [['The pines’ height (biotic)', 'Height doesn’t stop the beetles', 0], ['The bark (abiotic)', 'Bark is where they live', 0]],
          steps: [['the factor', 'a long cold snap below −35 °C'], ['its effect', 'it kills most young beetles under the bark']],
          pic: { k: 'scene', cards: [cd(0, 0, '❄️', 'below −35 °C'), cd(1, 0, '🪲', '?', { q: true, d: 'most beetles die' }), cd(2, 0, '🌲', 'pines saved', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'kills', k: 'L', s: 0 }, { a: 1, b: 2, k: 'R', dash: true, x: true, s: 1 }] } },
        { lvl: 'an', code: '7-1-04', sec: 5, idea: 'change', ask: 'Why did attacks rise after Winter 1?', a: 'Milder winters let beetles survive',
          errs: [['The beetles got used to the cold', 'Too fast for beetles to adapt', 1], ['Cold weather helps the beetles', 'Look at Winter 1’s numbers', 0]],
          assume: ['Nothing changed but the cold', ['Beetles grew tougher on purpose', 'Beetles can’t adapt in one year'], ['Cold winters help pine beetles', 'Cold kills the young beetles']],
          steps: [['Winter 1', neg(c[0]) + ' °C: only ' + t[0] + ' pines attacked'], ['Winters 2–3', 'never below ' + neg(Math.min(c[1], c[2])) + ' °C, so most young beetles lived'], ['result', 'attacks rose to ' + nf(t[2])]],
          pic: { k: 'chart', cats: ['Winter 1 (' + neg(c[0]) + ' °C)', 'Winter 2 (' + neg(c[1]) + ' °C)', 'Winter 3 (' + neg(c[2]) + ' °C)'], series: [{ t: 'pines attacked', k: 'R', v: t }], y: 'pines attacked', hl: [1, 2] } },
        { lvl: 'an', code: '7-1-03', sec: 4, idea: 'div', ask: 'Which forest will lose a smaller share of its trees?', a: 'Forest B, the mixed forest',
          errs: [['Forest A, all pine', 'The beetles attack only pines', 1], ['Both lose the same share', 'Count the kinds of trees', 0]],
          assume: ['The beetles attack only pines', ['Beetles attack every kind of tree', 'They need lodgepole pine'], ['Forest B is colder', 'The story doesn’t say so']],
          steps: [['the pest', 'beetles kill only pines'], ['Forest B', 'most of its trees are spruce, aspen and fir'], ['result', 'Forest B keeps most of its trees']],
          explain: ['Forest B loses a smaller share, because the beetles attack only pines, and most of its trees are spruce, aspen and fir.',
            ['Forest B, because it has more biodiversity.', 'Say why biodiversity helps here'],
            ['Forest B loses a smaller share, because a mixed forest is always colder in winter, so more of the young beetles die there.', 'Nothing says Forest B is colder']],
          pic: { k: 'scene', cards: [cd(.5, 0, '🪲', 'pine beetle'), cd(0, 1, '🌲', 'Forest A', { tag: 'all pine', tagk: 'R' }), cd(1, 1, '🌳', '?', { q: true, d: 'Forest B', tag: 'mixed' })], arrows: [{ a: 0, b: 1, k: 'R', dash: true }, { a: 0, b: 2, k: 'R', dash: true }] } }
      ]
    };
  }
  function ecoOwl() {
    const y = rnd(3, 5), b1 = rnd(6, 14), o1 = rnd(0, 1), b2 = rnd(120, 190), o2 = rnd(4, 8);
    return {
      p: [S('Burrowing owls nest in the grasslands of southern Alberta.', '*'),
        S('They do not dig their own homes. They nest in old burrows dug by ground squirrels.', 'ab'),
        S('A burrowing owl stands about 25 cm tall on long legs.'),
        S('The owls eat grasshoppers, beetles and mice.', 'A'),
        S('Each fall they fly south to Texas and Mexico for the winter.'),
        S('On one ranch, the owner poisoned the ground squirrels. Over ' + y + ' years, their empty burrows caved in.', 'a'),
        TB(['After ' + y + ' years', 'Squirrel burrows', 'Owl pairs'], [[['Ranch with poison', b1, o1], 'ab'], [['Ranch next door', b2, o2], 'aB']])],
      parts: [
        { lvl: 'ap', code: '7-1-02', sec: 2, idea: 'web', ask: 'Why did the owl pairs drop on the poisoned ranch?', a: 'They lost the burrows they nest in',
          errs: [['Owls mainly eat ground squirrels', 'They eat insects and mice', 0], ['The winters got colder', 'The owls leave for winter', 0]],
          steps: [['the link', 'owls nest in burrows that squirrels dig'], ['the effect', 'no squirrels, burrows cave in: ' + b1 + ' left, ' + o1 + ' owl pair' + (o1 === 1 ? '' : 's')]],
          pic: { k: 'scene', cards: [cd(0, 0, '🐿️', 'ground squirrels', { x: true }), cd(1, 0, '🕳️', 'burrows: ' + b1, { s: 0 }), cd(2, 0, '🦉', '?', { q: true, d: 'owls ↓' })], arrows: [{ a: 0, b: 1, t: 'dig', k: 'G', s: 0 }, { a: 1, b: 2, t: 'nest in', k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-1-04', sec: 6, idea: 'steward', ask: 'Which plan best helps owls return to that ranch?', a: 'Stop the poison so squirrels return',
          errs: [['Leave out mice to feed the owls', 'Food isn’t what is missing', 1], ['Release more grasshoppers', 'Nesting sites are missing', 1]],
          assume: ['Owls need burrows to nest', ['Owls can dig burrows', 'They don’t dig their own'], ['Owls stay all winter', 'They fly south each fall']],
          steps: [['the cause', 'poison removed the squirrels that dig burrows'], ['the fix', 'stop the poison; squirrels dig again'], ['the result', 'new burrows give owls places to nest']],
          explain: ['Stopping the poison lets ground squirrels come back and dig burrows, so the owls get nesting places again. That fixes the cause.',
            ['Stop the poison, because poison is bad for animals.', 'Link squirrels to burrows'],
            ['Stopping the poison is best: the poison soaked into the grass, and the owls were getting sick from eating that grass.', 'Owls eat insects and mice']],
          pic: { k: 'scene', cards: [cd(0, 0, '☠️', 'poison stops'), cd(1, 0, '🐿️', 'squirrels return', { s: 0 }), cd(2, 0, '🕳️', 'new burrows', { s: 1 }), cd(3, 0, '🦉', '?', { q: true, d: 'owls nest again' })], arrows: [{ a: 0, b: 1, k: 'G', s: 0 }, { a: 1, b: 2, t: 'dig', k: 'G', s: 1 }, { a: 2, b: 3, t: 'nest in', k: 'N', s: 2 }] } }
      ]
    };
  }
  function ecoElk() {
    const e1 = rnd(8, 14), e2 = rnd(1, 3), a1 = rnd(2, 6), a2 = rnd(30, 50);
    return {
      p: [S('In Banff National Park, wolves hunt elk.', '*'),
        S('Wolves avoid the busy town, so many elk stay close to town, where they are safe.', 'aB'),
        S('Banff became Canada’s first national park in 1885.'),
        S('Elk eat young aspen trees and willow shoots.', 'ab'),
        S('An adult elk can weigh more than 300 kg.'),
        TB(['Area', 'Elk per km²', 'Young aspen per plot'], [[['Near town', e1, a1], 'ab'], [['Far from town', e2, a2], 'aB']]),
        S('Beavers need aspen and willow to eat and to build their dams.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-1-02', sec: 2, idea: 'web', ask: 'Why are there so few young aspen near town?', a: 'Many elk eat them there',
          errs: [['Wolves eat the aspen', 'Wolves are carnivores', 0], ['Aspen don’t grow near towns', 'They grow far from town', 0]],
          steps: [['the elk', e1 + ' elk per km² near town, ' + e2 + ' far away'], ['the aspen', 'more elk eating them: ' + a1 + ' young aspen vs ' + a2]],
          pic: { k: 'chart', cats: ['Near town', 'Far from town'], series: [{ t: 'elk per km²', k: 'G', v: [e1, e2] }, { t: 'young aspen', k: 'N', v: [a1, a2] }], y: 'count', hl: [0] } },
        { lvl: 'an', code: '7-1-04', sec: 5, idea: 'change', ask: 'What will most likely happen to beavers near town?', a: 'Fewer beavers: less food and wood',
          errs: [['More beavers', 'Aspen and willow are their food', 1], ['No change: beavers don’t eat elk', 'Changes spread through the web', 0]],
          assume: ['Beavers near town rely on that aspen', ['Elk hunt beavers', 'Elk eat plants'], ['Beavers swim to far-off areas', 'Stick to what the story says']],
          steps: [['wolves', 'wolves stay away, so elk gather near town'], ['elk', 'the elk eat most young aspen and willow'], ['beavers', 'less food and wood, so fewer beavers']],
          explain: ['Fewer wolves near town means more elk there; the elk eat most young aspen and willow, so beavers have less food and wood and decrease.',
            ['Beavers decrease because of the elk.', 'Show each link in the chain'],
            ['Fewer beavers: the elk drink the same water as the beavers, so the beavers lose their ponds and have to leave town.', 'The link is food and wood']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐺', 'wolves stay away'), cd(1, 0, '🦌', 'more elk', { s: 0 }), cd(2, 0, '🌳', 'fewer aspen', { s: 1 }), cd(3, 0, '🦫', '?', { q: true, d: 'fewer beavers' })], arrows: [{ a: 0, b: 1, k: 'G', s: 0 }, { a: 1, b: 2, t: 'eat', k: 'G', s: 1 }, { a: 2, b: 3, t: 'food', k: 'G', s: 2 }] } }
      ]
    };
  }
  function ecoMussel() {
    const m = rnd(15, 40) * 100, c0 = rnd(12, 18) / 10, c1 = rnd(32, 45) / 10, w0 = rnd(35, 50), w1 = rnd(8, 15);
    return {
      p: [S('Zebra mussels are a small invasive species from Europe. They are not yet in Alberta.', '*'),
        S('One mussel filters about 1 L of water a day and eats the algae in it.', 'a'),
        S('Their shells have dark zigzag stripes.'),
        S('In a lake in Manitoba, the mussels spread over the lake bottom in a few years.', 'a'),
        TB(['Lake survey', 'Mussels per m²', 'Water clarity (m)', 'Water fleas per L'], [[['Before', 0, c0, w0], 'aB'], [['3 years later', nf(m), c1, w1], 'ab']]),
        S('Water fleas eat algae, and young fish eat water fleas.', 'b'),
        S('Many people fish for walleye on the lake in summer.'),
        S('Mussels can ride from lake to lake stuck to boats or in the water inside them.', 'c')],
      parts: [
        { lvl: 'ap', code: '7-1-04', sec: 5, idea: 'change', ask: 'Why did the water get clearer?', a: 'The mussels filtered out the algae',
          errs: [['Water fleas ate more algae', 'The water fleas went down', 0], ['Fewer people fished there', 'Fishing wasn’t measured', 0]],
          steps: [['the mussels', nf(m) + ' per m², each filtering about 1 L a day'], ['clarity', 'less algae, so clarity rose: ' + c0 + ' → ' + c1 + ' m']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐚', 'zebra mussels'), cd(1, 0, '🟢', 'algae ↓', { s: 0 }), cd(2, 0, '💧', '?', { q: true, d: 'clearer water' })], arrows: [{ a: 1, b: 0, t: 'filtered, eaten', k: 'G', s: 0 }, { a: 1, b: 2, k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-1-02', sec: 2, idea: 'web', ask: 'What will most likely happen to the young fish?', a: 'Fewer: less food for them',
          errs: [['More: clearer water helps them', 'Follow the food, not the view', 1], ['No change: they don’t eat algae', 'Their food eats algae', 1]],
          assume: ['Young fish rely on water fleas', ['Young fish eat mussels', 'Story: they eat water fleas'], ['Algae will come back soon', 'Stick to the data given']],
          steps: [['algae', 'the mussels eat the algae'], ['water fleas', 'less algae: water fleas ' + w0 + ' → ' + w1 + ' per L'], ['young fish', 'less food, so fewer young fish']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐚', 'mussels'), cd(1, 0, '🟢', 'algae ↓'), cd(2, 0, '🦐', 'water fleas ↓', { s: 1 }), cd(3, 0, '🐟', '?', { q: true, d: 'young fish ↓' })], arrows: [{ a: 1, b: 0, t: 'eaten', k: 'G', s: 0 }, { a: 1, b: 2, t: 'food', k: 'G', s: 1 }, { a: 2, b: 3, t: 'food', k: 'G', s: 2 }] } },
        { lvl: 'an', code: '7-1-04', sec: 6, idea: 'steward', ask: 'What is Alberta’s best plan for its lakes?', a: 'Inspect and clean every boat',
          errs: [['Remove mussels once they arrive', 'Very hard once they spread', 1], ['Add water fleas to the lakes', 'That doesn’t stop the mussels', 0]],
          steps: [['the risk', 'mussels ride in on boats from other lakes'], ['the fix', 'clean, drain and dry every boat'], ['why first', 'stopping them is easier than removing them']],
          explain: ['Inspecting and cleaning boats stops mussels before they arrive, because once they spread they eat the algae that the lake’s food web depends on.',
            ['Inspect boats, because invasive species are bad.', 'Say how they arrive and harm'],
            ['Inspect and clean every boat: boats carry the algae that the mussels eat, so cleaning them starves out any mussels in the lake.', 'Boats carry the mussels themselves']],
          pic: { k: 'scene', cards: [cd(0, 0, '🚤', 'boat from Manitoba'), cd(1, 0, '🧽', '?', { q: true, d: 'clean, drain, dry' }), cd(2, 0, '🏞️', 'Alberta lake', { s: 2 })], arrows: [{ a: 0, b: 1, k: 'G', s: 0 }, { a: 1, b: 2, t: 'no mussels', k: 'N', s: 1 }] } }
      ]
    };
  }
  function ecoLitter() {
    const n = pick(NAMES), wk = pick([8, 10, 12]), a = rnd(6, 9), b = rnd(13, 16);
    return {
      p: [S(n + '’s class tests how fast dead leaves break down in an aspen forest.', '*'),
        S('They fill two mesh bags with 20 g of dry aspen leaves each.', 'a'),
        S('Bag A has big holes, so earthworms and insects can crawl in. Bag B has tiny holes, so only bacteria and fungi get in.', 'a'),
        S('Both bags lie side by side on the forest floor.', 'A'),
        S('Aspen leaves turn bright yellow in September.'),
        TB(['Leaves left', 'Start', 'After ' + wk + ' weeks'], [[['Bag A (big holes)', '20 g', a + ' g'], 'a'], [['Bag B (tiny holes)', '20 g', b + ' g'], 'a']]),
        S('The class uses a kitchen scale that reads to the nearest gram.'),
        S(n + ' says, “Without decomposers, the forest would slowly run out of nutrients.”', 'b')],
      parts: [
        { lvl: 'ap', code: '7-1-02', sec: 2, idea: 'role', ask: 'Why did Bag A lose more mass than Bag B?', a: 'More decomposers could get in',
          errs: [['Bag A got more sunlight', 'They lay side by side', 0], ['Bag B’s leaves grew back', 'Dead leaves can’t grow', 0]],
          steps: [['the difference', 'only Bag A let in earthworms and insects'], ['the data', 'Bag A fell to ' + a + ' g, Bag B to ' + b + ' g']],
          pic: { k: 'chart', cats: ['Bag A (big holes)', 'Bag B (tiny holes)'], series: [{ t: 'g left', k: 'G', v: [a, b], f: v => v + ' g' }], y: 'leaves left (g)', hl: [0] } },
        { lvl: 'an', code: '7-1-02', sec: 2, idea: 'role', ask: 'Is ' + n + ' right?', a: 'Yes: decomposers recycle nutrients',
          errs: [['No: plants make nutrients from light', 'Light makes sugar, not minerals', 1], ['No: decomposers only clean up', 'They return nutrients to the soil', 0]],
          assume: ['Plants take nutrients from the soil', ['Dead leaves vanish on their own', 'Something must break them down'], ['Rain brings all the nutrients', 'Nutrients come from dead matter']],
          steps: [['decomposers', 'break dead leaves down into nutrients'], ['soil', 'the nutrients return to the soil'], ['producers', 'aspens take them up to grow']],
          explain: ['Yes, because decomposers break dead leaves into nutrients in the soil, and producers like aspens take up those nutrients to grow.',
            ['Yes, because decomposers are important.', 'Say what decomposers return'],
            ['Yes: decomposers are producers that make food from sunlight, and they pass that food to the aspens through the soil.', 'Decomposers break down dead matter']],
          pic: { k: 'scene', cards: [cd(0, 0, '🍂', 'dead leaves'), cd(1, 0, '🪱', 'decomposers', { s: 0 }), cd(2, 0, '🟤', '?', { q: true, d: 'nutrients in soil' }), cd(1, 1, '🌳', 'aspen', { s: 2 })], arrows: [{ a: 0, b: 1, t: 'broken down', k: 'G', s: 0 }, { a: 1, b: 2, k: 'G', s: 1 }, { a: 2, b: 3, t: 'taken up', k: 'N', s: 2 }, { a: 3, b: 0, t: 'drops', k: 'M', dash: true }] } }
      ]
    };
  }
  function ecoDrought() {
    const k = rnd(25, 40), rain = rnd(140, 170), n1 = rnd(28, 34) / 100, n2 = rnd(40, 46) / 100, d1 = Math.round(n1 * rnd(75, 85)) / 100, d2 = Math.round(n2 * rnd(25, 35)) / 100;
    const kg = v => v.toFixed(2);
    return {
      p: [S('Two fields sit side by side near Hanna.', '*'),
        S('Field 1 is native prairie with about ' + k + ' kinds of grasses and flowers. Field 2 was planted with one kind of grass.', 'ab'),
        S('Both fields are fenced, and neither is grazed.', '*'),
        S('Field 2’s grass is a type often cut for hay.'),
        S('Then came a dry summer: only ' + rain + ' mm of rain fell, about half the usual amount.', 'b'),
        S('Hanna is known for its strong winds.'),
        TB(['Plant growth (kg per m²)', 'Normal year', 'Dry year'], [[['Field 1', kg(n1), kg(d1)], 'AB'], [['Field 2', kg(n2), kg(d2)], 'AB']])],
      parts: [
        { lvl: 'ap', code: '7-1-03', sec: 4, idea: 'div', ask: 'Which field has more biodiversity?', a: 'Field 1',
          errs: [['Field 2: it grows more', 'Biodiversity counts kinds, not mass', 0], ['They are the same', 'Count the kinds of species', 0]],
          steps: [['biodiversity', 'the number of kinds of living things'], ['compare', 'Field 1: about ' + k + ' kinds; Field 2: one kind']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌼', 'Field 1', { tag: k + ' kinds' }), cd(1, 0, '🌾', 'Field 2', { tag: '1 kind', tagk: 'R' })] } },
        { lvl: 'an', code: '7-1-03', sec: 4, idea: 'div', ask: 'Which field held up better in the dry year?', a: 'Field 1: it lost a smaller share',
          errs: [['Field 2: it grew the most', 'Compare the dry-year column', 1], ['Both dropped the same', 'Work out each drop', 1]],
          assume: ['Both fields got the same rain', ['Field 2 was watered', 'The story doesn’t say so'], ['Wind hit only one field', 'They sit side by side']],
          steps: [['Field 1', kg(n1) + ' → ' + kg(d1) + ': a small drop'], ['Field 2', kg(n2) + ' → ' + kg(d2) + ': it lost more than half'], ['why', 'with many kinds, some cope with drought']],
          explain: ['Field 1 held up better: with many kinds of plants, some cope with drought, so its growth fell only a little while Field 2’s one grass fell by more than half.',
            ['Field 1, because native prairie is natural.', 'Use the data and biodiversity'],
            ['Field 1 held up better, because native prairie plants don’t need any water, so a dry summer can’t hurt them at all.', 'Field 1’s growth dropped too']],
          pic: { k: 'chart', cats: ['Field 1 (' + k + ' kinds)', 'Field 2 (1 kind)'], series: [{ t: 'normal year', k: 'N', v: [n1, n2], f: kg }, { t: 'dry year', k: 'G', v: [d1, d2], f: kg }], y: 'kg per m²', hl: [0] } }
      ]
    };
  }
  function ecoCaribou() {
    const m0 = rnd(20, 30), m1 = rnd(70, 110), w0 = rnd(4, 6), w1 = rnd(11, 16), c0 = rnd(90, 120), c1 = rnd(35, 55);
    return {
      p: [S('Woodland caribou live in old forests and peat bogs in northern Alberta.', '*'),
        S('Few moose or deer live there, so few wolves live there either.', 'a'),
        S('A caribou’s wide hooves help it walk on snow.'),
        S('Logging and oil work cut roads and long straight lines through the forest.', 'ab'),
        S('Young shrubs grow on the cleared ground, and moose and deer move in to eat them.', 'ab'),
        TB(['Per 1000 km²', 'Before', '20 years later'], [[['Moose', m0, m1], 'a'], [['Wolves', w0, w1], 'aB'], [['Caribou', c0, c1], 'B']]),
        S('Wolves also travel fast along the straight lines, so they reach caribou more easily.', 'b'),
        S('Caribou eat lichens, which grow slowly on old trees and on the ground.', 'B'),
        S('Caribou calves are born in late spring.')],
      parts: [
        { lvl: 'ap', code: '7-1-02', sec: 2, idea: 'web', ask: 'Why did the wolves increase?', a: 'More moose and deer to eat',
          errs: [['Wolves eat the new shrubs', 'Wolves are carnivores', 0], ['More caribou to eat', 'The caribou went down', 0]],
          steps: [['the change', 'clearings grow shrubs; moose rise ' + m0 + ' → ' + m1], ['wolves', 'more prey, so wolves rise ' + w0 + ' → ' + w1]],
          pic: { k: 'scene', cards: [cd(0, 0, '🛣️', 'roads, lines'), cd(1, 0, '🌿', 'shrubs'), cd(2, 0, '🫎', 'moose ' + m0 + ' → ' + m1, { s: 0 }), cd(3, 0, '🐺', '?', { q: true, d: 'wolves ' + w0 + ' → ' + w1 })], arrows: [{ a: 0, b: 1, k: 'G' }, { a: 1, b: 2, t: 'food', k: 'G', s: 0 }, { a: 2, b: 3, t: 'prey', k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-1-04', sec: 6, idea: 'steward', ask: 'Which plan best protects the caribou?', a: 'Replant the old lines and clearings',
          errs: [['Leave out lichen for the caribou', 'Hunger isn’t the main cause', 0], ['Cut more lines for patrols', 'The lines help wolves', 1]],
          assume: ['Wolves are the main threat', ['Caribou are running out of lichen', 'The story doesn’t say so'], ['Wolves eat shrubs', 'Wolves are carnivores']],
          steps: [['the cause', 'lines and clearings bring moose, then wolves'], ['the fix', 'replanting removes shrubs and wolf paths'], ['the result', 'fewer wolves reach the caribou']],
          explain: ['Replanting the lines removes the shrubs that draw in moose and deer and the paths wolves travel on, which fixes the cause of more wolves near caribou.',
            ['Replant the lines, because caribou like trees.', 'Link the lines to the wolves'],
            ['Replant the lines: the young trees will grow lichen for the caribou to eat right away, which ends their hunger.', 'Wolves, not hunger, are the cause']],
          pic: { k: 'chart', cats: ['Moose', 'Wolves', 'Caribou'], series: [{ t: 'before', k: 'M', v: [m0, w0, c0] }, { t: '20 years later', k: 'G', v: [m1, w1, c1] }], y: 'per 1000 km²', hl: [2] } }
      ]
    };
  }
  function ecoQuadrat() {
    const n = pick(NAMES), lA = rnd(10, 20), kA = rnd(1, 3), kB = rnd(8, 12), m = rnd(22, 28), mB = m + pick([-1, 1, 2]), e = rnd(20, 40), eB = e + rnd(-4, 4);
    return {
      p: [S(n + '’s class surveys two spots in a schoolyard in Edmonton.', '*'),
        S('Spot A is under a row of tall spruce trees. Spot B is an open lawn.', 'a'),
        S('The spruce trees were planted when the school opened in 1974.'),
        S('The class counts everything inside a 1 m square frame called a quadrat.', '*'),
        TB(['Survey', 'Light (% of full sun)', 'Soil moisture (%)', 'Kinds of plants'], [[['Spot A (spruce)', lA, m, kA], 'a'], [['Spot B (lawn)', 100, mB, kB], 'a']]),
        S('They also find about ' + e + ' earthworms per square metre in each spot.', 'A'),
        S('The spruce trees are about 15 m tall.'),
        S(n + ' thinks light is the cause and wants to test it.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-1-01', sec: 1, idea: 'bio', ask: 'Which abiotic factor best explains fewer plants at Spot A?', a: 'Less sunlight',
          errs: [['Soil moisture', 'Moisture is about the same', 0], ['The earthworms', 'Earthworms are biotic and equal', 0]],
          steps: [['compare', 'light: ' + lA + '% vs 100%; moisture about the same'], ['the cause', 'less light, so fewer kinds of plants: ' + kA + ' vs ' + kB]],
          pic: { k: 'chart', cats: ['Spot A (spruce)', 'Spot B (lawn)'], series: [{ t: 'light (%)', k: 'Y', v: [lA, 100] }, { t: 'soil moisture (%)', k: 'L', v: [m, mB] }, { t: 'kinds of plants', k: 'N', v: [kA, kB] }], y: 'survey' } },
        { lvl: 'an', code: '7-1-01', sec: 1, idea: 'bio', ask: 'Which test of light is fair?', a: 'Shade part of the lawn only',
          errs: [['Count plants in winter too', 'That changes the season too', 1], ['Cut down the spruce trees', 'That changes more than light', 1]],
          assume: ['Only light changes in a fair test', ['Every factor should change', 'Change one factor only'], ['One quadrat is enough proof', 'Fair tests compare']],
          steps: [['one factor', 'change only the light'], ['keep the same', 'same lawn, soil and water for both parts'], ['compare', 'count kinds of plants in shaded vs open']],
          explain: ['Shade one part of the lawn and leave another part open, so light is the only factor that changes; if the shaded part grows fewer kinds, light is the cause.',
            ['Shade part of the lawn and see what happens.', 'Say what stays the same'],
            ['Shade part of the lawn and water that part more too, so two factors change and the difference in plants is bigger.', 'Change only one factor']],
          pic: { k: 'scene', cards: [cd(0, 0, '⛱️', 'shaded lawn'), cd(1, 0, '☀️', 'open lawn'), cd(.5, 1, '🌱', '?', { q: true, d: 'compare the plants' })], arrows: [{ a: 0, b: 2, k: 'G', s: 2 }, { a: 1, b: 2, k: 'G', s: 2 }] } }
      ]
    };
  }

  /* ============ 7-2 · Plants for Food and Fibre ============ */
  function plCells() {
    const n = pick(NAMES);
    return {
      p: [S(n + '’s class looks at cells under a microscope at a school in Red Deer.', '*'),
        S('Slide 1 is a thin leaf from Elodea, a pond plant that grows in sunlight.', 'a'),
        S('Slide 2 is skin peeled from inside an onion bulb, which grows underground.', 'a'),
        S('The class stains Slide 2 with iodine so the nucleus shows up.'),
        S('The microscope magnifies ' + pick([100, 400]) + ' times.'),
        TB(['Seen in the cells', 'Slide 1 (Elodea)', 'Slide 2 (onion)'], [[['Boxy outer edge (wall)', 'yes', 'yes'], 'B'], [['Large clear sac (vacuole)', 'yes', 'yes'], 'B'], [['Green ovals', 'many', 'none'], 'a']]),
        S('Then the teacher shows Slide 3, from a carrot root: boxy cells with a wall and a large vacuole, but no green ovals.', 'b'),
        S('Carrots are orange because of a pigment called carotene.')],
      parts: [
        { lvl: 'ap', code: '7-2-01', sec: 1, idea: 'cell', ask: 'Why do only the Elodea cells have green ovals?', a: 'Its chloroplasts catch light for food',
          errs: [['Onion cells are animal cells', 'Onion cells have walls too', 0], ['The iodine bleached the green', 'The bulb grows in the dark', 1]],
          steps: [['the green ovals', 'chloroplasts, where photosynthesis happens'], ['the onion', 'a bulb underground gets no light, so it has none']],
          pic: { k: 'cell', part: 'chloroplast', d: 'chloroplasts' } },
        { lvl: 'an', code: '7-2-01', sec: 1, idea: 'cell', ask: 'Is Slide 3 a plant cell?', a: 'Yes: it has a wall and a big vacuole',
          errs: [['No: plant cells must be green', 'Roots grow in the dark', 1], ['No: it is an animal cell', 'Animal cells have no wall', 0]],
          assume: ['A root gets no light underground', ['Every plant part is green', 'Only parts in light are green'], ['Carrots are not made of cells', 'All living things are cells']],
          steps: [['the clues', 'a cell wall and a large vacuole'], ['no chloroplasts', 'a root grows in the dark'], ['conclusion', 'a plant cell, from a part that gets no light']],
          explain: ['Yes: it has a cell wall and a large vacuole, which animal cells lack. It has no chloroplasts because a root grows in the dark.',
            ['Yes, because carrots are plants.', 'Use what the cells show'],
            ['No: every plant cell has chloroplasts to make its own food, so a cell with no green ovals must come from an animal.', 'Roots in the dark lack them']],
          pic: { k: 'cell', part: 'wall', chl: false, d: 'wall + vacuole: plant' } }
      ]
    };
  }
  function plCelery() {
    const n = pick(NAMES), h1 = rnd(2, 5);
    return {
      p: [S(n + ' puts a stalk of celery in a cup of water with blue food colouring.', 'a'),
        S('The celery came from a farmers’ market in Lethbridge.'),
        TB(['Time', 'How far the blue reached'], [[['After 1 hour', h1 + ' cm up the stalk'], 'a'], [['After 1 day', 'the tips of the leaves'], 'a']]),
        S('When ' + n + ' cuts across the stalk, the blue shows only in small dots near the outside, in tubes that run up the stalk.', 'ab'),
        S('Celery is about 95% water, so it is very crunchy.'),
        S('The leaves make sugar in sunlight. The roots, deep in the dark soil, need sugar to grow too.', 'b'),
        S('The teacher says sugar travels in a different set of tubes.', 'b'),
        S('Celery is often eaten with peanut butter.')],
      parts: [
        { lvl: 'ap', code: '7-2-02', sec: 2, idea: 'vessel', ask: 'What do the blue dots show?', a: 'Xylem tubes carry water up',
          errs: [['Phloem carries water down', 'The dye moved up', 0], ['Water soaks through every cell', 'The dye stayed in tubes', 1]],
          steps: [['the dye', 'blue rose from the cup to the leaf tips'], ['the tubes', 'only in small tubes: xylem carries water up']],
          pic: { k: 'scene', cards: [cd(0, 0, '🥤', 'blue water'), cd(1, 0, '🌿', 'stalk tubes', { s: 0 }), cd(2, 0, '🍃', '?', { q: true, d: 'xylem: up to leaves' })], arrows: [{ a: 0, b: 1, t: 'up', k: 'L', s: 0 }, { a: 1, b: 2, t: 'up', k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-2-02', sec: 2, idea: 'vessel', ask: 'Which way does sugar move, and in what?', a: 'Down from the leaves, in phloem',
          errs: [['Up from the roots, in xylem', 'Roots in the dark make none', 0], ['Down in the same blue tubes', 'Those tubes carry water up', 1]],
          assume: ['Roots can’t make their own sugar', ['Roots take sugar from the soil', 'Soil gives water and minerals'], ['Sugar moves with the dye', 'The dye only went up']],
          steps: [['where it’s made', 'leaves make sugar in the light'], ['where it’s needed', 'roots in the dark soil'], ['the tubes', 'phloem carries sugar down to them']],
          explain: ['Down in the phloem: the leaves make sugar in the light, the roots in dark soil can’t, and the xylem tubes carry water up, not sugar down.',
            ['Down in the phloem, because that is what phloem does.', 'Say where the sugar is made'],
            ['Up in the xylem: the roots take sugar out of the soil, and the same tubes that carried the blue dye carry it up to the leaves.', 'Leaves make sugar; soil doesn’t']],
          pic: { k: 'scene', cards: [cd(0, 0, '☀️', 'leaves make sugar'), cd(1, 0, '🌿', '?', { q: true, d: 'phloem: down' }), cd(2, 0, '🟫', 'roots in soil', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'sugar', k: 'G', s: 0 }, { a: 1, b: 2, t: 'down', k: 'G', s: 2 }] } }
      ]
    };
  }
  function plMass() {
    const n = pick(NAMES), t1 = rnd(8, 14), gain = (t1 * 10 - 2) / 10, loss = rnd(1, 2) / 10, s1 = (500 - loss * 10) / 10;
    return {
      p: [S(n + ' plants a 0.2 kg poplar cutting in a tub of 50.0 kg of dry soil.', 'a'),
        S('For five years she adds only water. She covers the soil so nothing falls in.', 'a'),
        S('The tub sits in her backyard in Grande Prairie.'),
        TB(['Mass (kg)', 'Start', 'After 5 years'], [[['Poplar tree', '0.2', t1], 'ab'], [['Dry soil', '50.0', s1.toFixed(1)], 'ab']]),
        S('Poplars drop their leaves every fall, and she rakes them up.'),
        S('Each spring, the first leaves open in early May.'),
        S('Her brother says, “The tree must have eaten the soil.”', 'b')],
      parts: [
        { lvl: 'ap', code: '7-2-03', sec: 3, idea: 'mass', ask: 'Where did most of the tree’s new mass come from?', a: 'CO₂ from the air, plus water',
          errs: [['The soil it took in', 'The soil lost only ' + loss + ' kg', 0], ['Sunlight turned into wood', 'Light gives energy, not mass', 1]],
          steps: [['the soil', 'soil fell only 50.0 → ' + s1.toFixed(1) + ' kg'], ['the tree', 'CO₂ and water built ' + gain + ' kg of new tree']],
          pic: { k: 'scene', cards: [cd(0, 0, '💨', 'CO₂ from air'), cd(0, 1, '💧', 'water'), cd(1, .5, '🌳', '?', { q: true, d: '+' + gain + ' kg' }), cd(2, .5, '🟫', 'soil −' + loss + ' kg', { s: 0 })], arrows: [{ a: 0, b: 2, k: 'N', s: 1 }, { a: 1, b: 2, k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-2-03', sec: 3, idea: 'photo', ask: 'Is her brother right?', a: 'No: the soil barely changed',
          errs: [['Yes: plants eat soil for food', 'Plants make their own food', 1], ['Yes: roots take in food', 'Roots take in water, minerals', 1]],
          assume: ['No soil washed out of the tub', ['The tree ate its fallen leaves', 'She raked them up'], ['Soil turns into wood', 'The soil mass barely changed']],
          steps: [['the claim', 'the tree ate the soil'], ['the evidence', 'tree +' + gain + ' kg, soil −' + loss + ' kg'], ['conclusion', 'the mass came from air and water']],
          explain: ['No: the tree gained ' + gain + ' kg but the soil lost only ' + loss + ' kg, so the mass came from CO₂ and water, built into glucose by photosynthesis.',
            ['No, because plants make their own food.', 'Use the mass numbers'],
            ['No: the tree got its mass from the sunlight it soaked up, because light is the plant’s food and the soil barely changed.', 'Light gives energy, not mass']],
          pic: { k: 'chart', cats: ['Tree gained', 'Soil lost'], series: [{ t: 'kg', k: 'N', v: [gain, loss], f: v => v + ' kg' }], y: 'mass (kg)', hl: [1] } }
      ]
    };
  }
  function plGreenhouse() {
    const tA = rnd(300, 360), tB = tA + rnd(70, 110);
    return {
      p: [S('Greenhouses near Redcliff grow tomatoes all year.', '*'),
        S('A grower compares two of her greenhouses with the same plants, water, light and heat.', 'a'),
        S('In Greenhouse B, she pipes in extra carbon dioxide from her gas heaters.', 'a'),
        TB(['Over 4 weeks', 'CO₂ in the air (ppm)', 'Tomatoes picked (kg)'], [[['Greenhouse A', 420, tA], 'a'], [['Greenhouse B', 900, tB], 'a']]),
        S('Bumblebees from boxes pollinate the flowers.'),
        S('She turns the extra CO₂ off every night, when the greenhouse is dark.', 'b'),
        S('Workers pick the tomatoes by hand each morning.')],
      parts: [
        { lvl: 'ap', code: '7-2-03', sec: 3, idea: 'photo', ask: 'Why did Greenhouse B grow more tomatoes?', a: 'More CO₂ for photosynthesis',
          errs: [['The heaters made it warmer', 'The heat was the same', 0], ['More water reached B', 'The water was the same', 0]],
          steps: [['fair test', 'same plants, water, light and heat'], ['the difference', 'more CO₂: ' + tA + ' → ' + tB + ' kg']],
          pic: { k: 'chart', cats: ['A (420 ppm)', 'B (900 ppm)'], series: [{ t: 'kg picked', k: 'P', v: [tA, tB] }], y: 'tomatoes (kg)', hl: [1] } },
        { lvl: 'an', code: '7-2-03', sec: 3, idea: 'photo', ask: 'Why does she turn the extra CO₂ off at night?', a: 'No light, so no photosynthesis',
          errs: [['To keep the plants cool', 'The heat was kept the same', 0], ['Plants use more CO₂ at night', 'Photosynthesis needs light', 1]],
          assume: ['There are no grow lights at night', ['Plants make food in the dark', 'Light powers photosynthesis'], ['CO₂ harms tomatoes', 'B grew more tomatoes']],
          steps: [['the inputs', 'light, water and CO₂ make glucose'], ['at night', 'no light, so the extra CO₂ goes unused'], ['so', 'turning it off saves gas']],
          explain: ['At night there is no light, so the plants can’t do photosynthesis or use the extra CO₂; piping it in then would only waste gas.',
            ['She turns it off because it isn’t needed at night.', 'Say why it isn’t needed'],
            ['At night the plants fall asleep and stop needing any energy at all, so the extra CO₂ would just build up in the air.', 'Light is what’s missing']],
          pic: { k: 'scene', cards: [cd(0, 0, '☀️', 'light at night', { x: true }), cd(0, 1, '💨', 'extra CO₂'), cd(1, .5, '🍅', '?', { q: true, d: 'no photosynthesis' })], arrows: [{ a: 0, b: 2, k: 'Y', dash: true, x: true, s: 1 }, { a: 1, b: 2, t: 'unused', k: 'M', dash: true, s: 1 }] } }
      ]
    };
  }
  function plBerries() {
    const fl = rnd(180, 240), bn = rnd(4, 15), bo = rnd(110, 160);
    return {
      p: [S('A saskatoon berry farm near Leduc tests how much its bees matter.', '*'),
        S('In spring, workers tie fine net bags over some branches before the flowers open, so insects can’t reach them.', 'a'),
        S('Other branches are left open, and bees visit their flowers.', 'a'),
        TB(['Per branch', 'Flowers', 'Berries'], [[['Netted', fl, bn], 'a'], [['Open', fl, bo], 'aB']]),
        S('Saskatoon berries are an important food for many First Nations in Alberta.'),
        S('A berry forms only after pollen reaches the stigma of a flower.', 'ab'),
        S('The farm sells jam at a market in Edmonton.'),
        S('This year, a cold, rainy week kept the bees in their hives all through the bloom.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-2-04', sec: 4, idea: 'poll', ask: 'Why did the netted branches make so few berries?', a: 'No bees carried pollen to them',
          errs: [['The nets blocked the flowers', 'Flower counts were the same', 0], ['Bees eat berries on open ones', 'Open branches had more', 1]],
          steps: [['pollination', 'bees carry pollen to the stigma'], ['the nets', 'no bees, so few berries: ' + bn + ' vs ' + bo]],
          pic: { k: 'chart', cats: ['Netted', 'Open'], series: [{ t: 'flowers', k: 'P', v: [fl, fl] }, { t: 'berries', k: 'L', v: [bn, bo] }], y: 'per branch', hl: [0] } },
        { lvl: 'an', code: '7-2-04', sec: 4, idea: 'poll', ask: 'What will the cold week most likely do to the harvest?', a: 'Fewer berries this year',
          errs: [['More berries: bees eat fewer', 'Bees carry pollen to flowers', 1], ['No change: the flowers bloomed', 'Flowers need visits to make fruit', 1]],
          assume: ['Few other insects flew that week', ['Wind carries saskatoon pollen', 'The nets showed insects matter'], ['Rain carries the pollen', 'The story doesn’t say so']],
          steps: [['the week', 'cold rain kept the bees inside'], ['the flowers', 'little pollen reached the stigmas'], ['prediction', 'fewer berries, like the netted branches']],
          explain: ['Fewer berries: the bees stayed in during the bloom, so little pollen reached the stigmas, just like the netted branches that made only ' + bn + ' berries.',
            ['Fewer berries, because the weather was bad.', 'Link the weather to pollen'],
            ['Fewer berries: the cold rain washed away the food the berries need from the flowers, so they had nothing to grow from.', 'Berries need pollination first']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐝', 'cold week: bees stay in', { x: true, s: 0 }), cd(1, 0, '🌸', 'few pollinated', { s: 1 }), cd(2, 0, '🫐', '?', { q: true, d: 'fewer berries' })], arrows: [{ a: 0, b: 1, t: 'pollen', k: 'R', dash: true, x: true, s: 1 }, { a: 1, b: 2, k: 'G', s: 2 }] } }
      ]
    };
  }
  function plPotato() {
    const l1 = rnd(80, 95), l2 = rnd(15, 25);
    return {
      p: [S('A farm near Taber grows potatoes.', '*'),
        S('Each spring, the farmer plants pieces of last year’s potatoes. Each piece sprouts into a new plant.', 'a'),
        S('Potatoes are tubers: swollen underground stems that store starch.', 'A'),
        S('Southern Alberta has hot, dry summers, so the fields are watered by sprinklers.'),
        S('Field 1 grows one variety, so every plant there is a copy of the same parent plant.', 'b'),
        S('Field 2 grows a mix of four varieties.', 'b'),
        S('Potato flowers are white or purple.'),
        S('In July, a disease that attacks only one of these varieties spreads through the area.', 'b'),
        TB(['Plants lost', 'Field 1 (one variety)', 'Field 2 (four varieties)'], [[['Share lost to the disease', l1 + '%', l2 + '%'], 'b']])],
      parts: [
        { lvl: 'ap', code: '7-2-04', sec: 4, idea: 'repro', ask: 'What kind of reproduction does the farmer use?', a: 'Asexual: one parent, exact copies',
          errs: [['Sexual: the pieces are seeds', 'Tuber pieces aren’t seeds', 0], ['Sexual: flowers made the pieces', 'Tubers are stems, not flowers', 0]],
          steps: [['the method', 'pieces of potato sprout into plants'], ['the type', 'one parent, no seeds: asexual']],
          pic: { k: 'scene', cards: [cd(0, 0, '🥔', 'potato piece'), cd(1, 0, '🌱', 'sprout', { s: 0 }), cd(2, 0, '🥔', '?', { q: true, d: 'same as the parent' })], arrows: [{ a: 0, b: 1, k: 'N', s: 0 }, { a: 1, b: 2, t: 'one parent', k: 'N', s: 1 }] } },
        { lvl: 'an', code: '7-2-04', sec: 4, idea: 'repro', ask: 'Why did Field 1 lose a bigger share?', a: 'All its plants share one weakness',
          errs: [['Tuber plants are always weaker', 'Field 2 grew from tubers too', 1], ['Field 2 had more plants', 'Compare the shares lost', 2]],
          assume: ['Both fields were otherwise alike', ['The disease attacks every variety', 'It attacks only one'], ['Field 2 was sprayed', 'The story doesn’t say so']],
          steps: [['Field 1', 'identical copies: every plant can catch it'], ['Field 2', 'only one variety in four can catch it'], ['the data', 'lost ' + l1 + '% vs ' + l2 + '%']],
          explain: ['Field 1’s plants are identical copies, so all of them could catch the disease; in Field 2 only one variety in four could, so it lost only ' + l2 + '%.',
            ['Field 1 lost more because it had only one variety.', 'Say why one variety is risky'],
            ['Field 1 lost more because plants grown from tuber pieces are always weaker than plants from seeds, so they catch any disease.', 'Field 2 grew from tubers too']],
          pic: { k: 'chart', cats: ['Field 1 (one variety)', 'Field 2 (four varieties)'], series: [{ t: '% lost', k: 'R', v: [l1, l2], f: v => v + '%' }], y: 'share lost (%)', hl: [0] } }
      ]
    };
  }
  function plSprout() {
    const n = pick(NAMES), a = rnd(16, 19), b = rnd(16, 19), d = rnd(0, 3);
    return {
      p: [S(n + '’s class tests what wheat seeds need to sprout. All 80 seeds come from one bag.', '*'),
        S('Each dish gets 20 seeds on a paper towel.', '*'),
        TB(['Dish', 'Water', 'Place', 'Sprouted in 5 days'], [[['A', 'wet', 'warm, dark cupboard', a], 'a'], [['B', 'wet', 'warm, sunny window', b], 'a'], [['C', 'dry', 'warm, sunny window', 0], 'b'], [['D', 'wet', 'fridge (4 °C)', d], 'b']]),
        S('The seeds came from a farm near Olds.'),
        S('A seed stores food for the young plant until its first leaves open.', 'a'),
        S('Wheat is one of Alberta’s biggest crops.'),
        S('The class checks the dishes every morning at 9:00.')],
      parts: [
        { lvl: 'ap', code: '7-2-04', sec: 4, idea: 'germ', ask: 'Does a wheat seed need light to sprout?', a: 'No: Dish A sprouted in the dark',
          errs: [['Yes: plants need light for food', 'The seed has stored food', 1], ['Yes: Dish C was in the light', 'Dish C had no water', 0]],
          steps: [['compare A and B', 'only light differs: ' + a + ' vs ' + b], ['the reason', 'stored food feeds it until its leaves open']],
          pic: { k: 'chart', cats: ['A (dark)', 'B (light)', 'C (dry)', 'D (cold)'], series: [{ t: 'sprouted', k: 'N', v: [a, b, 0, d] }], y: 'seeds sprouted', hl: [0, 1] } },
        { lvl: 'an', code: '7-2-04', sec: 4, idea: 'germ', ask: 'What do Dishes C and D show?', a: 'Seeds need water and warmth',
          errs: [['Seeds need only light', 'C had light, no sprouts', 0], ['Only water matters', 'D had water but few sprouts', 1]],
          assume: ['All the seeds could sprout', ['The fridge light helped D', 'A shut fridge is dark'], ['Dish C’s seeds were dead', 'All came from one bag']],
          steps: [['Dish C', 'no water: 0 sprouted'], ['Dish D', 'too cold: only ' + d + ' sprouted'], ['conclusion', 'seeds need water and warmth to sprout']],
          explain: ['Seeds need water and warmth: Dish C was warm and bright but dry, and none sprouted; Dish D had water but was cold, so only ' + d + ' sprouted.',
            ['Seeds need water and warmth to grow.', 'Use the dishes as evidence'],
            ['Seeds need water and warmth: Dish C’s seeds had no water to do photosynthesis, so they could not make the food to sprout.', 'Seeds sprout on stored food']],
          pic: { k: 'chart', cats: ['A (dark)', 'B (light)', 'C (dry)', 'D (cold)'], series: [{ t: 'sprouted', k: 'N', v: [a, b, 0, d] }], y: 'seeds sprouted', hl: [2, 3] } }
      ]
    };
  }
  function plClubroot() {
    const x1 = rnd(55, 80), x2 = rnd(3, 10);
    return {
      p: [S('Clubroot is a disease that lives in soil and attacks only canola and its relatives.', 'ab'),
        S('Its spores ride in mud stuck to tractors, and they last in soil for many years.', 'b'),
        S('Canola has bright yellow flowers in July.'),
        TB(['Near Westlock', 'Crops in the last 4 years', 'Canola plants with clubroot'], [[['Field 1', 'canola every year', x1 + '%'], 'a'], [['Field 2', 'canola, wheat, peas, barley', x2 + '%'], 'a']]),
        S('Canola seeds are crushed to make cooking oil.'),
        S('The farmer will soon drive from Field 1 into a field that has never had clubroot.', 'b'),
        S('His tractor is green and about ten years old.')],
      parts: [
        { lvl: 'ap', code: '7-2-05', sec: 5, idea: 'farm', ask: 'Why does Field 2 have less clubroot?', a: 'Rotating crops starved the disease',
          errs: [['Wheat roots kill the spores', 'Wheat just isn’t a host', 1], ['More crops add more nutrients', 'The disease is the difference', 0]],
          steps: [['the disease', 'clubroot attacks only canola roots'], ['rotation', 'canola 1 year in 4: ' + x2 + '% vs ' + x1 + '%']],
          pic: { k: 'chart', cats: ['Field 1 (canola only)', 'Field 2 (rotation)'], series: [{ t: '% with clubroot', k: 'R', v: [x1, x2], f: v => v + '%' }], y: 'plants with clubroot (%)', hl: [1] } },
        { lvl: 'an', code: '7-2-05', sec: 5, idea: 'farm', ask: 'Which plan best keeps clubroot out of the clean field?', a: 'Wash the mud off the tractor first',
          errs: [['Plant canola there every year', 'That feeds the disease', 1], ['Spray the clean field after', 'The spores come in the mud', 0]],
          assume: ['Clubroot spores travel in soil', ['Clubroot spreads by air only', 'The spores ride in mud'], ['Spores die in one winter', 'They last for years']],
          steps: [['the risk', 'spores ride in mud on the tractor'], ['the fix', 'wash the tractor before it goes in'], ['why first', 'once there, spores last for years']],
          explain: ['Washing the mud off stops spores from riding into the clean field; once there, they last for years and attack every canola crop.',
            ['Wash the tractor, because clean machines are better.', 'Say how the spores travel'],
            ['Washing the tractor is best, because clubroot is carried by insects that live in the tractor mud and bite canola roots.', 'Spores, not insects, ride in mud']],
          pic: { k: 'scene', cards: [cd(0, 0, '🚜', 'muddy tractor'), cd(1, 0, '🧽', '?', { q: true, d: 'wash off the mud' }), cd(2, 0, '🌼', 'clean field', { s: 2 })], arrows: [{ a: 0, b: 1, t: 'spores', k: 'R', s: 0 }, { a: 1, b: 2, t: 'no spores', k: 'N', s: 1 }] } }
      ]
    };
  }
  function plCanola() {
    return {
      p: [S('Canola was developed in Canada in the 1970s from a plant called rapeseed.', '*'),
        S('Rapeseed oil tasted bitter. Scientists picked the few plants with the least bitter oil and bred them together, generation after generation.', 'a'),
        S('The name canola comes from “Canada” and “oil.”'),
        S('Later, scientists moved one gene from a soil bacterium into canola, so the plants survive a weed killer.', 'bc'),
        S('Today, most canola in Alberta grows from these seeds.', '*'),
        S('A canola field in bloom can be seen from far away.'),
        S('A shopper says, “All GMO food is unsafe, so this canola oil must be too.”', 'c')],
      parts: [
        { lvl: 'ap', code: '7-2-05', sec: 6, idea: 'breed', ask: 'How was rapeseed changed into canola?', a: 'Selective breeding',
          errs: [['Genetic modification', 'No gene was moved in', 0], ['Asexual cloning', 'They bred plants together', 0]],
          steps: [['the method', 'pick plants with the trait and breed them'], ['over time', 'many generations: oil that isn’t bitter']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌼', 'rapeseed: bitter'), cd(1, 0, '👩‍🔬', 'pick the best, breed', { s: 0 }), cd(2, 0, '🌼', '?', { q: true, d: 'canola: mild oil' })], arrows: [{ a: 0, b: 1, k: 'G', s: 0 }, { a: 1, b: 2, t: 'generations', k: 'N', s: 1 }] } },
        { lvl: 'an', code: '7-2-05', sec: 6, idea: 'breed', ask: 'How is the weed-killer canola different?', a: 'It is a GMO: a gene was added',
          errs: [['It was selectively bred', 'A gene came from a bacterium', 1], ['It was grafted onto weeds', 'Nothing was grafted', 0]],
          assume: ['Canola can’t breed with bacteria', ['The plants chose the new gene', 'Scientists moved the gene'], ['Weed killer changed the seeds', 'The gene was put in first']],
          steps: [['breeding', 'mixes genes of the same kind of plant'], ['this change', 'one gene moved in from a bacterium'], ['so', 'a genetically modified organism (GMO)']],
          pic: { k: 'scene', cards: [cd(0, 0, '🦠', 'bacterium gene'), cd(1, 0, '🌼', 'canola', { s: 1 }), cd(2, 0, '🧪', '?', { q: true, d: 'GMO: survives weed killer' })], arrows: [{ a: 0, b: 1, k: 'P', s: 1 }, { a: 1, b: 2, k: 'N', s: 2 }] } },
        { lvl: 'an', code: '7-2-05', sec: 6, idea: 'breed', ask: 'The shopper says all GMO food is unsafe. Is that sound?', a: 'No: judge each change by testing',
          errs: [['Yes: every GMO is dangerous', 'A GMO is a method', 1], ['No: GMOs are always safe', 'Blanket claims fail both ways', 1]],
          assume: ['Each GMO change can be tested', ['Bacteria genes make food toxic', 'The story doesn’t say so'], ['Natural always means safe', 'Bitter rapeseed was natural']],
          steps: [['the claim', 'every GMO food is unsafe'], ['the problem', 'GMO is a method; risk depends on the change'], ['better', 'test each change on its own']],
          explain: ['Not sound: GMO is a method, not one product. Each added gene has to be judged by testing what it does, just as breeding can add good or bad traits.',
            ['Not sound, because GMOs are fine.', 'Say why one rule fails'],
            ['Not sound, because the new gene came from a soil bacterium, and anything that comes from nature is always safe to eat.', 'Natural isn’t always safe']],
          pic: { k: 'scene', cards: [cd(0, 0, '🧪', 'GMO: a method'), cd(1, 0, '🔬', 'test each change', { s: 1 }), cd(2, 0, '⚖️', '?', { q: true, d: 'judge case by case' })], arrows: [{ a: 0, b: 1, k: 'G', s: 1 }, { a: 1, b: 2, k: 'N', s: 2 }] } }
      ]
    };
  }
  function plFlax() {
    return {
      p: [S('Flax grows well in Alberta’s short, cool prairie summers.', 'b'),
        S('Its seeds are pressed for oil or eaten in bread and cereal.', 'a'),
        S('Long, strong strands inside its stem are spun into linen thread.', 'ab'),
        S('Flax has small sky-blue flowers that last only one day.'),
        S('Hemp grows here too: seeds for food, and stem strands for rope and cloth.', 'b'),
        TB(['Crop', 'Part used', 'Product'], [[['Canola', 'seed', 'cooking oil'], 'B'], [['Cotton', 'seed hairs', 'T-shirts'], 'b'], [['Barley', 'seed', 'animal feed, malt'], 'B']]),
        S('Cotton can’t grow in Alberta: it needs a long, hot season.', 'b'),
        S('Linen is one of the oldest cloths people have made.')],
      parts: [
        { lvl: 'ap', code: '7-2-05', sec: 5, idea: 'use', ask: 'Why is flax both a food crop and a fibre crop?', a: 'Seeds give food; stems give fibre',
          errs: [['Its flowers are spun into cloth', 'The strands are in the stem', 0], ['Its roots are eaten', 'The seeds are the food', 0]],
          steps: [['food', 'seeds: oil, bread and cereal'], ['fibre', 'stem strands spun into linen']],
          pic: { k: 'scene', cards: [cd(.5, 0, '🌾', 'flax'), cd(0, 1, '🍞', '?', { q: true, d: 'seeds: food' }), cd(1, 1, '🧵', '?', { q: true, d: 'stems: fibre' })], arrows: [{ a: 0, b: 1, k: 'G', s: 0 }, { a: 0, b: 2, k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-2-05', sec: 5, idea: 'use', ask: 'Which T-shirt fibre could an Alberta farm grow?', a: 'Flax or hemp, not cotton',
          errs: [['Cotton, in a hot summer', 'Cotton needs a long hot season', 1], ['Canola, from its oil', 'Oil is food, not fibre', 0]],
          assume: ['Alberta summers stay short and cool', ['Fibre comes only from cotton', 'Flax and hemp give fibre'], ['Any plant part makes cloth', 'Fibre needs long, strong strands']],
          steps: [['fibre crops', 'cotton, flax and hemp'], ['the climate', 'cotton needs a long, hot season'], ['the choice', 'flax or hemp stems give fibre here']],
          explain: ['Flax or hemp: their stems have long, strong strands for cloth, and they grow in Alberta’s cool summers, while cotton needs a long, hot season.',
            ['Flax or hemp, because they grow here.', 'Say which part gives fibre'],
            ['Flax or hemp: their seeds are full of oil, and that oil can be spun into thread for cloth the same way cotton is.', 'The fibre is in the stem']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌡️', 'short, cool summer'), cd(1, 0, '🌿', 'flax, hemp', { s: 2 }), cd(2, 0, '👕', '?', { q: true, d: 'linen, hemp cloth' }), cd(1, 1, '☁️', 'cotton', { x: true, s: 1 })], arrows: [{ a: 0, b: 1, t: 'grow here', k: 'N', s: 1 }, { a: 1, b: 2, t: 'stem fibre', k: 'G', s: 2 }] } }
      ]
    };
  }
  function plFeedlot() {
    const E = pick([40000, 50000, 60000]);
    return {
      p: [S('A feedlot near Lethbridge raises beef cattle.', '*'),
        S('The cattle eat barley grown on nearby farms.', 'ab'),
        S('Barley plants make glucose in their leaves from sunlight, water and carbon dioxide.', 'a'),
        S('A feedlot steer can weigh about 600 kg.'),
        S('Lethbridge gets strong chinook winds in winter.'),
        TB(['From one hectare of barley', 'Food energy for people (MJ)'], [[['Barley eaten as food', nf(E)], 'b'], [['Beef from cattle fed that barley', nf(E / 10)], 'b']]),
        S('The cattle use most of the energy they eat to live, move and stay warm.', 'b'),
        S('The beef is sold to stores across Canada.')],
      parts: [
        { lvl: 'ap', code: '7-2-03', sec: 3, idea: 'chain', ask: 'Where did the energy in a beef burger first come from?', a: 'Sunlight, captured by barley',
          errs: [['The soil the barley grew in', 'Soil gives minerals, not energy', 0], ['The cattle made it themselves', 'Cattle are consumers', 1]],
          steps: [['producer', 'barley turns light energy into glucose'], ['consumers', 'cattle eat the barley; we eat the beef']],
          pic: { k: 'scene', cards: [cd(0, 0, '☀️', '?', { q: true, d: 'sunlight' }), cd(1, 0, '🌾', 'barley', { s: 0 }), cd(2, 0, '🐄', 'cattle', { s: 1 }), cd(3, 0, '🍔', 'burger', { s: 1 })], arrows: [{ a: 0, b: 1, k: 'Y', s: 0 }, { a: 1, b: 2, k: 'G', s: 1 }, { a: 2, b: 3, k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-2-03', sec: 3, idea: 'chain', ask: 'Why does the barley feed more people than its beef?', a: 'Cattle use most energy to live',
          errs: [['Cattle spill most of the barley', 'They eat it, then use it', 1], ['Barley has more minerals', 'The table is about energy', 0]],
          assume: ['People eat the barley or its beef', ['Cattle make new energy', 'Energy only passes along'], ['Beef gives more energy per hectare', 'The table shows less']],
          steps: [['barley', 'producer: ' + nf(E) + ' MJ'], ['cattle', 'use most of it to live, move and stay warm'], ['beef', 'only about ' + nf(E / 10) + ' MJ passes on']],
          explain: ['Barley feeds more: the cattle use most of its energy to live, move and stay warm, so only about a tenth, ' + nf(E / 10) + ' MJ, ends up in the beef.',
            ['Barley feeds more, because it is lower in the food chain.', 'Say where the energy goes'],
            ['Barley feeds more: the cattle turn most of the barley’s energy into minerals and water, which give people no energy at all.', 'Energy is used up living']],
          pic: { k: 'layers', bands: [{ i: '🍔', t: 'beef', q: true, d: 'beef: ' + nf(E / 10) + ' MJ', w: .55 }, { i: '🐄', t: 'cattle use most to live', w: .7, k: 'G', s: 1 }, { i: '🌾', t: 'barley: ' + nf(E) + ' MJ', w: 1, k: 'N' }] } }
      ]
    };
  }
  function plLettuce() {
    const m1 = rnd(140, 180), m2 = rnd(20, 40);
    return {
      p: [S('A vertical farm in a Calgary warehouse grows lettuce with no soil at all.', 'b'),
        S('The roots hang in water that flows past them.', 'a'),
        S('In a test, workers add dissolved minerals, such as nitrogen, to the water in Tank 1 only.', 'a'),
        S('LED lights shine on the leaves 16 hours a day, and fans bring in fresh air with carbon dioxide.', 'b'),
        S('The warehouse used to store furniture.'),
        TB(['Test tank', 'What the water has', 'Lettuce after 5 weeks (g)'], [[['Tank 1', 'water + minerals', m1], 'a'], [['Tank 2', 'plain water', m2], 'a']]),
        S('The lettuce is packed and sold to stores in the city.')],
      parts: [
        { lvl: 'ap', code: '7-2-02', sec: 2, idea: 'root', ask: 'Why did the Tank 1 lettuce grow bigger?', a: 'Its roots took in minerals it needs',
          errs: [['The minerals are its food', 'Minerals help; leaves make food', 0], ['Tank 1 got more light', 'Only the minerals differ', 0]],
          steps: [['the difference', 'only Tank 1’s water had minerals'], ['the roots', 'took in water and minerals: ' + m1 + ' vs ' + m2 + ' g']],
          pic: { k: 'chart', cats: ['Tank 1 (minerals)', 'Tank 2 (plain)'], series: [{ t: 'g', k: 'N', v: [m1, m2], f: v => v + ' g' }], y: 'lettuce (g)', hl: [0] } },
        { lvl: 'an', code: '7-2-03', sec: 3, idea: 'photo', ask: 'Where does this lettuce get its food?', a: 'It makes it from light, water, CO₂',
          errs: [['From the minerals in the water', 'Minerals aren’t food energy', 1], ['From the soil it grew in', 'There is no soil', 0]],
          assume: ['The lettuce gets nothing else', ['Roots take in sugar', 'Roots take in water, minerals'], ['Plants don’t use air', 'The fans bring in CO₂']],
          steps: [['no soil', 'the lettuce grows without any soil'], ['the inputs', 'LED light, water and CO₂ reach it'], ['its food', 'photosynthesis makes glucose in the leaves']],
          explain: ['It makes its own food: its leaves use LED light, water from the roots and CO₂ from the fans to make glucose. The minerals only help it grow.',
            ['It makes its own food, because plants are producers.', 'Name the inputs it uses'],
            ['It makes its own food: its roots soak up the minerals, and those minerals are the food that gives the lettuce its energy.', 'Minerals aren’t food energy']],
          pic: { k: 'scene', cards: [cd(0, 0, '💡', 'LED light'), cd(0, 1, '💨', 'CO₂ from fans'), cd(1, .5, '🥬', '?', { q: true, d: 'glucose: its own food' }), cd(2, .5, '💧', 'water + minerals', { s: 1 })], arrows: [{ a: 0, b: 2, k: 'Y', s: 1 }, { a: 1, b: 2, k: 'M', s: 1 }, { a: 3, b: 2, t: 'roots', k: 'L', s: 1 }] } }
      ]
    };
  }

  /* ============ 7-3 · Heat and Temperature ============ */
  const neg = v => String(v).replace('-', '−');
  function heBridge() {
    const w = rnd(42, 55), s = w - rnd(20, 28);
    return {
      p: [S('A steel bridge crosses the North Saskatchewan River in Edmonton.', '*'),
        S('At each end, a gap called an expansion joint lets the deck change length.', 'ab'),
        S('The bridge opened to traffic in 1962.'),
        TB(['Expansion joint', 'Air temperature', 'Gap width'], [[['January', '−30 °C', w + ' mm'], 'aB'], [['July', '+30 °C', s + ' mm'], 'aB']]),
        S('Steel is a solid: its particles stay in place and vibrate.', 'a'),
        S('The deck is painted grey to slow rust.'),
        S('One January day, a worker suggests filling the gaps with concrete for a smoother ride.', 'b'),
        S('Concrete can barely be squeezed.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-3-02', sec: 3, idea: 'part', ask: 'Why is the gap narrower in July than in January?', a: 'The warm steel’s particles spread apart',
          errs: [['The steel’s particles grow bigger', 'Particles spread; they don’t grow', 1], ['Cold air fills the gap in winter', 'Cold isn’t a substance', 0]],
          steps: [['heat in', 'in July the particles vibrate faster'], ['expansion', 'they spread apart; the gap shrinks ' + w + ' → ' + s + ' mm']],
          pic: { k: 'chart', cats: ['January (−30 °C)', 'July (+30 °C)'], series: [{ t: 'gap (mm)', k: 'L', v: [w, s], f: v => v + ' mm' }], y: 'gap width (mm)', hl: [1] } },
        { lvl: 'an', code: '7-3-02', sec: 3, idea: 'part', ask: 'What will happen next July if the gaps are filled in January?', a: 'The deck pushes and cracks or bends',
          errs: [['Nothing: the concrete holds it', 'Expanding steel pushes very hard', 1], ['The steel shrinks in summer', 'Heating makes it expand', 0]],
          assume: ['The steel still warms to +30 °C', ['Steel stops expanding when blocked', 'Particles still spread apart'], ['Concrete shrinks to make room', 'The story doesn’t say so']],
          steps: [['January', 'the steel is short; the gap is ' + w + ' mm wide'], ['July', 'the steel expands and needs that room'], ['result', 'no room, so it pushes and cracks or bends']],
          explain: ['It gets damaged: in July the steel’s particles speed up and spread apart, so the deck grows longer, and with no gap left it pushes until something cracks.',
            ['It gets damaged, because filling the gap is a bad idea.', 'Say what the steel does'],
            ['It gets damaged: in July each of the steel’s particles grows bigger in the heat, so the deck grows longer, and with no gap left it pushes until something cracks.', 'Particles spread; they don’t grow']],
          pic: { k: 'scene', cards: [cd(0, 0, '☀️', 'July: +30 °C'), cd(1, 0, '🌉', 'steel expands', { s: 1 }), cd(2, 0, '🧱', '?', { q: true, d: 'no gap: cracks or bends' })], arrows: [{ a: 0, b: 1, t: 'heat', k: 'R', s: 1 }, { a: 1, b: 2, t: 'pushes', k: 'R', s: 2 }] } }
      ]
    };
  }
  function heChinook() {
    const t0 = -rnd(18, 25), t1 = rnd(4, 10), hrs = rnd(3, 5), d = t1 - t0, k0 = t0 + 273, k1 = t1 + 273;
    return {
      p: [S('On a January morning in Calgary, a chinook wind blows warm, dry air down from the Rocky Mountains.', '*'),
        S('Chinook is often said to mean “snow eater.”'),
        S('A student reads an alcohol thermometer outside the classroom window.', 'a'),
        S('As the air warms, the red liquid climbs up the narrow tube.', 'a'),
        TB(['Outside the window', 'Air temperature'], [[['8:00 a.m.', neg(t0) + ' °C'], 'b'], [[hrs + ' hours later', t1 + ' °C'], 'b']]),
        S('The school parking lot turns to slush by lunch.'),
        S('The teacher asks the class to give the change in kelvins for a class graph.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-3-01', sec: 1, idea: 'temp', ask: 'Why does the red liquid climb up the tube?', a: 'Its particles speed up and spread out',
          errs: [['The liquid’s particles grow bigger', 'Particles spread; they don’t grow', 1], ['Warm air pushes the liquid up', 'The liquid itself expands', 0]],
          steps: [['warmer air', 'heat flows into the thermometer’s liquid'], ['the liquid', 'its particles speed up and spread: it rises']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌬️', 'chinook: warm air'), cd(1, 0, '🌡️', '?', { q: true, d: 'liquid expands, rises' })], arrows: [{ a: 0, b: 1, t: 'heat', k: 'R', s: 0 }] } },
        { lvl: 'an', code: '7-3-01', sec: 1, idea: 'temp', ask: 'By how many kelvins did the air warm?', a: d + ' K',
          errs: [[(d + 273) + ' K', 'Add 273 to readings, not changes', 1], [k1 + ' K', 'That’s the end temperature', 1]],
          assume: ['Both readings are accurate', ['A kelvin is smaller than a °C step', 'One kelvin equals one °C step'], ['0 K is where water freezes', 'Water freezes at 273 K']],
          steps: [['convert', neg(t0) + ' °C = ' + k0 + ' K; ' + t1 + ' °C = ' + k1 + ' K'], ['the change', k1 + ' − ' + k0 + ' = ' + d + ' K'], ['so', 'a change in K equals the change in °C']],
          explain: ['It warmed ' + d + ' K: ' + neg(t0) + ' °C is ' + k0 + ' K and ' + t1 + ' °C is ' + k1 + ' K, so the change is ' + d + ' K. A kelvin is the same size as a degree Celsius.',
            ['It warmed ' + d + ' K, because that is what the thermometer showed.', 'Show the conversion'],
            ['It warmed ' + d + ' K: a kelvin reading is always the Celsius reading plus 100, so both readings go up by 100 and the change stays the same.', 'Kelvin is °C + 273']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌡️', neg(t0) + ' °C = ' + k0 + ' K'), cd(1, 0, '🌡️', t1 + ' °C = ' + k1 + ' K', { s: 0 }), cd(.5, 1, '📈', '?', { q: true, d: '+' + d + ' K' })], arrows: [{ a: 0, b: 1, t: 'chinook', k: 'R', s: 0 }, { a: 1, b: 2, k: 'G', s: 1 }] } }
      ]
    };
  }
  function heTub() {
    const n = pick(NAMES), tm = rnd(75, 85), th = rnd(37, 40);
    return {
      p: [S('After skiing near Canmore, a family sits in their cabin’s hot tub.', '*'),
        S(n + ' brings out a mug of tea to drink.', '*'),
        TB(['Water', 'Amount', 'Temperature'], [[['Mug of tea', '0.3 L', tm + ' °C'], 'ab'], [['Hot tub', nf(1500) + ' L', th + ' °C'], 'ab']]),
        S('The tea is in a ceramic mug with a moose on it.'),
        S('The tub’s cover is made of thick foam.'),
        S('The cabin was built of logs in 1950.'),
        S('Snow is piled beside the deck, and ' + n + ' wonders which one, poured out, could melt more of it.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-3-01', sec: 1, idea: 'temp', ask: 'In which water do the particles move faster on average?', a: 'The tea: it has the higher temperature',
          errs: [['The hot tub: it has more water', 'Amount doesn’t change average speed', 0], ['The same in both', 'Compare the two temperatures', 1]],
          steps: [['temperature', 'the average speed of the particles'], ['compare', 'tea ' + tm + ' °C vs tub ' + th + ' °C: tea’s are faster']],
          pic: { k: 'chart', cats: ['Mug of tea', 'Hot tub'], series: [{ t: '°C', k: 'R', v: [tm, th], f: v => v + ' °C' }], y: 'temperature (°C)', hl: [0] } },
        { lvl: 'an', code: '7-3-01', sec: 2, idea: 'amount', ask: 'Which could melt more snow?', a: 'The hot tub: far more total energy',
          errs: [['The tea: it is hotter', 'Heat depends on amount too', 1], ['Neither: snow needs boiling water', 'Snow melts at 0 °C', 0]],
          assume: ['Both cool down to 0 °C in the snow', ['A hotter thing always holds more heat', 'Amount matters, not just warmth'], ['Snow melts only at 100 °C', 'Snow melts at 0 °C']],
          steps: [['heat', 'total energy depends on temperature and amount'], ['tea', 'hot, but only 0.3 L'], ['hot tub', nf(1500) + ' L: far more particles, far more energy']],
          explain: ['The hot tub: its water is cooler, but there is 5000 times as much, so it holds far more total thermal energy to give to the snow as it cools.',
            ['The hot tub, because it is bigger.', 'Link the amount to energy'],
            ['The hot tub: warm water melts snow better than hot water, because very hot tea freezes faster when it touches snow and stops melting it.', 'Amount, not warmth, is the key']],
          pic: { k: 'scene', cards: [cd(0, 0, '☕', '0.3 L, ' + tm + ' °C'), cd(1, 0, '🛁', nf(1500) + ' L, ' + th + ' °C', { s: 2 }), cd(.5, 1, '❄️', '?', { q: true, d: 'the tub melts more' })], arrows: [{ a: 0, b: 2, t: 'a little', k: 'R', dash: true, s: 1 }, { a: 1, b: 2, t: 'a lot', k: 'R', s: 2 }] } }
      ]
    };
  }
  function heBench() {
    const n = pick(NAMES), t = -rnd(10, 20);
    return {
      p: [S('At an outdoor rink in Edmonton, a bench has metal armrests and a wooden seat.', 'ab'),
        S('Both have sat outside all night.', 'ab'),
        S('The rink is flooded every night to keep the ice smooth.'),
        S(n + ' grabs the armrest and says, “The metal is way colder than the wood!”', 'b'),
        TB(['Surface thermometer', 'Temperature'], [[['Metal armrest', neg(t) + ' °C'], 'b'], [['Wooden seat', neg(t) + ' °C'], 'b'], [['Skin of a hand', '33 °C'], 'AB']]),
        S('Metal is a good conductor of heat. Wood is a poor conductor.', 'aB'),
        S('The rink’s boards are painted white.')],
      parts: [
        { lvl: 'ap', code: '7-3-03', sec: 4, idea: 'cond', ask: 'Why does the metal feel colder than the wood?', a: 'It pulls heat from the hand faster',
          errs: [['Metal stores cold inside it', 'Cold isn’t a substance', 1], ['The wood makes a little heat', 'Wood makes no heat', 1]],
          steps: [['same place', 'both sat outside all night'], ['conduction', 'metal carries heat away from the hand faster']],
          pic: { k: 'scene', cards: [cd(0, .5, '✋', 'hand: 33 °C'), cd(1, 0, '🔩', '?', { q: true, d: 'metal: heat leaves fast' }), cd(1, 1, '🪵', 'wood: slow', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'fast', k: 'R', s: 1 }, { a: 0, b: 2, t: 'slow', k: 'R', dash: true, s: 1 }] } },
        { lvl: 'an', code: '7-3-03', sec: 4, idea: 'cond', ask: 'Is ' + n + ' right that the metal is colder?', a: 'No: both are at ' + neg(t) + ' °C',
          errs: [['Yes: it feels colder', 'Feeling isn’t measuring', 1], ['Yes: metal is always colder', 'Same place, same temperature', 0]],
          assume: ['The thermometer reads correctly', ['Metal makes its own cold', 'Nothing makes cold'], ['Wood warms itself up', 'Wood makes no heat']],
          steps: [['measure', 'both read ' + neg(t) + ' °C'], ['the feeling', 'metal conducts heat from the hand faster'], ['conclusion', 'same temperature, faster heat loss']],
          explain: ['No: the thermometer reads ' + neg(t) + ' °C for both. The metal only feels colder because it is a good conductor, so it pulls heat from the hand faster than wood.',
            ['No, the metal only feels colder.', 'Use the thermometer reading'],
            ['No: the metal and wood are the same temperature, but metal lets the cold flow into the hand faster, which is why the armrest feels colder to touch.', 'Heat leaves; cold doesn’t enter']],
          pic: { k: 'scene', cards: [cd(0, 0, '🔩', 'metal: ' + neg(t) + ' °C'), cd(1, 0, '🪵', 'wood: ' + neg(t) + ' °C'), cd(.5, 1, '🌡️', '?', { q: true, d: 'same temperature' })], arrows: [{ a: 0, b: 2, k: 'L', s: 0 }, { a: 1, b: 2, k: 'L', s: 0 }] } }
      ]
    };
  }
  function heFurnace() {
    const b = rnd(16, 18), m = rnd(20, 21), u = rnd(23, 25);
    return {
      p: [S('A house in Red Deer has a natural gas furnace in the basement.', '*'),
        S('It blows warm air out of vents in the floor, one under each window.', 'b'),
        S('The furnace filter is changed every three months.'),
        S('Warm air is less dense than cool air.', 'ab'),
        TB(['Room', 'Air temperature'], [[['Basement', b + ' °C'], 'a'], [['Main floor', m + ' °C'], 'a'], [['Upstairs bedroom', u + ' °C'], 'a']]),
        S('The house was built in 1985.'),
        S('Cool air sinks down along the cold window glass.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-3-03', sec: 4, idea: 'mode', ask: 'Why is the upstairs bedroom the warmest room?', a: 'Warm air rises: convection',
          errs: [['Conduction through the floors', 'Moving air carries the heat', 0], ['Radiation from the furnace', 'The heat travels in moving air', 0]],
          steps: [['convection', 'warm, less dense air rises'], ['the data', 'basement ' + b + ' °C → upstairs ' + u + ' °C']],
          pic: { k: 'chart', cats: ['Basement', 'Main floor', 'Upstairs'], series: [{ t: '°C', k: 'R', v: [b, m, u], f: v => v + ' °C' }], y: 'air temperature (°C)', hl: [2] } },
        { lvl: 'an', code: '7-3-03', sec: 4, idea: 'mode', ask: 'Why are the warm-air vents low, under the windows?', a: 'Rising warm air meets the sinking cold',
          errs: [['Warm air sinks along the floor', 'Warm air is less dense', 1], ['To heat the glass by conduction', 'Moving air carries the heat', 2]],
          assume: ['Air in the room is free to move', ['Cold is a substance that leaks in', 'Heat leaves; cold doesn’t enter'], ['Warm air is heavier than cool air', 'Warm air is less dense']],
          steps: [['the window', 'cool air sinks along the cold glass'], ['the vent', 'warm air rises from the floor right there'], ['the result', 'a current circulates and warms the room']],
          explain: ['Warm air from a low vent rises, because it is less dense, and meets the cool air sinking off the window, so a convection current mixes warm air through the room.',
            ['The vents go under windows because that is the coldest spot.', 'Say how the air moves'],
            ['Warm air from a low vent sinks along the floor, because warm air is heavier, and it pushes the cool air from the window up and out through the ceiling.', 'Warm air is less dense']],
          pic: { k: 'scene', cards: [cd(0, 0, '🪟', 'cold window', { s: 0 }), cd(0, 1, '🔥', 'floor vent'), cd(1, .5, '🔄', '?', { q: true, d: 'convection current' })], arrows: [{ a: 0, b: 2, t: 'cool sinks', k: 'L', s: 0 }, { a: 1, b: 2, t: 'warm rises', k: 'R', s: 1 }] } }
      ]
    };
  }
  function heSunroom() {
    const dk = rnd(30, 36), lt = rnd(21, 25), o = -rnd(10, 18);
    return {
      p: [S('A house near Okotoks has large windows facing south.', '*'),
        S('On a sunny winter afternoon, it is ' + neg(o) + ' °C outside.'),
        S('The Sun’s energy crosses about 150 million km of empty space to reach Earth.', 'a'),
        S('Sunlight shines through the glass onto the floor. Nothing touches the floor but the light.', 'a'),
        S('Half the floor is dark slate tile; the other half is light beige tile of the same thickness.', 'b'),
        TB(['At 2 p.m.', 'Floor temperature'], [[['Dark tile', dk + ' °C'], 'b'], [['Light tile', lt + ' °C'], 'b']]),
        S('The windows have white wooden frames.')],
      parts: [
        { lvl: 'ap', code: '7-3-03', sec: 4, idea: 'mode', ask: 'How does the Sun’s energy reach the floor?', a: 'Radiation: it needs no matter',
          errs: [['Conduction through the glass', 'Only light touches the floor', 1], ['Convection: warm air carries it', 'Empty space has no air', 0]],
          steps: [['the path', 'the energy crosses empty space'], ['radiation', 'waves need no particles, so it reaches the floor']],
          pic: { k: 'scene', cards: [cd(0, 0, '☀️', 'the Sun'), cd(1, 0, '🪟', 'window'), cd(2, 0, '🟫', '?', { q: true, d: 'radiation warms it' })], arrows: [{ a: 0, b: 1, t: 'empty space', k: 'Y', s: 0 }, { a: 1, b: 2, t: 'light', k: 'Y', s: 1 }] } },
        { lvl: 'an', code: '7-3-03', sec: 4, idea: 'mode', ask: 'Why did the dark tile get warmer?', a: 'Dark surfaces absorb more radiation',
          errs: [['Dark tile is a better conductor', 'Same tile, different colour', 1], ['More sunlight fell on the dark tile', 'The same sun fell on both', 0]],
          assume: ['Both halves got the same sunlight', ['Dark tile makes its own heat', 'Tile makes no heat'], ['The light tile was thicker', 'Same thickness, says the story']],
          steps: [['same light', 'both halves get the same sunlight'], ['dark tile', 'absorbs more radiation; light tile reflects more'], ['the data', dk + ' °C vs ' + lt + ' °C']],
          explain: ['The same sunlight reached both halves, but the dark tile absorbs more of the radiation while the light tile reflects more, so the dark tile warmed to ' + dk + ' °C.',
            ['The dark tile got warmer because dark colours are warmer.', 'Say what happens to the light'],
            ['The dark tile attracts the sunlight toward it, so more of the Sun’s rays bend over to hit the dark half, and it warmed to ' + dk + ' °C.', 'The same light hits both halves']],
          pic: { k: 'chart', cats: ['Dark tile', 'Light tile'], series: [{ t: '°C', k: 'R', v: [dk, lt], f: v => v + ' °C' }], y: 'floor temperature (°C)', hl: [0] } }
      ]
    };
  }
  function heBeach() {
    const sA = rnd(42, 48), wA = rnd(21, 23), sN = rnd(8, 12), wN = rnd(18, 20), tL = rnd(14, 16), tI = rnd(6, 9);
    return {
      p: [S('A family spends a sunny July day at the beach at Sylvan Lake.', '*'),
        S('The sand and the lake get the same sunshine all day.', 'a'),
        TB(['Temperature', 'Sand', 'Lake water'], [[['3 p.m.', sA + ' °C', wA + ' °C'], 'aB'], [['6 a.m. next day', sN + ' °C', wN + ' °C'], 'Ab']]),
        S('Lifeguards watch the beach from a tall white chair.'),
        S('That night, the town by the lake cooled to ' + tL + ' °C, but a farm 30 km from any lake cooled to ' + tI + ' °C.', 'b'),
        S('Ice cream at the beach shop costs $4 a cone.'),
        S('The weather was the same at the town and the farm all night: clear and calm.', 'B')],
      parts: [
        { lvl: 'ap', code: '7-3-04', sec: 5, idea: 'cap', ask: 'Why does the sand heat up so much more than the water?', a: 'Water needs more energy to warm up',
          errs: [['The sand got more sunshine', 'They got the same sun', 0], ['Sand is a better insulator', 'Heat capacity is the difference', 1]],
          steps: [['same energy', 'both got the same sunshine'], ['heat capacity', 'water needs far more energy per degree: ' + wA + ' vs ' + sA + ' °C']],
          pic: { k: 'chart', cats: ['3 p.m.', '6 a.m.'], series: [{ t: 'sand', k: 'G', v: [sA, sN] }, { t: 'lake water', k: 'L', v: [wA, wN] }], y: '°C', hl: [0] } },
        { lvl: 'an', code: '7-3-04', sec: 5, idea: 'cap', ask: 'Why did the town by the lake stay warmer that night?', a: 'The lake gave off its heat slowly',
          errs: [['The lake water makes its own heat', 'Water stores heat; makes none', 1], ['The warm sand kept the town warm', 'The sand cooled fast at night', 0]],
          assume: ['Both places had the same weather', ['Water cools as fast as sand', 'The 6 a.m. data says no'], ['The farm had no sunshine that day', 'The story doesn’t say so']],
          steps: [['the lake', 'high heat capacity: still ' + wN + ' °C at 6 a.m.'], ['at night', 'it gives off heat slowly, warming the air nearby'], ['the data', 'town ' + tL + ' °C vs farm ' + tI + ' °C']],
          explain: ['Water has a high heat capacity, so the lake cools slowly at night and gives heat to the air nearby: by 6 a.m. the sand was ' + sN + ' °C, but the lake was still ' + wN + ' °C.',
            ['The town stayed warmer because it is by a lake.', 'Say what the water does'],
            ['The town stayed warmer because lake water keeps making its own new heat after dark, and that heat drifts over the town all night long, while the farm gets none.', 'Water stores heat; makes none']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌊', 'lake: ' + wN + ' °C at 6 a.m.'), cd(1, 0, '🏘️', '?', { q: true, d: 'town: ' + tL + ' °C' }), cd(2, 0, '🚜', 'farm: ' + tI + ' °C', { s: 2 })], arrows: [{ a: 0, b: 1, t: 'heat, slowly', k: 'R', s: 1 }] } }
      ]
    };
  }
  function hePlant() {
    const up = rnd(14, 17), dn = up + rnd(7, 10), oU = rnd(85, 95) / 10, oD = rnd(50, 60) / 10, fU = rnd(30, 45), fD = rnd(5, 12);
    return {
      p: [S('A power plant beside a river in central Alberta burns natural gas to make electricity.', '*'),
        S('It pumps river water through pipes to soak up its waste heat, then returns the water to the river.', 'abc'),
        S('The plant’s smokestack is 60 m tall.'),
        TB(['July survey', 'Water', 'Oxygen (mg/L)', 'Young fish per net'], [[['Upstream', up + ' °C', oU, fU], 'b'], [['Downstream', dn + ' °C', oD, fD], 'bC']]),
        S('Engineers suggest two plans: build a large cooling pond where the water sits for a week before it returns, or pump the water back to the river faster.', 'c'),
        S('The plant makes power for about ' + nf(200000) + ' homes.')],
      parts: [
        { lvl: 'ap', code: '7-3-04', sec: 5, idea: 'cap', ask: 'Why is river water a good choice to cool the plant?', a: 'It soaks up lots of heat per degree',
          errs: [['Water makes the heat disappear', 'Energy moves; it isn’t destroyed', 1], ['Water warms up very quickly', 'Water warms slowly', 0]],
          steps: [['heat capacity', 'water takes in lots of heat per degree'], ['so', 'it carries heat away with a small temperature rise']],
          pic: { k: 'scene', cards: [cd(0, 0, '🏭', 'waste heat'), cd(1, 0, '💧', '?', { q: true, d: 'takes in lots of heat' }), cd(2, 0, '🌊', 'back to the river', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'heat', k: 'R', s: 0 }, { a: 1, b: 2, k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-3-05', sec: 6, idea: 'therm', ask: 'Why are there fewer young fish downstream?', a: 'The warm water holds less oxygen',
          errs: [['The heat poisons the fish', 'Follow the oxygen data', 1], ['Fish swim away from cool water', 'They fell where it’s warm', 2]],
          assume: ['Only the warm water changed', ['Warm water holds more oxygen', 'The data shows less'], ['The fish died from the pipes', 'The survey is about the water']],
          steps: [['warmer', up + ' °C upstream → ' + dn + ' °C downstream'], ['oxygen', 'warm water holds less: ' + oU + ' → ' + oD + ' mg/L'], ['fish', 'less oxygen, fewer young fish: ' + fU + ' → ' + fD]],
          pic: { k: 'chart', cats: ['Upstream', 'Downstream'], series: [{ t: 'oxygen (mg/L)', k: 'L', v: [oU, oD] }, { t: 'young fish', k: 'N', v: [fU, fD] }], y: 'survey', hl: [1] } },
        { lvl: 'an', code: '7-3-05', sec: 6, idea: 'therm', ask: 'Which plan better protects the fish?', a: 'The cooling pond',
          errs: [['Pumping the water back faster', 'Same heat still reaches the river', 1], ['Neither: fish adapt quickly', 'Fish can’t adapt in a summer', 0]],
          steps: [['the cause', 'waste heat warms the river'], ['the pond', 'water cools for a week before it returns'], ['the result', 'a cooler river keeps more oxygen for fish']],
          explain: ['The cooling pond: the water gives off its waste heat while it sits for a week, so it returns cool, the river keeps more oxygen, and young fish can survive.',
            ['The cooling pond, because it is better for the river.', 'Say what happens to the heat'],
            ['The cooling pond: while the water sits there, cold from the air soaks into it, so it returns cool and holds more oxygen for the fish downstream.', 'Heat leaves; cold doesn’t enter']],
          pic: { k: 'scene', cards: [cd(0, 0, '🏭', 'warm water'), cd(1, 0, '🏞️', '?', { q: true, d: 'cooling pond: a week' }), cd(2, 0, '🐟', 'more oxygen', { s: 2 })], arrows: [{ a: 0, b: 1, k: 'R', s: 1 }, { a: 1, b: 2, t: 'cool water', k: 'L', s: 2 }] } }
      ]
    };
  }
  function heMelt() {
    const n = pick(NAMES), t0 = -rnd(8, 12), w8 = rnd(8, 14), w10 = w8 + rnd(10, 16);
    return {
      p: [S(n + ' heats a beaker of crushed ice on a hot plate and reads a thermometer every 2 minutes.', '*'),
        TB(['Time (min)', '0', '2', '4', '6', '8', '10'], [[['Temperature (°C)', neg(t0), 0, 0, 0, w8, w10], 'ab']]),
        S('By minute 6, the last of the ice has melted.', 'a'),
        S('The hot plate gives the same heat every minute.', 'ab'),
        S('The beaker holds 200 mL.'),
        S('A red light on the hot plate glows while it is on.'),
        S(n + ' plans to keep heating until the water boils at 100 °C.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-3-02', sec: 3, idea: 'state', ask: 'Why does the temperature stay at 0 °C from minute 2 to 6?', a: 'The heat is melting the ice',
          errs: [['The hot plate stopped heating', 'Its heat stays the same', 0], ['Particles stop moving at 0 °C', 'Particles move at every temperature', 1]],
          steps: [['the flat part', '0 °C from minute 2 to 6, while ice melts'], ['the energy', 'it pulls particles apart instead of speeding them up']],
          pic: { k: 'scene', cards: [cd(0, 0, '🔥', 'same heat'), cd(1, 0, '🧊', '?', { q: true, d: 'melting at 0 °C' }), cd(2, 0, '💧', 'water', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'heat', k: 'R', s: 0 }, { a: 1, b: 2, t: 'melts', k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-3-02', sec: 3, idea: 'state', ask: 'What will the thermometer show while the water boils?', a: 'It stays near 100 °C as it boils',
          errs: [['It keeps rising past 100 °C', 'Energy goes into boiling', 1], ['It drops as steam escapes', 'The plate keeps adding heat', 0]],
          assume: ['The hot plate keeps the same heat', ['Particles stop moving at 100 °C', 'Particles break free, still moving'], ['Water and ice behave differently', 'The pattern repeats at 100 °C']],
          steps: [['at 0 °C', 'energy went into melting, so it stayed flat'], ['at 100 °C', 'energy goes into freeing particles as gas'], ['prediction', 'it stays near 100 °C while it boils']],
          explain: ['It stays near 100 °C: like the melting at 0 °C, the hot plate’s energy goes into pulling particles apart into a gas instead of making them move faster.',
            ['It stays at 100 °C, because that is where water boils.', 'Say where the energy goes'],
            ['It stays near 100 °C: while water boils, the bubbles block the hot plate’s heat, so no energy gets into the water until all the bubbles are gone.', 'The energy frees particles instead']],
          pic: { k: 'scene', cards: [cd(0, 0, '🔥', 'same heat'), cd(1, 0, '🫧', '?', { q: true, d: 'stays near 100 °C' }), cd(2, 0, '💨', 'particles break free', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'heat', k: 'R', s: 0 }, { a: 1, b: 2, t: 'boils', k: 'M', s: 1 }] } }
      ]
    };
  }
  function heCooler() {
    const [n, m] = shuffle(NAMES.slice()), fo = rnd(55, 70), pl = rnd(5, 15);
    return {
      p: [S(n + ' and ' + m + ' go camping in Kananaskis in August.', '*'),
        S('Each packs 2 kg of ice in a cooler: one has thick foam walls, the other is a thin plastic bin.', 'a'),
        S('Both coolers sit in the same shady spot.', 'a'),
        TB(['After 24 hours', 'Ice left'], [[['Foam cooler', fo + '%'], 'a'], [['Plastic bin', pl + '%'], 'a']]),
        S('Kananaskis Country has many hiking trails.'),
        S('The plastic bin is bright blue.'),
        S('On the drive home, ' + n + ' wants to put hot takeout pizza in the empty foam cooler.', 'b'),
        S(m + ' says, “That will make the pizza go cold, because foam keeps things cold.”', 'b')],
      parts: [
        { lvl: 'ap', code: '7-3-05', sec: 6, idea: 'insul', ask: 'Why did more ice last in the foam cooler?', a: 'Foam slowed the heat flowing in',
          errs: [['Foam makes cold', 'Insulation makes no cold', 1], ['The foam cooler sat in the shade', 'Both sat in the same shade', 0]],
          steps: [['fair test', 'same ice, same shady spot'], ['foam', 'an insulator: heat leaks in slowly: ' + fo + '% vs ' + pl + '% left']],
          pic: { k: 'chart', cats: ['Foam cooler', 'Plastic bin'], series: [{ t: '% ice left', k: 'L', v: [fo, pl], f: v => v + '%' }], y: 'ice left (%)', hl: [0] } },
        { lvl: 'an', code: '7-3-05', sec: 6, idea: 'insul', ask: 'Is ' + m + ' right about the pizza?', a: 'No: foam keeps the pizza hot too',
          errs: [['Yes: foam is made to keep things cold', 'Insulation slows heat both ways', 1], ['Yes: the foam is still cold inside', 'Foam stores no cold', 0]],
          assume: ['The pizza is hotter than the air', ['Foam holds cold from the ice', 'Foam stores no cold'], ['Heat flows from cold to hot', 'Heat flows hot to cold']],
          steps: [['the pizza', 'hotter than the air, so heat flows out'], ['the foam', 'slows heat moving either way'], ['conclusion', 'the pizza stays hot longer']],
          explain: ['No: foam is an insulator that slows heat moving either way. The pizza is hotter than the air, so its heat flows out, and the foam slows that, keeping it hot longer.',
            ['No, coolers can keep food hot too.', 'Say what foam does to heat'],
            ['No: the foam soaks up heat from the pizza and stores it in its walls, then gives the heat back later, so the pizza warms up even more on the drive.', 'Foam slows heat; it stores none']],
          pic: { k: 'scene', cards: [cd(0, 0, '🍕', '?', { q: true, d: 'stays hot longer' }), cd(1, 0, '📦', 'foam walls', { s: 1 }), cd(2, 0, '🌬️', 'cooler air', { s: 0 })], arrows: [{ a: 0, b: 2, t: 'heat, slowed', k: 'R', dash: true, s: 1 }] } }
      ]
    };
  }
  function heHouse() {
    const g0 = rnd(120, 140), g1 = g0 - rnd(25, 35), w = rnd(34, 38), wl = rnd(22, 26), at = rnd(14, 18), lk = 100 - w - wl - at;
    return {
      p: [S('A family in Grande Prairie heats their house with a natural gas furnace.', '*'),
        S('Last summer they added thick insulation to the attic.', 'a'),
        S('Their gas use fell from ' + g0 + ' GJ the year before to ' + g1 + ' GJ the year after.', 'a'),
        S('Both winters were about equally cold.', 'a'),
        S('The house has three bedrooms.'),
        TB(['Where heat escapes now (energy advisor)', 'Share'], [[['Old windows', w + '%'], 'b'], [['Walls', wl + '%'], 'B'], [['Attic', at + '%'], 'B'], [['Air leaks', lk + '%'], 'B']]),
        S('Their dog sleeps by the front door.')],
      parts: [
        { lvl: 'ap', code: '7-3-05', sec: 6, idea: 'insul', ask: 'Why did the family use less gas?', a: 'Less heat escaped through the attic',
          errs: [['The insulation made heat', 'Insulation makes no heat', 0], ['The winter was warmer', 'Both winters were equally cold', 0]],
          steps: [['the change', 'attic insulation slows heat flowing out'], ['the data', 'gas use fell ' + g0 + ' → ' + g1 + ' GJ']],
          pic: { k: 'chart', cats: ['The year before', 'The year after'], series: [{ t: 'GJ', k: 'G', v: [g0, g1], f: v => v + ' GJ' }], y: 'gas (GJ per year)', hl: [1] } },
        { lvl: 'an', code: '7-3-05', sec: 6, idea: 'insul', ask: 'Which upgrade would cut heat loss the most next?', a: 'Replace the old windows',
          errs: [['More attic insulation', 'The attic loses little now', 1], ['A bigger furnace', 'That burns more gas', 1]],
          assume: ['Each upgrade costs about the same', ['Heat escapes only through the roof', 'Heat escapes many ways'], ['A bigger furnace saves gas', 'It burns more gas']],
          steps: [['the table', 'old windows lose the biggest share: ' + w + '%'], ['the fix', 'better windows slow the most heat loss'], ['bonus', 'less gas burned, so less CO₂']],
          explain: ['Replace the old windows: they now lose the biggest share of the heat, ' + w + '%, so better windows slow the most heat loss, and the family burns less gas and makes less CO₂.',
            ['Replace the windows, because new windows are better.', 'Use the heat-loss table'],
            ['Replace the old windows: they let the most cold air flow into the house, so new windows would keep the cold outside and the furnace would run less.', 'Heat leaves; cold doesn’t enter']],
          pic: { k: 'chart', cats: ['Windows', 'Walls', 'Attic', 'Air leaks'], series: [{ t: '%', k: 'R', v: [w, wl, at, lk], f: v => v + '%' }], y: 'share of heat lost (%)', hl: [0] } }
      ]
    };
  }
  function heDoor() {
    const n = pick(NAMES), out = -rnd(22, 30), after = rnd(12, 15), mins = rnd(3, 5);
    return {
      p: [S('On a winter evening in Fort McMurray, it is ' + neg(out) + ' °C outside and 21 °C in the kitchen.', 'ab'),
        S(n + ' holds the back door wide open for ' + mins + ' minutes while carrying in groceries.', '*'),
        S('The groceries include milk, bread and a frozen pizza.'),
        S('A thermometer by the door drops from 21 °C to ' + after + ' °C.', 'b'),
        S('Fort McMurray sits where the Athabasca and Clearwater rivers meet.'),
        S(n + '’s dad calls out, “Close the door! You’re letting the cold in!”', 'b'),
        S('The kitchen floor is made of oak boards.')],
      parts: [
        { lvl: 'ap', code: '7-3-01', sec: 2, idea: 'flow', ask: 'Which way does heat move through the open door?', a: 'Out, from the warm kitchen to the cold',
          errs: [['In, with the cold air', 'Heat flows from hot to cold', 1], ['Both ways equally', 'Heat flows only hot to cold', 1]],
          steps: [['compare', 'kitchen 21 °C, outside ' + neg(out) + ' °C'], ['direction', 'heat always flows from hot to cold: out']],
          pic: { k: 'scene', cards: [cd(0, 0, '🏠', 'kitchen: 21 °C'), cd(1, 0, '🚪', '?', { q: true, d: 'heat flows out' }), cd(2, 0, '❄️', 'outside: ' + neg(out) + ' °C')], arrows: [{ a: 0, b: 1, t: 'heat', k: 'R', s: 1 }, { a: 1, b: 2, t: 'heat', k: 'R', s: 1 }] } },
        { lvl: 'an', code: '7-3-01', sec: 2, idea: 'flow', ask: 'Is the dad’s reason correct?', a: 'No: heat leaves; cold isn’t a thing',
          errs: [['Yes: cold air carries cold inside', 'Cold isn’t a substance', 1], ['Yes: the thermometer dropped', 'A drop means heat left', 0]],
          assume: ['Only the door is open', ['Cold is a substance that moves', 'Cold isn’t a substance'], ['The thermometer is broken', 'It dropped as heat left']],
          steps: [['the drop', '21 °C → ' + after + ' °C by the door'], ['the reason', 'heat flowed out to the colder air'], ['so', 'cold doesn’t enter; heat leaves']],
          explain: ['Not quite: cold is not a substance that moves. Heat flows from hot to cold, so heat left the 21 °C kitchen for the ' + neg(out) + ' °C air, and the kitchen cooled to ' + after + ' °C.',
            ['Not quite, because cold doesn’t really move.', 'Say what does move'],
            ['Not quite: the cold air and the warm air just traded places evenly, so the same amount of cold came in as heat went out, and the kitchen cooled down.', 'Heat flows only hot to cold']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌡️', '21 °C → ' + after + ' °C'), cd(1, 0, '🚪', '?', { q: true, d: 'heat leaves' }), cd(2, 0, '❄️', neg(out) + ' °C', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'heat', k: 'R', s: 1 }, { a: 1, b: 2, t: 'heat', k: 'R', s: 1 }] } }
      ]
    };
  }

  /* ============ 7-4 · Structures and Forces ============ */
  function stCamp() {
    const big = rnd(12, 18) * 10, small = rnd(15, 30);
    return {
      p: [S('At a winter camp at Elk Island, two teams build shelters from the same snow blocks.', '*'),
        S('Team 1 builds an igloo: a thin, curved dome that is hollow inside.', 'ab'),
        S('Team 2 builds a fort with straight walls and a flat roof of snow blocks.', 'b'),
        S('Both teams use blocks 20 cm thick, cut from the same snowbank.', 'b'),
        S('Elk Island is home to herds of plains bison.'),
        S('Then they pile fresh snow on each roof until it caves in.', 'b'),
        TB(['Fresh snow held before caving in', 'Mass'], [[['Igloo dome', big + ' kg'], 'b'], [['Flat-roofed fort', small + ' kg'], 'b']]),
        S('Team 1 wears matching red toques.')],
      parts: [
        { lvl: 'ap', code: '7-4-01', sec: 1, idea: 'type', ask: 'What type of structure is the igloo?', a: 'A shell: a thin, curved surface',
          errs: [['A solid: it is made of snow', 'It is hollow inside', 0], ['A frame: it has a skeleton', 'There are no members inside', 1]],
          steps: [['how it’s built', 'a thin, curved dome, hollow inside'], ['the type', 'a thin curved surface carries the load: a shell']],
          pic: { k: 'scene', cards: [cd(0, 0, '🧱', '20 cm snow blocks'), cd(1, 0, '❄️', '?', { q: true, d: 'shell: thin curved dome' })], arrows: [{ a: 0, b: 1, t: 'curved', k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-4-01', sec: 1, idea: 'type', ask: 'Why did the igloo hold so much more snow than the fort?', a: 'Its curve spreads the load around it',
          errs: [['Its snow was stronger', 'Same blocks, same thickness', 0], ['Fresh snow slid off the dome', 'It held until it caved in', 2]],
          assume: ['Both teams packed their blocks the same way', ['The igloo used thicker blocks', 'Both used 20 cm blocks'], ['A heavier structure is always stronger', 'Shape matters, not just mass']],
          steps: [['same material', 'both used the same 20 cm snow blocks'], ['the shape', 'the curved dome spreads the load along its surface'], ['the data', 'dome ' + big + ' kg vs flat roof ' + small + ' kg']],
          explain: ['Both used the same 20 cm blocks, but the dome’s curve spreads the load around its whole surface, so it held ' + big + ' kg while the flat roof held ' + small + ' kg.',
            ['The igloo held more, because igloos are strong.', 'Say what the shape does'],
            ['The igloo held more because Team 1 packed harder, stronger snow, so the material, not the shape, carried the extra weight of the ' + big + ' kg.', 'Same blocks; shape made the difference']],
          pic: { k: 'chart', cats: ['Igloo dome', 'Flat-roofed fort'], series: [{ t: 'kg', k: 'L', v: [big, small], f: v => v + ' kg' }], y: 'fresh snow held (kg)', hl: [0] } }
      ]
    };
  }
  function stLoads() {
    const dead = rnd(8, 11) * 100, crowd = rnd(10, 18) * 10, gust = rnd(7, 9) * 10 + 5;
    return {
      p: [S('A footbridge for walkers and cyclists crosses the Bow River in Calgary.', '*'),
        TB(['Load on the bridge', 'Size', 'How it acts'], [[['Steel and glass', dead + ' t', 'always, straight down'], 'B'], [['Canada Day crowd', crowd + ' t', 'a few hours, down'], 'aB'], [['Chinook gusts', 'up to ' + gust + ' km/h', 'sideways, changing'], 'b']]),
        S('People come and go, so the crowd’s weight changes through the day.', 'a'),
        S('The bridge is painted bright red.'),
        S('Each chinook gust pushes on the side of the bridge, and the gusts change direction every few seconds.', 'b'),
        S('Its deck has a lane for bikes and a lane for walkers.'),
        S('The engineers must plan for every load the bridge will ever face.', '*')],
      parts: [
        { lvl: 'ap', code: '7-4-02', sec: 2, idea: 'load', ask: 'What kind of load is the Canada Day crowd?', a: 'A live load: it comes and goes',
          errs: [['A dead load: it is very heavy', 'Dead load is the bridge itself', 1], ['A dynamic load: it is large', 'Size doesn’t make it dynamic', 1]],
          steps: [['the crowd', 'people come and go through the day'], ['the load', 'the weight the bridge carries: a live load']],
          pic: { k: 'scene', cards: [cd(0, 0, '👥', 'crowd: ' + crowd + ' t'), cd(1, 0, '🌉', '?', { q: true, d: 'live load' })], arrows: [{ a: 0, b: 1, t: 'comes and goes', k: 'G', s: 0 }] } },
        { lvl: 'an', code: '7-4-02', sec: 2, idea: 'load', ask: 'Which load is hardest for the engineers to design for?', a: 'The gusts: they change direction',
          errs: [['The crowd: it can be ' + crowd + ' t', 'Size isn’t the danger here', 1], ['The steel: it weighs the most', 'It never changes; easy to plan', 0]],
          assume: ['The bridge must stand for many years', ['The heaviest load is always the worst', 'Changing loads are harder'], ['Wind only pushes straight down', 'Gusts push sideways']],
          steps: [['dead load', 'the same ' + dead + ' t, always down: easy to plan'], ['live load', 'the crowd changes in size but pushes down'], ['dynamic load', 'gusts push sideways and keep changing']],
          explain: ['The chinook gusts: the steel and the crowd only push down in ways engineers can plan for, but gusts push sideways and change direction every few seconds.',
            ['The chinook gusts, because wind is dangerous.', 'Say how the gusts act'],
            ['The chinook gusts: a dynamic load is just a heavier live load, so the gusts add more weight pressing down than the crowd, and the bridge needs more steel.', 'Dynamic loads change direction']],
          pic: { k: 'scene', cards: [cd(0, 0, '🔩', 'steel: ' + dead + ' t', { s: 0 }), cd(1, 0, '👥', 'crowd: ' + crowd + ' t', { s: 1 }), cd(2, 0, '💨', '?', { q: true, d: 'gusts: sideways, changing' }), cd(1, 1, '🌉', 'the bridge')],
            arrows: [{ a: 0, b: 3, t: 'down', k: 'M', s: 0 }, { a: 1, b: 3, t: 'down', k: 'G', s: 1 }, { a: 2, b: 3, t: 'sideways', k: 'R', s: 2 }] } }
      ]
    };
  }
  function stMarch() {
    const w1 = rnd(1, 2), w2 = rnd(9, 15);
    return {
      p: [S('A school band crosses a long wooden footbridge in Fish Creek Park in Calgary.', '*'),
        S('Pushed once, the bridge sways back and forth about twice a second: its natural rhythm.', 'b'),
        S('The band members wear green jackets.'),
        S('Marching in step, every player pushes the deck sideways a little at the same moment, again and again.', 'ab'),
        TB(['Sway at the middle', 'Side to side'], [[['People walking out of step', w1 + ' cm'], 'B'], [['Band marching in step, 2 steps a second', w2 + ' cm'], 'b']]),
        S('The park has many bike trails.'),
        S('The band leader decides that next time everyone will walk out of step.', '*')],
      parts: [
        { lvl: 'ap', code: '7-4-02', sec: 2, idea: 'load', ask: 'What kind of load do the marching steps make?', a: 'Dynamic: a repeated, changing push',
          errs: [['Dead: the band’s own weight', 'Dead load is the bridge itself', 1], ['Live: it is just people standing', 'The pushes keep changing', 0]],
          steps: [['the steps', 'each step pushes the deck sideways'], ['the load', 'a push that changes, again and again: dynamic']],
          pic: { k: 'scene', cards: [cd(0, 0, '🥁', 'band in step'), cd(1, 0, '🌉', '?', { q: true, d: 'dynamic load' })], arrows: [{ a: 0, b: 1, t: 'push, push, push', k: 'R', s: 0 }] } },
        { lvl: 'an', code: '7-4-02', sec: 2, ask: 'Why did the bridge sway so much more when the band marched?', a: 'The pushes matched its natural rhythm',
          errs: [['The band is heavier than walkers', 'Timing, not weight, built it up', 1], ['The bridge was weak that day', 'Same bridge, different timing', 2]],
          assume: ['It was the same bridge both times', ['Each step pushes harder in a band', 'Steps push about the same'], ['Sway comes only from the wind', 'The steps caused it']],
          steps: [['natural rhythm', 'the bridge sways about twice a second'], ['in step', '2 pushes a second, timed with that rhythm'], ['resonance', 'small pushes add up: ' + w1 + ' → ' + w2 + ' cm']],
          explain: ['The steps came twice a second, the bridge’s own rhythm, so each small push added to the last sway, like pushing a swing, and the sway grew to ' + w2 + ' cm.',
            ['It swayed more, because marching is bad for bridges.', 'Say how the timing matters'],
            ['It swayed more because a marching band is much heavier than people out for a walk, so its weight bent the wooden deck farther to each side.', 'Timing, not weight, built the sway']],
          pic: { k: 'chart', cats: ['Walking out of step', 'Marching in step'], series: [{ t: 'cm', k: 'R', v: [w1, w2], f: v => v + ' cm' }], y: 'sway (cm)', hl: [1] } }
      ]
    };
  }
  function stBeam() {
    const plain = rnd(40, 60), top = plain + rnd(5, 15), bot = rnd(25, 35) * 10;
    return {
      p: [S('A Grade 7 class in Medicine Hat tests small concrete beams resting on two bricks.', '*'),
        S('They hang a bucket from the middle of each beam and add sand until it cracks.', 'a'),
        S('When a beam bends, its top is squeezed and its bottom is stretched.', 'ab'),
        S('Concrete is strong when squeezed but weak when stretched.', 'ab'),
        S('The beams are painted different colours to tell them apart.'),
        TB(['Beam (all the same size)', 'Load before cracking'], [[['Plain concrete', plain + ' kg'], 'B'], [['Steel rod near the top', top + ' kg'], 'b'], [['Steel rod near the bottom', bot + ' kg'], 'b']]),
        S('Steel is strong when stretched.', 'b'),
        S('The concrete took a week to harden.')],
      parts: [
        { lvl: 'ap', code: '7-4-02', sec: 3, idea: 'beam', ask: 'Where will the plain beam crack first?', a: 'On the bottom, where it is stretched',
          errs: [['On the top, where it is squeezed', 'Concrete is strong when squeezed', 1], ['At the bricks, where it rests', 'It bends most in the middle', 0]],
          steps: [['bending', 'the top is squeezed; the bottom is stretched'], ['weak spot', 'concrete fails when stretched: the bottom']],
          pic: { k: 'scene', cards: [cd(0, .5, '🪣', 'sand in the middle'), cd(1, 0, '🔽', 'top: squeezed', { s: 0 }), cd(1, 1, '💥', '?', { q: true, d: 'bottom: stretched, cracks' })], arrows: [{ a: 0, b: 1, t: 'compression', k: 'L', s: 0 }, { a: 0, b: 2, t: 'tension', k: 'R', s: 1 }] } },
        { lvl: 'an', code: '7-4-02', sec: 3, ask: 'Why did the rod near the bottom help so much more?', a: 'Steel carries the stretch on the bottom',
          errs: [['Any steel rod makes concrete strong', 'The top rod barely helped', 2], ['The rod squeezes the top together', 'It sits on the stretched side', 0]],
          assume: ['The beams are the same size and concrete', ['Top and bottom feel the same force', 'Top squeezes; bottom stretches'], ['Steel is weak when stretched', 'Steel is strong in tension']],
          steps: [['the weak side', 'the bottom is stretched, where concrete is weak'], ['steel', 'strong when stretched, so it carries the tension'], ['the data', 'rod at top ' + top + ' kg; rod at bottom ' + bot + ' kg']],
          explain: ['The bottom of a bent beam is stretched, and concrete is weak there. Steel is strong in tension, so a rod at the bottom carries the stretch: ' + bot + ' kg vs ' + top + ' kg.',
            ['The bottom rod helped more, because steel makes concrete stronger.', 'Say why the bottom matters'],
            ['The bottom rod helped more because the bottom of a bent beam is squeezed the hardest, and steel is the best material for being squeezed.', 'The bottom is stretched, not squeezed']],
          pic: { k: 'chart', cats: ['Plain', 'Rod at the top', 'Rod at the bottom'], series: [{ t: 'kg', k: 'G', v: [plain, top, bot], f: v => v + ' kg' }], y: 'load before cracking (kg)', hl: [2] } }
      ]
    };
  }
  function stLift() {
    const r = rnd(20, 30) * 10, t = rnd(4, 8) * 10;
    return {
      p: [S('A chairlift at Marmot Basin near Jasper carries skiers up the mountain.', '*'),
        S('A steel haul rope loops from the bottom to the top, pulled tight by a heavy weight.', 'B'),
        S('Tall steel towers hold the rope up, and the rope presses straight down on top of each one.', 'ab'),
        S('The lift runs from December to May.'),
        TB(['Part', 'Load on it', 'Made of'], [[['Haul rope', 'pulled at both ends: ' + r + ' kN', 'steel cable'], 'B'], [['Each tower', 'pressed down from above: ' + t + ' kN', 'steel posts'], 'ab']]),
        S('A visitor asks, “Cable is so strong. Why not hold the rope up with steel cables instead of towers?”', 'b'),
        S('Cable resists being pulled, but it goes slack when it is pushed.', 'b'),
        S('Each chair seats four riders.')],
      parts: [
        { lvl: 'ap', code: '7-4-02', sec: 3, idea: 'force', ask: 'What internal force acts in each tower?', a: 'Compression: it is squeezed',
          errs: [['Tension: it is pulled apart', 'The rope presses down on it', 0], ['Torsion: it is twisted', 'Nothing twists the tower', 1]],
          steps: [['the load', 'the rope presses down on top of the tower'], ['the force', 'the ground pushes back up: it is squeezed']],
          pic: { k: 'scene', cards: [cd(0, 0, '🚡', 'haul rope'), cd(1, .5, '🗼', '?', { q: true, d: 'compression: squeezed' }), cd(0, 1, '⛰️', 'ground', { s: 1 })], arrows: [{ a: 0, b: 1, t: 'presses down', k: 'R', s: 0 }, { a: 2, b: 1, t: 'pushes up', k: 'R', s: 1 }] } },
        { lvl: 'an', code: '7-4-05', sec: 6, ask: 'Could steel cables do the towers’ job?', a: 'No: cable can’t resist being squeezed',
          errs: [['Yes: cable is very strong', 'Strong when pulled only', 1], ['Yes: cables weigh less', 'Weight isn’t the problem', 2]],
          assume: ['The towers must hold the rope up from below', ['Strong when pulled means strong when pushed', 'Each material has its strengths'], ['The towers are being stretched', 'The rope presses down']],
          steps: [['the tower', 'each tower is squeezed: compression'], ['cable', 'strong when pulled, but goes slack when pushed'], ['conclusion', 'a tower needs a material that resists squeezing']],
          explain: ['No: each tower is squeezed by the rope pressing down, so it is in compression. Cable is strong in tension but goes slack when pushed, so it can’t hold the rope up.',
            ['No, towers are better than cables for this.', 'Name the force in the tower'],
            ['No: each tower is being stretched by the rope pulling on it, and steel cable stretches too easily, so the cables would sag under the rope.', 'The towers are squeezed, not stretched']],
          pic: { k: 'scene', cards: [cd(0, 0, '🗼', 'tower: squeezed', { s: 0 }), cd(1, 0, '➰', 'cable: pulled only', { s: 1 }), cd(2, 0, '❌', '?', { q: true, d: 'cable goes slack' })], arrows: [{ a: 1, b: 2, t: 'pushed', k: 'R', s: 1 }] } }
      ]
    };
  }
  function stCrane() {
    const cw = rnd(14, 20), L10 = rnd(10, 12), L30 = rnd(30, 40) / 10, L50 = rnd(15, 22) / 10;
    return {
      p: [S('A tower crane lifts steel beams for a new apartment building in downtown Edmonton.', '*'),
        S('Its long arm reaches out on one side. A short arm on the other side holds ' + cw + ' t of concrete blocks.', 'a'),
        S('The crane operator climbs a ladder to the cab each morning.'),
        S('If the centre of gravity of the crane and its load moves past the edge of its base, the crane tips.', 'ab'),
        TB(['Load chart', 'Heaviest safe load'], [[['10 m out on the arm', L10 + ' t'], 'b'], [['30 m out', L30 + ' t'], 'B'], [['50 m out (the end)', L50 + ' t'], 'b']]),
        S('The crane is painted bright yellow.'),
        S('Its base is bolted to a concrete pad.', '*')],
      parts: [
        { lvl: 'ap', code: '7-4-03', sec: 4, idea: 'stab', ask: 'Why does the short arm hold heavy concrete blocks?', a: 'To keep the CoG over the base',
          errs: [['To lift loads on that side too', 'Loads hang from the long arm', 0], ['To make the crane heavier overall', 'Where the weight sits matters', 1]],
          steps: [['the load', 'a beam on the long arm pulls the CoG out'], ['counterweight', 'blocks on the short arm pull it back over the base']],
          pic: { k: 'scene', cards: [cd(0, 0, '🧱', 'blocks: ' + cw + ' t', { s: 1 }), cd(1, 0, '🏗️', '?', { q: true, d: 'CoG stays over the base' }), cd(2, 0, '🔩', 'steel beam')], arrows: [{ a: 2, b: 1, t: 'pulls out', k: 'R', s: 0 }, { a: 0, b: 1, t: 'pulls back', k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-4-03', sec: 4, ask: 'Why can the crane lift less at the end of its arm?', a: 'A far load moves the CoG farther out',
          errs: [['The arm is weaker at the end', 'Follow the centre of gravity', 1], ['The cable is too short there', 'Same cable all along the arm', 0]],
          assume: ['The counterweight stays the same', ['A crane this heavy can’t tip over', 'The CoG can leave the base'], ['A load weighs more far out', 'Same load, a longer reach']],
          steps: [['far out', 'the same load pulls the CoG farther out'], ['the limit', 'past the base edge, the crane tips'], ['the chart', '10 m: ' + L10 + ' t; 50 m: only ' + L50 + ' t']],
          explain: ['A load far out on the arm pulls the centre of gravity farther toward the edge of the base, so only ' + L50 + ' t is safe at 50 m, but ' + L10 + ' t is safe at 10 m.',
            ['It lifts less at the end because the end is far away.', 'Use the centre of gravity'],
            ['It lifts less at the end because the arm bends there, but the ' + cw + ' t of blocks make the crane bottom-heavy, and a bottom-heavy crane can never tip.', 'Where the CoG sits decides it']],
          pic: { k: 'chart', cats: ['10 m out', '30 m out', '50 m out'], series: [{ t: 't', k: 'G', v: [L10, L30, L50], f: v => v + ' t' }], y: 'heaviest safe load (t)', hl: [2] } }
      ]
    };
  }
  function stShelf() {
    const n = pick(NAMES), e = rnd(10, 13), lo = e + rnd(5, 8), hi = rnd(4, 6), hp = hi + rnd(2, 3);
    return {
      p: [S('A class in Grande Prairie tests how far a tall bookshelf can tilt before it tips over.', '*'),
        S('They tilt the same shelf slowly forward each time, with heavy books in different places.', 'ab'),
        TB(['Same bookshelf', 'Tilt before tipping'], [[['Empty', e + '°'], 'bC'], [['Heavy books on the bottom shelf', lo + '°'], 'aC'], [['Heavy books on the top shelf', hi + '°'], 'bC'], [['Books on top + a 10 kg plate on the bottom', hp + '°'], 'bc']]),
        S('The shelf is made of pine boards.'),
        S(n + ' says, “A heavy plate on the bottom means it can’t tip, whatever is on top.”', 'b'),
        S('The class has 28 students.'),
        S('Next, the class must pick the safest way to set up the loaded shelf.', 'c')],
      parts: [
        { lvl: 'ap', code: '7-4-03', sec: 4, idea: 'stab', ask: 'Why is the shelf steadiest with heavy books on the bottom?', a: 'Its centre of gravity is lowest',
          errs: [['The books grip the floor', 'Follow the centre of gravity', 1], ['Its base is wider then', 'Same shelf, same base', 0]],
          steps: [['books low', 'the heavy mass sits near the floor'], ['low CoG', 'it must tilt farther to leave the base: ' + lo + '°']],
          pic: { k: 'chart', cats: ['Empty', 'Books low', 'Books high', 'High + plate'], series: [{ t: '°', k: 'L', v: [e, lo, hi, hp], f: v => v + '°' }], y: 'tilt before tipping (°)', hl: [1] } },
        { lvl: 'an', code: '7-4-03', sec: 4, ask: 'Is ' + n + ' right about the heavy plate?', a: 'No: it still tipped at ' + hp + '°',
          errs: [['Yes: a heavy bottom is always stable', 'The data says it tipped', 2], ['Yes: the plate widens the base', 'It sits inside the base', 0]],
          assume: ['The shelf was tilted the same way each time', ['Weight at the bottom beats weight on top', 'Where the CoG sits decides'], ['The plate made the base wider', 'It sits inside the base']],
          steps: [['the plate', 'it lowers the CoG a little: tilt ' + hi + '° → ' + hp + '°'], ['still high', 'the books on top keep the CoG high'], ['so', 'it still tips sooner than the empty shelf (' + e + '°)']],
          pic: { k: 'chart', cats: ['Empty', 'Books low', 'Books high', 'High + plate'], series: [{ t: '°', k: 'L', v: [e, lo, hi, hp], f: v => v + '°' }], y: 'tilt before tipping (°)', hl: [3] } },
        { lvl: 'an', code: '7-4-05', sec: 4, ask: 'Which change makes the loaded shelf safest?', a: 'Heavy books low, and wider feet',
          errs: [['A taller shelf with more room', 'Taller raises the CoG', 0], ['The plate, with books kept on top', 'That one tipped at ' + hp + '°', 2]],
          steps: [['lower', 'move the heavy books to the bottom'], ['wider', 'wider feet make a bigger base'], ['result', 'the CoG stays over the base much longer']],
          explain: ['Heavy books low and wider feet: a lower centre of gravity and a wider base mean the shelf must tilt much farther before its CoG moves outside the base.',
            ['Heavy books low and wider feet, because that is safer.', 'Use the centre of gravity'],
            ['Heavy books low and wider feet: the heavier the bottom of a shelf is, the more stable it always gets, no matter where its centre of gravity ends up.', 'Where the CoG sits decides']],
          pic: { k: 'scene', cards: [cd(0, 0, '📚', 'books low', { s: 0 }), cd(2, 0, '🦶', 'wider feet', { s: 1 }), cd(1, 1, '🗄️', '?', { q: true, d: 'CoG stays over the base' })], arrows: [{ a: 0, b: 2, t: 'lower CoG', k: 'L', s: 0 }, { a: 1, b: 2, t: 'bigger base', k: 'N', s: 1 }] } }
      ]
    };
  }
  function stTruss() {
    const sq = rnd(2, 3), tr = rnd(9, 12), so = rnd(13, 16), pg = v => Math.round(v * 1000 / 40), pb = Math.round(so * 1000 / 120);
    return {
      p: [S('A Grade 7 class in Lethbridge builds model bridges from craft sticks and glue.', '*'),
        S('Each bridge spans the same 30 cm gap, and sand is added until it fails.', 'b'),
        TB(['Bridge', 'Mass of sticks', 'Load held'], [[['Square panels', '40 g', sq + ' kg'], 'aB'], [['Triangle truss', '40 g', tr + ' kg'], 'b'], [['Solid block of glued sticks', '120 g', so + ' kg'], 'b']]),
        S('Under the load, the squares in the first bridge leaned into diamond shapes and it folded.', 'a'),
        S('The glue dries clear overnight.'),
        S('A box of 1000 sticks costs $4.'),
        S('The class wants the design that holds the most for the least material.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-4-03', sec: 4, idea: 'tri', ask: 'Why did the bridge with square panels fold?', a: 'A square can be pushed out of shape',
          errs: [['Its sticks were too weak', 'The truss used the same sticks', 1], ['It was too heavy', 'Same mass as the truss', 0]],
          steps: [['the failure', 'the squares leaned into diamonds'], ['triangles', 'a triangle can’t change shape; a square can']],
          pic: { k: 'scene', cards: [cd(0, 0, '⬜', 'square: folds', { s: 0 }), cd(1, 0, '🔺', '?', { q: true, d: 'triangle: keeps its shape' })], arrows: [{ a: 0, b: 1, t: 'compare', k: 'M', dash: true, s: 1 }] } },
        { lvl: 'an', code: '7-4-05', sec: 6, ask: 'Which bridge is the best design for the class’s goal?', a: 'The truss: the most load per gram',
          errs: [['The solid block: it held the most', 'Compare the load per gram', 2], ['The square panels: they’re simple', 'It held the least', 1]],
          assume: ['Each bridge was tested the same way', ['More material always means stronger', 'Shape matters as much'], ['Only the biggest load counts', 'The goal is less material']],
          steps: [['the goal', 'the most load for the least material'], ['per gram', 'truss ' + pg(tr) + ' g per g; block ' + pb + ' g per g'], ['result', 'the truss does far more with its sticks']],
          explain: ['The truss: it held ' + tr + ' kg with only 40 g of sticks, about ' + pg(tr) + ' g per gram, while the solid block used three times the sticks to hold ' + so + ' kg.',
            ['The truss, because triangles are the best shape.', 'Use the load per gram'],
            ['The truss: the triangles make each stick itself stronger, so a stick in the truss can hold much more than the same stick glued into the solid block.', 'Shape helps; sticks stay the same']],
          pic: { k: 'chart', cats: ['Square panels', 'Triangle truss', 'Solid block'], series: [{ t: 'g per g', k: 'N', v: [pg(sq), pg(tr), pb] }], y: 'g held per g of sticks', hl: [1] } }
      ]
    };
  }
  function stBarrow() {
    const MA = pick([3, 4]), E = pick([150, 160, 180, 200]), L = E * MA, lr = rnd(15, 20), hr = lr * MA;
    return {
      p: [S('At a community garden in Lethbridge, a student moves soil in a wheelbarrow.', '*'),
        S('The wheel is the fulcrum, the soil sits in the middle, and the student lifts the handles.', 'a'),
        TB(['Wheelbarrow test', 'Force', 'How far it moves'], [[['Soil (load)', L + ' N', 'up ' + lr + ' cm'], 'ab'], [['Lift at the handles (effort)', E + ' N', 'up ' + hr + ' cm'], 'ab']]),
        S('The wheelbarrow’s tray is green plastic.'),
        S('Tomatoes and beans grow in the garden beds.'),
        S('A friend says, “The wheelbarrow gives you free energy: you lift ' + L + ' N with only ' + E + ' N!”', 'b')],
      parts: [
        { lvl: 'ap', code: '7-4-04', sec: 5, idea: 'mach', ask: 'What is the wheelbarrow’s mechanical advantage?', a: 'MA = ' + MA,
          errs: [['MA = 1/' + MA, 'Divide load by effort', 1], ['MA = ' + (L - E), 'Divide; don’t subtract', 1]],
          steps: [['the rule', 'MA = load force ÷ effort force'], ['calculate', L + ' N ÷ ' + E + ' N = ' + MA]],
          pic: { k: 'scene', cards: [cd(0, 0, '💪', 'effort: ' + E + ' N'), cd(1, 0, '🪨', 'load: ' + L + ' N'), cd(.5, 1, '✖️', '?', { q: true, d: 'MA = ' + MA })], arrows: [{ a: 0, b: 2, k: 'R', s: 1 }, { a: 1, b: 2, k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-4-04', sec: 5, ask: 'Is the friend right about free energy?', a: 'No: the hands move ' + MA + '× as far',
          errs: [['Yes: more force comes out', 'Force, not energy, is multiplied', 2], ['Yes: the wheel adds energy', 'The wheel is just the fulcrum', 0]],
          assume: ['Friction is small enough to ignore', ['Machines can create energy', 'Energy is conserved'], ['Effort and load move the same distance', 'Check the distances']],
          steps: [['force', 'the effort is ' + MA + '× smaller: ' + E + ' N'], ['distance', 'the hands move ' + MA + '× as far: ' + hr + ' cm vs ' + lr + ' cm'], ['energy', 'force × distance is the same: no free energy']],
          explain: ['No: the effort is ' + MA + ' times smaller, but the hands move ' + MA + ' times as far (' + hr + ' cm vs ' + lr + ' cm), so force × distance, the energy, is the same.',
            ['No, because nothing can give you free energy.', 'Use the distances in the table'],
            ['No: the wheelbarrow does make extra energy, but friction in the wheel uses all of it up, so in the end you get out what you put in.', 'Machines never create energy']],
          pic: { k: 'chart', cats: ['Hands (effort)', 'Soil (load)'], series: [{ t: 'cm', k: 'L', v: [hr, lr], f: v => v + ' cm' }], y: 'distance moved (cm)', hl: [0] } }
      ]
    };
  }
  function stRamp() {
    const W = pick([840, 960, 1080]);
    return {
      p: [S('A community hall in Red Deer needs a ramp up to its front door, 0.5 m above the sidewalk.', 'ab'),
        S('A wheelchair and its rider weigh ' + W + ' N together.', 'b'),
        TB(['Plan', 'Ramp length', 'Rise'], [[['Ramp A', '3 m', '0.5 m'], 'B'], [['Ramp B', '6 m', '0.5 m'], 'ab']]),
        S('Ramp B needs a turn halfway up to fit beside the steps.'),
        S('The hall hosts a pancake breakfast every Sunday.'),
        S('The town wants to know how hard a helper must push a wheelchair up each ramp.', '*')],
      parts: [
        { lvl: 'ap', code: '7-4-04', sec: 5, idea: 'mach', ask: 'What is the mechanical advantage of ramp B?', a: 'MA = 12',
          errs: [['MA = 6', 'That is ramp A’s MA', 1], ['MA = 3', 'Divide length by height', 0]],
          steps: [['the rule', 'MA = ramp length ÷ height'], ['ramp B', '6 m ÷ 0.5 m = 12']],
          pic: { k: 'scene', cards: [cd(0, 0, '📏', 'length: 6 m'), cd(1, 0, '📐', 'rise: 0.5 m'), cd(.5, 1, '✖️', '?', { q: true, d: 'MA = 12' })], arrows: [{ a: 0, b: 2, t: '÷', k: 'G', s: 1 }, { a: 1, b: 2, k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-4-04', sec: 5, ask: 'About how hard must a helper push up ramp B?', a: 'About ' + W / 12 + ' N, but for 6 m',
          errs: [['About ' + W / 6 + ' N', 'That is ramp A’s push', 1], ['About ' + W + ' N', 'The ramp cuts the force', 1]],
          assume: ['Friction is small enough to ignore', ['A longer ramp needs a bigger push', 'Longer means a smaller push'], ['The push is the same on both ramps', 'Their MAs are different']],
          steps: [['MA', 'ramp B has an MA of 12'], ['the push', W + ' N ÷ 12 = ' + W / 12 + ' N'], ['trade-off', 'a smaller push, but for 6 m to rise 0.5 m']],
          explain: ['About ' + W / 12 + ' N: ramp B has an MA of 12, so the push is ' + W + ' N ÷ 12. The trade-off is distance: the helper pushes for 6 m to rise only 0.5 m.',
            ['About ' + W / 12 + ' N, because a longer ramp is easier.', 'Use the mechanical advantage'],
            ['About ' + W / 12 + ' N: the long ramp makes the job take less energy overall, because the gentle slope does part of the work for the helper.', 'Same energy, spread over more distance']],
          pic: { k: 'chart', cats: ['Lift straight up', 'Ramp A', 'Ramp B'], series: [{ t: 'N', k: 'R', v: [W, W / 6, W / 12], f: v => v + ' N' }], y: 'push needed (N)', hl: [2] } }
      ]
    };
  }
  function stPulley() {
    const W = pick([400, 480, 560, 640]), H = pick([3, 4]);
    return {
      p: [S('On a farm near Camrose, hay bales are lifted into a barn loft ' + H + ' m above the floor.', 'b'),
        S('Each bale weighs ' + W + ' N.', 'ab'),
        TB(['Pulley', 'Rope segments holding the bale'], [[['A: one fixed pulley at the top of the door', '1'], 'a'], [['B: a block and tackle', '4'], 'b']]),
        S('With pulley A, the farmer pulls the rope down to lift the bale up.', 'a'),
        S('The barn is painted red with white trim.'),
        S('The farm grows barley and canola.'),
        S('The farmer’s grandson wants to try pulley B.', '*')],
      parts: [
        { lvl: 'ap', code: '7-4-04', sec: 5, idea: 'mach', ask: 'Pulley A has an MA of 1. Why use it at all?', a: 'It changes the direction of the pull',
          errs: [['It halves the force needed', 'A fixed pulley’s MA is 1', 0], ['It adds energy to the lift', 'Machines never create energy', 1]],
          steps: [['MA = 1', 'the farmer still pulls with ' + W + ' N'], ['direction', 'pulling down, with body weight, beats lifting up']],
          pic: { k: 'scene', cards: [cd(0, 0, '💪', 'pull down: ' + W + ' N'), cd(1, 0, '⚙️', 'fixed pulley'), cd(2, 0, '🌾', '?', { q: true, d: 'the bale goes up' })], arrows: [{ a: 0, b: 1, t: 'down', k: 'L', s: 0 }, { a: 1, b: 2, t: 'up', k: 'N', s: 1 }] } },
        { lvl: 'an', code: '7-4-04', sec: 5, ask: 'With pulley B, what pull lifts a bale, and how much rope?', a: W / 4 + ' N, pulling ' + 4 * H + ' m of rope',
          errs: [[W / 4 + ' N, pulling ' + H + ' m of rope', '4 segments: pull 4× as far', 2], [W / 2 + ' N, pulling ' + 2 * H + ' m of rope', 'Count all 4 segments', 0]],
          assume: ['The pulleys and rope weigh very little', ['A bigger MA saves energy', 'Same energy, more rope'], ['Every pulley has an MA of 2', 'Count the rope segments']],
          steps: [['count', '4 rope segments hold the bale: MA = 4'], ['force', W + ' N ÷ 4 = ' + W / 4 + ' N'], ['distance', 'pull 4 × ' + H + ' m = ' + 4 * H + ' m of rope']],
          explain: [W / 4 + ' N and ' + 4 * H + ' m of rope: 4 segments share the bale, so the MA is 4 and the pull is ' + W + ' ÷ 4, but each segment shortens, so you pull 4 times as far.',
            [W / 4 + ' N and ' + 4 * H + ' m of rope, because a block and tackle is easier.', 'Count the rope segments'],
            [W / 4 + ' N and ' + 4 * H + ' m of rope: the pulleys store energy as the rope runs through them and add it back, so the bale needs a quarter of the pull.', 'Pulleys store no energy']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌾', 'bale: ' + W + ' N'), cd(1, 0, '⚙️', 'MA = 4', { s: 0 }), cd(2, 0, '💪', '?', { q: true, d: W / 4 + ' N, ' + 4 * H + ' m of rope' })], arrows: [{ a: 0, b: 1, k: 'G', s: 0 }, { a: 1, b: 2, t: '÷ 4', k: 'R', s: 1 }] } }
      ]
    };
  }
  function stPier() {
    const cc = rnd(7, 10) * 1000, cs = rnd(28, 35) * 1000, cw = rnd(4, 6) * 1000;
    return {
      p: [S('The town of Hinton is building a footbridge over a creek.', '*'),
        S('Two piers will stand in the creek bed, and the deck will press straight down on each one.', 'ab'),
        TB(['Material', 'Strong when…', 'Cost per pier'], [[['Concrete', 'squeezed (weak when stretched)', '$' + nf(cc)], 'b'], [['Steel', 'squeezed or stretched', '$' + nf(cs)], 'b'], [['Wood', 'both, along the grain; rots when wet', '$' + nf(cw)], 'b']]),
        S('The creek floods every spring, so the piers are often wet.', 'b'),
        S('Hinton is on the Yellowhead Highway.'),
        S('The deck will be painted green.'),
        S('The town has a small budget.', 'b')],
      parts: [
        { lvl: 'ap', code: '7-4-05', sec: 6, idea: 'mat', ask: 'Which property matters most for a pier?', a: 'Strength when squeezed',
          errs: [['Hardness: resisting scratches', 'Scratches won’t bring it down', 1], ['Flexibility: bending easily', 'A pier must not bend', 1]],
          steps: [['the load', 'the deck presses straight down on each pier'], ['the property', 'it must resist squeezing: compressive strength']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌉', 'the deck'), cd(1, 0, '🏛️', '?', { q: true, d: 'resists squeezing' })], arrows: [{ a: 0, b: 1, t: 'presses down', k: 'R', s: 0 }] } },
        { lvl: 'an', code: '7-4-05', sec: 6, ask: 'Which material is the best choice for the piers?', a: 'Concrete',
          errs: [['Steel: it is the strongest', 'Concrete is strong enough, cheaper', 2], ['Wood: it is the cheapest', 'It rots in the wet creek', 1]],
          assume: ['The piers are only ever squeezed', ['The strongest material is always best', 'Cost and water matter too'], ['The piers will stay dry', 'The creek floods every spring']],
          steps: [['the force', 'piers are squeezed: concrete is strong there'], ['the site', 'wet every spring: wood would rot'], ['the cost', 'concrete $' + nf(cc) + ' vs steel $' + nf(cs)]],
          explain: ['Concrete: a pier is squeezed, and concrete is strong in compression. It costs far less than steel, and unlike wood it won’t rot in the wet creek bed.',
            ['Concrete, because bridges are usually made of concrete.', 'Match the material to the force'],
            ['Concrete: it is strong under every kind of force, squeezing and stretching alike, so it is the best material for any part of a bridge.', 'Concrete is weak when stretched']],
          pic: { k: 'chart', cats: ['Concrete', 'Steel', 'Wood'], series: [{ t: '$', k: 'G', v: [cc, cs, cw], f: v => '$' + nf(v) }], y: 'cost per pier ($)', hl: [0] } }
      ]
    };
  }

  /* ============ 7-5 · Planet Earth ============ */
  function earDrill() {
    const well = rnd(4, 6), cr = rnd(38, 45);
    return {
      p: [S('An oil company near Grande Prairie drills a well ' + well + ' km straight down.', 'a'),
        S('No one can see deeper, so scientists study earthquake waves that pass through Earth.', '*'),
        TB(['Layer', 'Starts at', 'Made of'], [[['Crust', '0 km', 'rock'], 'A'], [['Mantle', cr + ' km', 'rock that flows very slowly'], 'a'], [['Outer core', '2900 km', 'iron and nickel'], 'bc'], [['Inner core', '5100 km', 'iron and nickel'], 'c']]),
        S('S-waves can travel through solids but not through liquids.', 'b'),
        S('S-waves from big earthquakes stop when they reach 2900 km down.', 'b'),
        S('The drill bit is about 20 cm across.'),
        S('The inner core is hotter than the outer core, but the weight of all the layers above presses on it.', 'c'),
        S('The well took two months to drill.')],
      parts: [
        { lvl: 'ap', code: '7-5-01', sec: 1, idea: 'layer', ask: 'Which layer did the ' + well + ' km well reach?', a: 'Only the crust',
          errs: [['The mantle: it went very deep', 'The mantle starts at ' + cr + ' km', 1], ['The outer core', 'That starts at 2900 km', 1]],
          steps: [['the well', well + ' km straight down'], ['the layers', 'the crust goes down to ' + cr + ' km, so it stays there']],
          pic: { k: 'layers', bands: [{ i: '🛢️', t: 'crust', q: true, d: 'crust: well ends at ' + well + ' km', k: 'Y' }, { t: 'mantle: from ' + cr + ' km', k: 'R' }, { t: 'outer core: from 2900 km', k: 'G' }, { t: 'inner core: from 5100 km', k: 'Y' }] } },
        { lvl: 'an', code: '7-5-01', sec: 1, ask: 'How do scientists know the outer core is liquid?', a: 'S-waves can’t pass through it',
          errs: [['Drills have reached it', 'No well gets past the crust', 1], ['It is the hottest layer', 'The inner core is hotter', 2]],
          assume: ['Nothing else blocks S-waves at 2900 km', ['Scientists have seen the core', 'No one has been there'], ['Liquids carry S-waves well', 'S-waves can’t cross liquids']],
          steps: [['the wave', 'S-waves cross solids, not liquids'], ['the data', 'they stop at 2900 km, the top of the outer core'], ['conclusion', 'so the outer core must be liquid']],
          pic: { k: 'layers', bands: [{ t: 'crust and mantle: S-waves pass', k: 'N' }, { t: 'outer core', q: true, d: 'outer core: S-waves stop, liquid', k: 'Y' }, { t: 'inner core', k: 'M' }] } },
        { lvl: 'an', code: '7-5-01', sec: 1, ask: 'Why is the inner core solid if it is hotter than the outer core?', a: 'Huge pressure packs it solid',
          errs: [['It is made of rock, not metal', 'Both cores are iron and nickel', 0], ['It is cooler than the outer core', 'The passage says it is hotter', 0]],
          steps: [['temperature', 'the inner core is hotter than the outer core'], ['pressure', 'the weight of every layer above squeezes it'], ['result', 'the pressure keeps its iron and nickel solid']],
          explain: ['It is hotter, but the weight of every layer above presses on it so hard that its iron and nickel are packed into a solid.',
            ['It is solid, because the inner core is the centre of Earth.', 'Say what makes it solid'],
            ['It is solid because the inner core is made of rock, and rock stays solid at any temperature, while the outer core is metal that melts.', 'Both cores are iron and nickel']],
          pic: { k: 'scene', cards: [cd(1, 0, '⬇️', 'weight of layers above', { s: 1 }), cd(0, 1, '🔥', 'hotter than outer core', { s: 0 }), cd(1, 1, '⚪', '?', { q: true, d: 'pressure: solid' })], arrows: [{ a: 0, b: 2, t: 'squeezes', k: 'R', s: 1 }] } }
      ]
    };
  }
  function earRocks() {
    const g = rnd(4, 9);
    return {
      p: [S('On a field trip near Drumheller, a class collects three rocks.', '*'),
        TB(['Rock', 'What it looks like'], [[['A', 'sand grains cemented in layers, with a clam shell'], 'a'], [['B (granite)', 'pink and grey crystals, about ' + g + ' mm'], 'bC'], [['C (basalt)', 'dark, crystals too small to see'], 'b']]),
        S('Granite and basalt both form when melted rock cools.', 'b'),
        S('The trip took about two hours by bus.'),
        S('Rain and frost slowly break granite into sand grains.', 'c'),
        S('Rivers carry sand to lakes and seas, where it settles in layers and gets buried.', 'c'),
        S('Rock C weighs about 300 g.')],
      parts: [
        { lvl: 'ap', code: '7-5-02', sec: 2, idea: 'rock', ask: 'What type of rock is Rock A?', a: 'Sedimentary',
          errs: [['Igneous', 'It isn’t cooled melted rock', 1], ['Metamorphic', 'No heat or pressure changed it', 1]],
          steps: [['the clues', 'sand grains cemented in layers, with a shell'], ['the type', 'layers of rock bits: sedimentary']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐚', 'sand in layers, a shell'), cd(1, 0, '🪨', '?', { q: true, d: 'sedimentary' })], arrows: [{ a: 0, b: 1, t: 'cemented', k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-5-02', sec: 2, idea: 'crys', ask: 'Which rock cooled faster, B or C?', a: 'C: its crystals are too small to see',
          errs: [['B: its crystals are bigger', 'Big crystals need slow cooling', 0], ['They cooled at the same speed', 'Their crystal sizes differ', 1]],
          assume: ['Nothing broke the crystals after cooling', ['Big crystals mean fast cooling', 'Slow cooling grows big crystals'], ['Basalt has no crystals at all', 'They are just very small']],
          steps: [['Rock B', g + ' mm crystals: it cooled slowly'], ['Rock C', 'tiny crystals: it cooled fast'], ['compare', 'C cooled faster']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐢', 'B: ' + g + ' mm crystals, slow', { s: 0 }), cd(1, 0, '⚡', '?', { q: true, d: 'C: tiny crystals, fast' })] } },
        { lvl: 'an', code: '7-5-02', sec: 2, idea: 'cycle', ask: 'Could Rock B ever become a rock like Rock A?', a: 'Yes: broken down, moved, buried',
          errs: [['No: igneous rock stays igneous', 'Any rock can change type', 0], ['Yes, but only by melting', 'Melting makes igneous rock', 1]],
          steps: [['weathering', 'rain and frost break granite into sand'], ['erosion', 'rivers carry the sand to a lake or sea'], ['new rock', 'buried layers are cemented into sandstone']],
          explain: ['Yes: rain and frost break the granite into sand, rivers carry the sand to a sea, and the buried layers get cemented into sedimentary rock like A.',
            ['Yes, because rocks can change in the rock cycle.', 'Name each step of the change'],
            ['Yes: the granite has to melt first, and when the melted rock cools in flat layers on the sea floor, it turns into sedimentary rock like A.', 'Melting makes igneous, not sedimentary']],
          pic: { k: 'scene', cards: [cd(0, 0, '🪨', 'granite (B)'), cd(1, 0, '⏳', 'sand grains', { s: 0 }), cd(2, 0, '🌊', 'layers in a sea', { s: 1 }), cd(3, 0, '🧱', '?', { q: true, d: 'sandstone, like A' })],
            arrows: [{ a: 0, b: 1, t: 'weathered', k: 'L', s: 0 }, { a: 1, b: 2, t: 'carried', k: 'L', s: 1 }, { a: 2, b: 3, t: 'cemented', k: 'G', s: 2 }] } }
      ]
    };
  }
  function earVolc() {
    const sa = rnd(4, 8), sb = rnd(25, 35), d = rnd(12, 20);
    return {
      p: [S('A geology club compares two volcanoes.', '*'),
        TB(['Volcano', 'Slope', 'Lava', 'Eruptions'], [[['A, on Hawaiʻi', 'gentle, ' + sa + '°', 'runny, flows far', 'lava pours out quietly'], 'a'], [['B, in Washington State', 'steep, ' + sb + '°', 'thick and sticky', 'blasts of ash and rock'], 'bA']]),
        S('Thick lava traps gas inside until the pressure bursts out.', 'b'),
        S('Both volcanoes are popular with hikers.'),
        S('Each volcano has a town ' + d + ' km away.', 'b'),
        S('People can usually walk away from a slow, runny lava flow.', 'b'),
        S('The club meets every Thursday after school.')],
      parts: [
        { lvl: 'ap', code: '7-5-04', sec: 4, idea: 'volc', ask: 'What type of volcano is A?', a: 'A shield volcano',
          errs: [['A composite volcano', 'Its lava is runny, not thick', 0], ['Not a volcano: it erupts quietly', 'Lava still pours out of it', 0]],
          steps: [['the clues', 'gentle ' + sa + '° slopes, runny lava that flows far'], ['the type', 'wide and gentle: a shield volcano']],
          pic: { k: 'scene', cards: [cd(0, 0, '🫗', 'runny lava, ' + sa + '° slopes'), cd(1, 0, '🌋', '?', { q: true, d: 'shield volcano' })], arrows: [{ a: 0, b: 1, t: 'builds', k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-5-04', sec: 4, ask: 'Which volcano is the bigger danger to its town?', a: 'B: its thick lava blasts out',
          errs: [['A: its lava flows farther', 'Its eruptions are quiet, not blasts', 1], ['Neither: volcanoes are all alike', 'Their eruptions differ a lot', 0]],
          assume: ['Both are as likely to erupt', ['All lava is equally runny', 'Thickness changes the eruption'], ['Ash stays at the volcano', 'Blasts throw ash and rock far']],
          steps: [['volcano A', 'runny lava pours out quietly'], ['volcano B', 'thick lava traps gas until it blasts'], ['danger', 'blasts throw ash and rock ' + d + ' km']],
          explain: ['B: its thick, sticky lava traps gas until it blasts out ash and rock, while A’s runny lava pours out quietly and people can walk away.',
            ['B, because it is the more dangerous kind of volcano.', 'Say what makes it dangerous'],
            ['B: its lava is hotter and runnier than A’s, so it races down the steep slopes and burns everything in its path all the way to the town.', 'Thick lava traps gas; it blasts']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌋', 'A: pours out quietly', { s: 0 }), cd(2, 0, '💥', 'B: blasts ash and rock', { s: 1 }), cd(1, 1, '🏘️', '?', { q: true, d: 'B’s town is in danger' })],
            arrows: [{ a: 0, b: 2, k: 'M', dash: true, x: true, s: 0 }, { a: 1, b: 2, t: d + ' km', k: 'R', s: 2 }] } }
      ]
    };
  }
  function earQuake() {
    const m = pick([3, 4]), d1 = rnd(25, 40) * 10, d2 = rnd(5, 15);
    return {
      p: [S('A seismograph near Hinton records two earthquakes in the Rocky Mountain foothills.', '*'),
        S('On the Richter scale, each step up means about 10 times more energy.', 'a'),
        S('The Mercalli scale rates what people feel and see in one place.', 'b'),
        TB(['Quake', 'Richter', 'Distance from Hinton', 'What people in Hinton noticed'], [[['Quake 1', m + 1, d1 + ' km', 'a few people felt it'], 'ab'], [['Quake 2', m, d2 + ' km', 'dishes fell, walls cracked'], 'ab']]),
        S('The seismograph sits in a quiet basement.'),
        S('Both quakes happened at night.')],
      parts: [
        { lvl: 'ap', code: '7-5-04', sec: 4, idea: 'scale', ask: 'How much more energy did Quake 1 release than Quake 2?', a: 'About 10 times more',
          errs: [['About twice as much', 'Each step is about ×10', 1], ['Less: it did less damage', 'Damage isn’t the energy scale', 0]],
          steps: [['Richter', 'Quake 1: ' + (m + 1) + '; Quake 2: ' + m], ['energy', 'one step up is about 10 times more energy']],
          pic: { k: 'chart', cats: ['Quake 1 (' + (m + 1) + ')', 'Quake 2 (' + m + ')'], series: [{ t: 'energy', k: 'G', v: [10, 1], f: v => v + '×' }], y: 'energy released', hl: [0] } },
        { lvl: 'an', code: '7-5-04', sec: 4, ask: 'Why did the weaker quake do more damage in Hinton?', a: 'It was much closer to Hinton',
          errs: [['Its Richter number was higher', 'Quake 2 had the lower number', 0], ['Hinton’s walls got weaker', 'Same town, same walls', 1]],
          assume: ['Both quakes shook the same kind of ground', ['Higher Richter always means more damage', 'Distance changes the damage'], ['The quakes were in the same spot', 'The distances differ a lot']],
          steps: [['energy', 'Quake 2 released less: ' + m + ' vs ' + (m + 1)], ['distance', d2 + ' km away vs ' + d1 + ' km'], ['effects', 'shaking fades with distance: more damage close by']],
          explain: ['Quake 2 had less energy, but it was only ' + d2 + ' km away instead of ' + d1 + ' km, and shaking fades with distance, so Hinton felt it more.',
            ['It did more damage, because it was a worse earthquake.', 'Use the distances in the table'],
            ['It did more damage because the Mercalli scale measures the energy a quake gives off, and Quake 2 had the higher Mercalli rating in Hinton.', 'Mercalli rates effects, not energy']],
          pic: { k: 'scene', cards: [cd(0, 0, '📍', 'Quake 1: ' + (m + 1) + ', ' + d1 + ' km', { s: 1 }), cd(2, 0, '📍', 'Quake 2: ' + m + ', ' + d2 + ' km', { s: 1 }), cd(1, 0, '🏘️', '?', { q: true, d: 'Hinton: Quake 2 shook harder' })],
            arrows: [{ a: 0, b: 2, t: 'far: faint', k: 'M', dash: true, s: 2 }, { a: 1, b: 2, t: 'close: strong', k: 'R', s: 2 }] } }
      ]
    };
  }
  function earBound() {
    const off = rnd(2, 6), r = rnd(2, 5);
    return {
      p: [S('A student maps three sites where plates meet.', '*'),
        TB(['Site', 'How the plates move', 'What is found there'], [[['P', 'apart, about ' + r + ' cm a year', 'a ridge of new ocean floor'], 'a'], [['Q', 'an ocean plate sinks under a continent', 'a deep trench, volcanoes, mountains'], 'c'], [['R', '?', 'many earthquakes; no volcanoes, no new crust'], 'b']]),
        S('After one quake at Site R, straight fences were split and shifted ' + off + ' m sideways.', 'b'),
        S('Site P is about 3 km under the ocean.', 'C'),
        S('The student’s map is 1 m wide.'),
        S('A friend says plates are just the continents bumping into each other.', 'c'),
        S('Site R was mapped in the summer.')],
      parts: [
        { lvl: 'ap', code: '7-5-03', sec: 3, idea: 'bound', ask: 'What type of boundary is Site P?', a: 'Divergent: plates move apart',
          errs: [['Convergent: plates collide', 'At P the plates separate', 0], ['Transform: plates slide past', 'New ocean floor forms at P', 1]],
          steps: [['the motion', 'the plates move apart, ' + r + ' cm a year'], ['the type', 'new crust fills the gap: divergent']],
          pic: { k: 'scene', cards: [cd(0, 0, '🧱', 'plate'), cd(1, 0, '🌋', '?', { q: true, d: 'divergent: new ocean floor' }), cd(2, 0, '🧱', 'plate')],
            arrows: [{ a: 1, b: 0, t: 'apart', k: 'L', s: 0 }, { a: 1, b: 2, t: 'apart', k: 'L', s: 0 }] } },
        { lvl: 'an', code: '7-5-03', sec: 3, idea: 'bound', ask: 'What type of boundary is Site R?', a: 'Transform: plates slide past',
          errs: [['Divergent: plates move apart', 'No new crust forms at R', 0], ['Convergent: plates collide', 'No volcanoes or mountains at R', 1]],
          assume: ['The fences were built in straight lines', ['Every boundary has volcanoes', 'Transform boundaries have none'], ['Plates only meet on land', 'Most boundaries are underwater']],
          steps: [['rule out', 'no new crust: not divergent'], ['rule out', 'no volcanoes or mountains: not convergent'], ['the clue', 'fences shifted ' + off + ' m sideways: sliding past']],
          pic: { k: 'scene', cards: [cd(0, 0, '⬆️', 'plate'), cd(1, 0, '〰️', '?', { q: true, d: 'transform: sliding past' }), cd(2, 0, '⬇️', 'plate')] } },
        { lvl: 'an', code: '7-5-03', sec: 3, ask: 'Is the friend right that plates are just continents?', a: 'No: an ocean plate sinks at Q',
          errs: [['Yes: plates are the land we see', 'Q’s sinking plate is ocean floor', 0], ['Yes: oceans have no plates', 'Plates carry ocean floor too', 1]],
          steps: [['Site Q', 'an ocean plate sinks under a continent'], ['plates', 'plates carry ocean floor as well as land'], ['conclusion', 'the friend is wrong']],
          explain: ['No: at Site Q an ocean plate sinks under a continent, so plates carry ocean floor too, and boundaries like P lie deep under the sea.',
            ['No, because the friend has not studied plates.', 'Use Site Q as evidence'],
            ['No: plates are the continents, but they float on top of the ocean water, so at Q one continent is just sliding over the edge of another.', 'Plates include ocean floor']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌊', 'ocean plate'), cd(1, 0, '🏔️', 'continent plate'), cd(.5, 1, '❓', '?', { q: true, d: 'plates carry ocean floor too' })],
            arrows: [{ a: 0, b: 1, t: 'sinks under', k: 'R', s: 0 }] } }
      ]
    };
  }
  function earDrift() {
    const r = rnd(2, 4), T = pick([100, 120, 150]), km = r * T * 10;
    return {
      p: [S('Mesosaurus was a small reptile, about 1 m long, that lived only in fresh water.', 'a'),
        S('Its fossils are found in southern Africa and in South America, and nowhere else.', 'a'),
        S('The coastlines of the two continents fit together like puzzle pieces.', 'A'),
        S('Mesosaurus had long, thin teeth.'),
        S('The two continents began to split about ' + T + ' million years ago.', 'b'),
        S('Since then the gap between them has widened about ' + r + ' cm a year.', 'b'),
        S('1 km is 100 000 cm.', 'b'),
        S('Its fossils are kept in museums in many countries.')],
      parts: [
        { lvl: 'ap', code: '7-5-03', sec: 3, idea: 'drift', ask: 'Why are Mesosaurus fossils found on both continents?', a: 'The continents were once joined',
          errs: [['It swam across the ocean', 'It lived in fresh water only', 0], ['It evolved twice, once on each', 'One species, one home range', 1]],
          steps: [['the fossil', 'a freshwater reptile on two continents'], ['the clue', 'it couldn’t cross salt water: the land was joined']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌎', 'South America: fossils'), cd(1, 0, '🦎', '?', { q: true, d: 'once one landmass' }), cd(2, 0, '🌍', 'Africa: fossils')],
            arrows: [{ a: 1, b: 0, t: 'split', k: 'G', s: 1 }, { a: 1, b: 2, t: 'split', k: 'G', s: 1 }] } },
        { lvl: 'an', code: '7-5-03', sec: 3, ask: 'About how wide has the gap grown in ' + T + ' million years?', a: 'About ' + nf(km) + ' km',
          errs: [['About ' + nf(r * T) + ' km', 'Convert cm to km', 2], ['About ' + nf(km * 100) + ' km', 'That’s wider than all of Earth', 1]],
          assume: ['The plates moved at about the same rate', ['The continents split in one big quake', 'Plates creep a few cm yearly'], ['Plates move as fast as cars', 'About as fast as fingernails grow']],
          steps: [['the rate', r + ' cm a year, for ' + T + ' million years'], ['multiply', r + ' × ' + T + ' million = ' + r * T + ' million cm'], ['convert', '÷ 100 000 cm per km: about ' + nf(km) + ' km']],
          explain: ['About ' + nf(km) + ' km: ' + r + ' cm a year is tiny, but over ' + T + ' million years it adds up to ' + r * T + ' million cm, which is about ' + nf(km) + ' km.',
            ['About ' + nf(km) + ' km, because the continents have moved a long way.', 'Show how the numbers multiply'],
            ['About ' + nf(km) + ' km, but most of it must have opened in a few huge earthquakes, since a few cm a year could never make an ocean.', 'Slow motion adds up over time']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐌', r + ' cm a year'), cd(1, 0, '⏳', T + ' million years', { s: 0 }), cd(2, 0, '🌊', '?', { q: true, d: 'about ' + nf(km) + ' km' })],
            arrows: [{ a: 0, b: 1, t: '×', k: 'G', s: 1 }, { a: 1, b: 2, t: '÷ 100 000', k: 'G', s: 2 }] } }
      ]
    };
  }
  function earRockies() {
    const H = rnd(24, 30) * 100, t = rnd(30, 60);
    return {
      p: [S('Near Banff, hikers find fossil sea shells in grey limestone ' + nf(H) + ' m above sea level.', 'a'),
        S('Limestone forms from shells and mud that pile up in flat layers on a sea floor.', 'ab'),
        S('The trail to the fossils takes about three hours.'),
        S('The Rockies rose when plates collided, pushing slabs of rock up and east over millions of years.', 'ab'),
        S('In the cliffs, the limestone layers tilt at about ' + t + '°, and some are folded like a rug.', 'b'),
        S('Mountain goats graze on the slopes.')],
      parts: [
        { lvl: 'ap', code: '7-5-03', sec: 3, idea: 'uplift', ask: 'How did sea shells end up ' + nf(H) + ' m up a mountain?', a: 'Plates pushed the sea floor up',
          errs: [['A huge flood left them there', 'They are inside sea-floor rock', 0], ['Birds dropped them there', 'They’re inside the limestone layers', 0]],
          steps: [['the rock', 'limestone forms on a flat sea floor'], ['the uplift', 'a plate collision pushed it up to ' + nf(H) + ' m']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐚', 'shells on a sea floor'), cd(1, 0, '🧱', 'plates collide', { s: 1 }), cd(2, 0, '🏔️', '?', { q: true, d: 'shells at ' + nf(H) + ' m' })],
            arrows: [{ a: 0, b: 1, t: 'buried', k: 'L', s: 0 }, { a: 1, b: 2, t: 'pushed up', k: 'R', s: 1 }] } },
        { lvl: 'an', code: '7-5-03', sec: 3, ask: 'Why are the limestone layers tilted and folded?', a: 'They were squeezed after they formed',
          errs: [['They formed tilted, on a slope', 'Sea-floor layers settle flat', 0], ['Erosion tilted them', 'Erosion wears rock; it can’t fold', 1]],
          assume: ['The layers were flat when they formed', ['Mountains rise in a few days', 'Uplift takes millions of years'], ['Layers can be laid down sideways', 'Sediment settles in flat layers']],
          steps: [['laid flat', 'sea-floor layers settle flat'], ['squeezed', 'the collision pushed and folded them'], ['result', 'layers tilted ' + t + '° and folded']],
          explain: ['They were laid down flat on a sea floor, then the plate collision squeezed them sideways, tilting them ' + t + '° and folding some as the mountains rose.',
            ['They are tilted, because mountains are steep.', 'Say what tilted the layers'],
            ['They were laid down tilted, because mud and shells settle on the steep slopes of mountains, so the layers already slanted when they formed.', 'Sea-floor layers start out flat']],
          pic: { k: 'scene', cards: [cd(0, 0, '➖', 'flat layers', { s: 0 }), cd(1, 0, '🧱', 'squeezed', { s: 1 }), cd(2, 0, '📐', '?', { q: true, d: 'tilted ' + t + '°, folded' })],
            arrows: [{ a: 0, b: 1, t: 'collision', k: 'R', s: 1 }, { a: 1, b: 2, t: 'pushed up', k: 'R', s: 2 }] } }
      ]
    };
  }
  function earHoodoo() {
    const h0 = rnd(45, 60) * 10, hb = rnd(40, 50) * 10, da = rnd(1, 3), db = rnd(20, 40);
    return {
      p: [S('Near Drumheller, hoodoos are pillars of soft sandstone with a hard, flat cap rock on top.', 'b'),
        S('Rain and spring meltwater wash loose grains off the soft sandstone and carry them down the slope.', 'ab'),
        S('The grains pile up at the bottom of the hill.', 'A'),
        S('Tourists walk on a boardwalk around the hoodoos.'),
        S('Two hoodoos stand 10 m apart. Hoodoo B’s cap fell off in 2005.', 'b'),
        TB(['Height (cm)', '2005', '2025'], [[['Hoodoo A', h0, h0 - da], 'b'], [['Hoodoo B', hb, hb - db], 'b']]),
        S('A fence keeps visitors off the hoodoos.')],
      parts: [
        { lvl: 'ap', code: '7-5-05', sec: 5, idea: 'surf', ask: 'Which process is the water doing as it carries grains away?', a: 'Erosion',
          errs: [['Deposition', 'Deposition is dropping, not carrying', 1], ['Weathering', 'Weathering breaks; it doesn’t carry', 1]],
          steps: [['the action', 'water carries grains down the slope'], ['the process', 'moving broken rock away: erosion']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌧️', 'rain, meltwater'), cd(1, 0, '🏜️', 'soft sandstone'), cd(2, 0, '⬇️', '?', { q: true, d: 'erosion: grains carried off' })],
            arrows: [{ a: 0, b: 1, t: 'washes', k: 'L', s: 0 }, { a: 1, b: 2, t: 'carried', k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-5-05', sec: 5, ask: 'Why did Hoodoo B shrink faster than Hoodoo A?', a: 'No cap: rain hits its soft rock',
          errs: [['B gets more rain', 'They stand side by side', 1], ['B is made of harder rock', 'Harder rock would wear slower', 0]],
          assume: ['Both hoodoos get about the same rain', ['Hard rock wears faster than soft', 'Soft rock wears away faster'], ['The cap makes a hoodoo grow', 'Nothing adds rock to a hoodoo']],
          steps: [['the cap', 'hard cap rock shields the soft sandstone'], ['no cap', 'rain hits B’s soft top directly'], ['the data', 'A lost ' + da + ' cm; B lost ' + db + ' cm']],
          explain: ['Its hard cap fell off, so rain and meltwater now hit the soft sandstone and wash it away: B lost ' + db + ' cm while capped A lost only ' + da + ' cm.',
            ['B shrank faster, because hoodoos wear away over time.', 'Use the cap and the data'],
            ['B shrank faster because once its cap fell off, the heavy cap rock rolled down and knocked big pieces off the pillar every year after.', 'The cap shields the soft rock']],
          pic: { k: 'chart', cats: ['Hoodoo A (cap)', 'Hoodoo B (no cap)'], series: [{ t: 'cm', k: 'R', v: [da, db], f: v => v + ' cm' }], y: 'height lost, 2005–2025 (cm)', hl: [1] } }
      ]
    };
  }
  function earFrost() {
    const fc = rnd(80, 110), fb = rnd(30, 50), rc = rnd(12, 20), rb = rnd(3, 6);
    return {
      p: [S('Road crews clear fallen rock from two highway rock cuts each spring.', '*'),
        S('Water seeps into cracks in the rock, and when it freezes it expands by about 9%.', 'ab'),
        S('Both cuts are the same kind of sandstone.', 'b'),
        TB(['Rock cut', 'Freeze-thaw days a year', 'Truckloads of fallen rock a year'], [[['Near Canmore', fc, rc], 'b'], [['Near Brooks', fb, rb], 'b']]),
        S('A crew of four does the clean-up.'),
        S('The Brooks cut is beside a canola field.')],
      parts: [
        { lvl: 'ap', code: '7-5-05', sec: 5, idea: 'surf', ask: 'What breaks the rock at the cuts?', a: 'Ice expanding in cracks',
          errs: [['Wind blowing on the rock', 'The water in cracks matters', 0], ['Acid dissolving the rock', 'Ice pries it; nothing dissolves', 1]],
          steps: [['water', 'water seeps into cracks'], ['ice', 'it freezes, expands and pries the rock apart']],
          pic: { k: 'scene', cards: [cd(0, 0, '💧', 'water in cracks'), cd(1, 0, '🧊', 'freezes: +9%', { s: 1 }), cd(2, 0, '🪨', '?', { q: true, d: 'rock pried apart' })],
            arrows: [{ a: 0, b: 1, t: 'freezes', k: 'L', s: 1 }, { a: 1, b: 2, t: 'expands', k: 'R', s: 1 }] } },
        { lvl: 'an', code: '7-5-05', sec: 5, ask: 'Why does the Canmore cut lose more rock than the Brooks cut?', a: 'More freeze-thaw days there',
          errs: [['Its rock is softer', 'Both are the same sandstone', 0], ['Bigger trucks shake it loose', 'The data is about freezing', 1]],
          assume: ['Both cuts get water in their cracks', ['Water shrinks when it freezes', 'Water expands as it freezes'], ['One freeze breaks a whole cliff', 'Each freeze widens cracks a little']],
          steps: [['same rock', 'both cuts are the same sandstone'], ['the difference', fc + ' vs ' + fb + ' freeze-thaw days'], ['result', 'more freezing in cracks: ' + rc + ' vs ' + rb + ' loads']],
          explain: ['Each freeze widens the cracks a little, and Canmore has ' + fc + ' freeze-thaw days to Brooks’ ' + fb + ', so more rock breaks loose from the same sandstone.',
            ['Canmore loses more, because it is in the mountains.', 'Use the freeze-thaw data'],
            ['Canmore loses more because ice is colder than water, and the cold makes the sandstone itself shrink and crumble on more days of the year.', 'Ice expands and pries cracks']],
          pic: { k: 'chart', cats: ['Canmore (' + fc + ' days)', 'Brooks (' + fb + ' days)'], series: [{ t: 'loads', k: 'L', v: [rc, rb], f: v => v + ' loads' }], y: 'truckloads of fallen rock a year', hl: [0] } }
      ]
    };
  }
  function earErratic() {
    const n = rnd(2, 4);
    return {
      p: [S('Big Rock, near Okotoks, is a boulder the size of a house, alone on the flat prairie.', 'a'),
        S('It is quartzite, unlike the soft sandstone under the prairie around it.', 'a'),
        S('Matching quartzite is found in the mountains near Jasper, hundreds of km away.', 'a'),
        S('About 20 000 years ago, thick sheets of ice covered most of Alberta.', 'ab'),
        S('Visitors often stop there for photos.'),
        S('A farmer near Red Deer digs ' + n + ' m down in two spots.', '*'),
        TB(['Pit', 'What is in it'], [[['Pit 1', 'clay, sand, pebbles and boulders all mixed'], 'b'], [['Pit 2', 'layers sorted by size: gravel, sand, silt'], 'b']]),
        S('Rivers drop big stones first as they slow down, and fine grains last.', 'b'),
        S('The farmer grows barley.')],
      parts: [
        { lvl: 'ap', code: '7-5-05', sec: 5, idea: 'form', ask: 'How did Big Rock get to the prairie?', a: 'A glacier carried it there',
          errs: [['A river rolled it there', 'Too big for a river', 2], ['It formed right where it is', 'It doesn’t match the rock below', 0]],
          steps: [['the clue', 'quartzite, not the local sandstone'], ['the source', 'matching rock in the mountains near Jasper'], ['the carrier', 'ice carried it and left it as it melted']],
          pic: { k: 'scene', cards: [cd(0, 0, '🏔️', 'quartzite near Jasper', { s: 1 }), cd(1, 0, '🧊', '?', { q: true, d: 'a glacier carried it' }), cd(2, 0, '🪨', 'Big Rock, Okotoks')],
            arrows: [{ a: 0, b: 1, t: 'picked up', k: 'L', s: 2 }, { a: 1, b: 2, t: 'dropped', k: 'L', s: 2 }] } },
        { lvl: 'an', code: '7-5-05', sec: 5, ask: 'Which pit shows what a glacier left behind?', a: 'Pit 1: every size mixed together',
          errs: [['Pit 2: sorted into layers', 'Rivers sort; ice dumps all sizes', 1], ['Neither: glaciers leave nothing', 'Melting ice drops its load', 0]],
          assume: ['Nothing mixed the pits after they formed', ['Ice sorts stones by size', 'Ice drops every size at once'], ['Glaciers never reached Red Deer', 'Ice covered most of Alberta']],
          steps: [['glacier', 'ice carries every size and drops it all at once'], ['river', 'water slows and sorts grains by size'], ['match', 'mixed Pit 1: glacier; sorted Pit 2: river']],
          explain: ['Pit 1: ice carries clay, sand and boulders together and drops them all at once as it melts, while rivers slow down and sort grains by size, like Pit 2.',
            ['Pit 1, because glaciers are messy.', 'Say how ice drops its load'],
            ['Pit 1, because glaciers grind every rock into fine clay, so the pebbles and boulders in it must have rolled in later from the hills nearby.', 'Ice carries boulders and clay alike']],
          pic: { k: 'scene', cards: [cd(0, 0, '🧊', '?', { q: true, d: 'Pit 1: all sizes mixed' }), cd(1, 0, '🏞️', 'Pit 2: sorted layers', { s: 1 })] } }
      ]
    };
  }
  function earLayers() {
    const t = [rnd(2, 4), rnd(8, 14), rnd(1, 3), rnd(10, 20)];
    return {
      p: [S('A cliff in the badlands near Drumheller shows four rock layers, numbered from the top.', '*'),
        S('The layers lie flat; nothing has flipped or folded them.', 'a'),
        TB(['Layer', 'Thickness', 'Rock', 'Fossils'], [[['1 (top)', t[0] + ' m', 'glacial till', 'none'], '*'], [['2', t[1] + ' m', 'sandstone', 'Edmontosaurus bones, ferns'], 'cA'], [['3', t[2] + ' m', 'coal', 'tree stumps'], 'A'], [['4 (bottom)', t[3] + ' m', 'shale', 'ammonites'], 'abc']]),
        S('Ammonites were animals with coiled shells that lived only in the sea.', 'b'),
        S('Edmontosaurus was a duck-billed dinosaur.'),
        S('The Red Deer River flows past the foot of the cliff.')],
      parts: [
        { lvl: 'ap', code: '7-5-06', sec: 6, idea: 'foss', ask: 'Which layer is the oldest?', a: 'Layer 4, at the bottom',
          errs: [['Layer 1, at the top', 'Top layers formed last', 0], ['Layer 2: it has dinosaurs', 'Lower layers are older', 1]],
          steps: [['superposition', 'each layer settles on top of older ones'], ['oldest', 'Layer 4, at the bottom']],
          pic: { k: 'layers', side: { t: 'older', s: 0 }, bands: [{ t: '1: glacial till', k: 'M' }, { i: '🦕', t: '2: sandstone', k: 'G' }, { i: '🌳', t: '3: coal', k: 'M' }, { i: '🐚', t: '4', q: true, d: '4: shale, the oldest', k: 'Y' }] } },
        { lvl: 'an', code: '7-5-06', sec: 6, ask: 'What was this place like when Layer 4 formed?', a: 'It was under a sea',
          errs: [['A dry desert', 'Ammonites lived in the sea', 1], ['A swampy forest', 'That fits the coal layer', 0]],
          assume: ['The ammonites were buried where they lived', ['Rock layers form in any order', 'Lower layers formed first'], ['Sea animals could live on land', 'Ammonites lived only in water']],
          steps: [['the fossils', 'Layer 4 holds ammonites'], ['the clue', 'ammonites lived only in the sea'], ['the setting', 'a sea covered this place then']],
          pic: { k: 'scene', cards: [cd(0, 0, '🐚', 'ammonites in Layer 4'), cd(1, 0, '🌊', '?', { q: true, d: 'under a sea' })], arrows: [{ a: 0, b: 1, t: 'sea animals', k: 'L', s: 1 }] } },
        { lvl: 'an', code: '7-5-06', sec: 6, ask: 'Did Edmontosaurus live here before or after the sea?', a: 'After: its layer is above the sea layer',
          errs: [['Before: dinosaurs are older', 'Lower layers are older', 1], ['At the same time', 'They are in different layers', 0]],
          steps: [['the order', 'Layer 2 lies above Layer 4'], ['superposition', 'upper layers are younger'], ['conclusion', 'Edmontosaurus came after the sea']],
          explain: ['After: Edmontosaurus bones are in Layer 2, which lies above the ammonites in Layer 4, and upper layers formed later, so the sea came first.',
            ['After, because the dinosaur layer is a different layer.', 'Use the order of the layers'],
            ['After, because dinosaurs could only appear once the sea dried up into land, so every dinosaur in Alberta lived after every sea animal.', 'The layer order is the evidence']],
          pic: { k: 'layers', side: { t: 'older', s: 1 }, bands: [{ t: '1: glacial till', k: 'M' }, { i: '🦕', t: '2', q: true, d: '2: Edmontosaurus, later', k: 'Y' }, { i: '🌳', t: '3: coal', k: 'M' }, { i: '🐚', t: '4: ammonites, the sea', hl: true }] } }
      ]
    };
  }
  function earOil() {
    const d1 = rnd(20, 50), d2 = d1 + rnd(30, 60);
    return {
      p: [S('A core sample is drilled near Fort McMurray, in northeastern Alberta.', '*'),
        TB(['Depth', 'Rock', 'What is in it'], [[['0–' + d1 + ' m', 'glacial till', 'clay and stones'], ''], [[d1 + '–' + d2 + ' m', 'sandstone', 'sand grains coated in black bitumen'], 'ab'], [['below ' + d2 + ' m', 'limestone', 'fossil sea shells'], 'B']]),
        S('Sandstone is made of sand grains pressed and cemented together.', 'a'),
        S('Bitumen is a thick oil made over millions of years from tiny sea organisms buried in sediment.', 'b'),
        S('About 100 million years ago, a shallow inland sea covered much of Alberta.', 'b'),
        S('The core is 10 cm across.'),
        S('Fort McMurray is on the Athabasca River.')],
      parts: [
        { lvl: 'ap', code: '7-5-02', sec: 2, idea: 'rock', ask: 'What type of rock holds the bitumen?', a: 'Sedimentary: sandstone',
          errs: [['Igneous: it was once melted', 'Sand grains, not cooled melt', 0], ['Metamorphic: oil changed it', 'Cemented grains: sedimentary', 1]],
          steps: [['the rock', 'sand grains pressed and cemented'], ['the type', 'bits of rock in layers: sedimentary']],
          pic: { k: 'layers', bands: [{ t: 'glacial till', k: 'M' }, { i: '🛢️', t: 'sandstone + bitumen', q: true, d: 'sandstone: sedimentary', k: 'Y' }, { i: '🐚', t: 'limestone', k: 'L' }] } },
        { lvl: 'an', code: '7-5-06', sec: 6, ask: 'Why is there oil in Alberta, so far from any sea?', a: 'A sea covered it long ago',
          errs: [['It came from dinosaur bodies', 'It came from tiny sea organisms', 1], ['Oil forms in sand anywhere', 'It needs buried sea life', 1]],
          assume: ['The oil formed near where it is found', ['Oil forms in a few years', 'It takes millions of years'], ['Alberta always looked as it does now', 'Alberta was once under a sea']],
          steps: [['the past', 'a shallow sea covered Alberta'], ['the source', 'tiny sea organisms were buried in sediment'], ['over time', 'millions of years turned them into bitumen']],
          explain: ['A shallow sea covered Alberta about 100 million years ago, and tiny sea organisms buried in its sediment slowly turned into the bitumen in the sand.',
            ['A sea covered it long ago, so Alberta has lots of oil now.', 'Say how the oil formed'],
            ['A sea covered it, and the dinosaurs that lived along its shores died and were buried, and over time their bodies turned into the bitumen.', 'From tiny sea organisms, not dinosaurs']],
          pic: { k: 'scene', cards: [cd(0, 0, '🌊', 'inland sea', { s: 0 }), cd(1, 0, '🦠', 'tiny sea life buried', { s: 1 }), cd(2, 0, '🛢️', '?', { q: true, d: 'bitumen in sandstone' })],
            arrows: [{ a: 0, b: 1, t: 'settles', k: 'L', s: 1 }, { a: 1, b: 2, t: 'millions of years', k: 'G', s: 2 }] } }
      ]
    };
  }

  /* ============ the unit's ideas (from v2): label (the choice) and hint (the cue when another is picked) ============ */
  const IDEAS = {
    eco: { bio: ['Biotic and abiotic factors', 'Sort living from non-living'], role: ['Producer, consumer, decomposer', 'How does it get food?'], flow: ['Energy flow in a food chain', 'Follow the energy from food'],
      ten: ['The 10% rule', 'Energy is lost at each level'], web: ['Links in a food web', 'Follow who eats whom'], div: ['Biodiversity', 'Count the kinds of species'],
      change: ['A change spreading along a chain', 'Follow the change link by link'], recover: ['Recovery after a disturbance', 'How ecosystems recover over time'], steward: ['Fixing the cause of a problem', 'Find the cause, then fix it'] },
    // v2's nine, plus germ, root and use (v3 scenarios on sprouting, roots in water, and crop parts)
    pla: { cell: ['Parts of a plant cell', 'Match the part to its look'], vessel: ['Xylem and phloem', 'What moves, and which way?'], repro: ['Sexual or asexual reproduction', 'One parent or two?'],
      photo: ['What photosynthesis needs', 'Light, water and CO₂ make glucose'], mass: ['Where a plant’s mass comes from', 'Plants build mass from air'], poll: ['Pollination and seeds', 'Pollen must reach the stigma'],
      breed: ['Selective breeding or GMO', 'How were the traits changed?'], chain: ['Producers start food chains', 'Every chain starts with light'], farm: ['Crop practices and pests', 'Starve the pest of its host'],
      germ: ['What a seed needs to sprout', 'Water and warmth wake a seed'], root: ['What roots take in', 'Water and minerals, not food'], use: ['Food and fibre from plant parts', 'Which part gives which product?'] },
    // v2's nine, plus temp (temperature as average particle speed; thermometers and kelvins)
    hea: { mode: ['Three ways heat moves', 'Touch, fluid, or waves?'], flow: ['Heat flows from hot to cold', 'Compare the two temperatures'], part: ['Particles and expansion', 'Heat spreads particles apart'],
      amount: ['Heat vs temperature', 'Total energy depends on amount'], cond: ['Conductors and insulators', 'How fast is heat pulled?'], cap: ['Heat capacity', 'Water warms and cools slowly'],
      insul: ['Insulation slows heat flow', 'Insulation slows heat; makes none'], state: ['Changes of state', 'Particles speed up or slow'], therm: ['Thermal pollution', 'Warm water holds less oxygen'],
      temp: ['Temperature and its scales', 'Temperature: average particle speed'] },
    // v2's eight, plus tri (triangles keep a frame rigid)
    str: { type: ['Solid, frame or shell', 'How is it built?'], load: ['Dead, live and dynamic loads', 'What kind of load acts?'], force: ['Internal forces', 'Push, pull, slide or twist?'],
      beam: ['Bending: tension and compression', 'One side squeezes, one stretches'], stab: ['Centre of gravity and stability', 'High CoG or narrow base tips'], mach: ['Levers and mechanical advantage', 'Force is traded for distance'],
      design: ['Improving a design', 'Match the fix to the failure'], mat: ['Choosing materials', 'Match the material to the force'], tri: ['Triangles make frames rigid', 'A triangle can’t change shape'] },
    // v2's ten, plus volc (shield or composite), scale (Richter and Mercalli) and drift (evidence that continents moved)
    ear: { rock: ['Rock types and how they form', 'Melted, layered, or changed?'], bound: ['Plate boundaries', 'Which way do plates move?'], surf: ['Weathering, erosion, deposition', 'Break, carry, or drop?'],
      layer: ['Earth’s layers', 'Match the layer to its property'], foss: ['Rock layers and fossil age', 'Lower layers are older'], quake: ['Earthquakes at plate boundaries', 'Quakes happen where plates meet'],
      crys: ['Cooling and crystal size', 'Slow cooling grows big crystals'], uplift: ['Mountain building', 'Plates push rock up slowly'], cycle: ['The rock cycle', 'Follow each change in order'], form: ['Ice and water shape Alberta', 'Glaciers and meltwater shaped it'],
      volc: ['Shield and composite volcanoes', 'Runny lava or thick lava?'], scale: ['Richter and Mercalli scales', 'Energy, or what people felt?'], drift: ['Evidence that continents moved', 'Matching fossils, coasts and rock'] }
  };
  // Ideas too close to offer as wrong choices for each other.
  const NEAR = [['flow', 'ten'], ['web', 'change'], ['div', 'recover'], ['chain', 'photo'], ['photo', 'mass'], ['poll', 'repro'], ['cond', 'mode'], ['cond', 'flow'], ['cond', 'insul'], ['flow', 'insul'], ['amount', 'cap'], ['stab', 'design'], ['design', 'mat'], ['design', 'beam'], ['beam', 'force'], ['mat', 'force'], ['cycle', 'rock'], ['cycle', 'surf'], ['crys', 'rock'], ['uplift', 'bound'], ['form', 'surf'], ['quake', 'bound'], ['web', 'flow'], ['change', 'steward'], ['recover', 'change'], ['germ', 'poll'], ['germ', 'repro'], ['root', 'vessel'], ['root', 'mass'], ['use', 'farm'], ['temp', 'amount'], ['temp', 'part'], ['temp', 'state'], ['temp', 'flow'], ['part', 'state'], ['cap', 'therm'], ['mode', 'flow'], ['flow', 'amount'], ['tri', 'stab'], ['tri', 'design'], ['tri', 'type'], ['load', 'force'], ['type', 'mat'], ['volc', 'quake'], ['volc', 'bound'], ['volc', 'crys'], ['scale', 'quake'], ['drift', 'bound'], ['drift', 'foss'], ['drift', 'uplift'], ['layer', 'quake']];
  const near = (a, b) => NEAR.some(([x, y]) => (x === a && y === b) || (x === b && y === a));

  /* ============ building a scenario's parts ============ */
  const UNITS = { eco: [ecoBeaver, ecoSlough, ecoLake, ecoFire, ecoBeetle, ecoOwl, ecoElk, ecoMussel, ecoLitter, ecoDrought, ecoCaribou, ecoQuadrat],
    pla: [plCells, plCelery, plMass, plGreenhouse, plBerries, plPotato, plSprout, plClubroot, plCanola, plFlax, plFeedlot, plLettuce],
    hea: [heBridge, heChinook, heTub, heBench, heFurnace, heSunroom, heBeach, hePlant, heMelt, heCooler, heHouse, heDoor],
    str: [stCamp, stLoads, stMarch, stBeam, stLift, stCrane, stShelf, stTruss, stBarrow, stRamp, stPulley, stPier],
    ear: [earDrill, earRocks, earVolc, earQuake, earBound, earDrift, earRockies, earHoodoo, earFrost, earErratic, earLayers, earOil] };
  const choose = (a, ws) => { const errs = ws.map(([t, cue, s]) => ({ t, cue, s })); return { a, errs, opts: shuffle([{ v: 'a', t: a }].concat(errs.map((e, k) => ({ v: 'e' + k, t: e.t })))) }; };
  // A chunk's kind for part L: must (L in the tag), opt (setup, or a fact for another part), no (a detail to skip).
  const kindOf = (tag, L) => tag === '*' ? 'opt' : tag.includes(L) ? 'must' : tag ? 'opt' : 'no';
  function build(unit, f) {
    const sc = f(), N = sc.parts.length, flat = [];
    sc.p.forEach(c => c.rows ? c.rows.forEach((r, j) => flat.push({ body: j ? { cells: r.cells } : { cells: r.cells, head: c.head }, tag: r.k })) : flat.push({ body: { t: c.t }, tag: c.k }));
    const ideas = IDEAS[unit];
    const items = sc.parts.map((pt, j) => {
      const L = 'abc'[j], wrongIdeas = pt.idea ? shuffle(Object.keys(ideas).filter(k => k !== pt.idea && !near(k, pt.idea))).slice(0, 2) : [];
      const read = {
        p: flat.map(c => Object.assign({}, c.body, { k: kindOf(c.tag, L) })), ask: pt.ask, ideaKey: pt.idea,
        idea: pt.idea ? choose(ideas[pt.idea][0], wrongIdeas.map(k => [ideas[k][0], ideas[pt.idea][1]])) : null,
        assume: pt.assume ? choose(pt.assume[0], pt.assume.slice(1)) : null,
        explain: pt.explain ? choose(pt.explain[0], pt.explain.slice(1)) : null
      };
      const errs = pt.errs.map(([t, cue, s]) => ({ t, cue, s }));
      return { t: f.name, unit, part: j, of: N, lvl: pt.lvl, code: pt.code, sec: pt.sec, read, a: pt.a,
        opts: shuffle([{ v: 'a', t: pt.a }].concat(errs.map((e, k) => ({ v: 'e' + k, t: e.t })))), errs,
        steps: pt.steps.map(([l, m]) => ({ l, m })), pic: pt.pic || sc.pic, prev: sc.parts.slice(0, j).map(q => ({ ask: q.ask, a: q.a })) };
    });
    items.forEach(it => Object.defineProperty(it, 'all', { value: items, enumerable: false, configurable: true }));
    return items;
  }
  // Part a of a scenario whose parts fit in what is left of the round (rem), never leaving a single item over.
  function start(unit, rem) {
    const fits = k => k <= rem && rem - k !== 1;
    for (let i = 0; i < 40; i++) { const its = build(unit, pick(UNITS[unit])); if (fits(its.length)) return its; }
    const its = build(unit, pick(UNITS[unit])).slice(0, Math.max(1, rem));
    its.forEach(it => { it.of = its.length; Object.defineProperty(it, 'all', { value: its }); });
    return its;
  }
  const startMix = rem => start(pick(Object.keys(UNITS)), rem);

  // A part's answer -> ok (partial after a slip), or the misconception it names (its cue and the step it breaks).
  // On a part with a Best explanation step the page keeps the answer's tries (local): a retry or a weak explanation is a slip.
  function check(it, r) {
    if (r.v === 'a') {
      const ex = it.read.explain, eBad = ex && r.local && r.explain != null && r.explain !== 'a', retry = ex && r.local && (r.tried || []).length;
      if (!r.miss && !eBad && !retry) return { ok: true };
      return { ok: true, partial: true, cue: eBad ? ex.errs[+String(r.explain).slice(1)].cue : retry ? 'Right on the second try' : 'Right; an earlier step slipped' };
    }
    const k = /^e(\d+)$/.test(r.v || '') ? +r.v.slice(1) : -1, e = it.errs[k];
    return e ? { code: 'e' + k, cue: e.cue, s: e.s } : { code: 'other', cue: 'Pick one answer', s: -1 };
  }
  // The key-facts step: every must chunk tapped, and no detail to skip.
  function checkFacts(it, sel) {
    const p = it.read.p, s = new Set(sel || []);
    const extra = [...s].filter(i => p[i] && p[i].k === 'no'), missed = p.map((c, i) => c.k === 'must' && !s.has(i) ? i : -1).filter(i => i >= 0);
    if (!extra.length && !missed.length) return { ok: true, cue: 'You found the key facts' };
    return { ok: false, extra, missed, cue: extra.length ? 'A detail you picked doesn’t matter here' : missed.length > 1 ? 'Some key facts are missing' : 'One key fact is missing' };
  }
  function checkPick(step, v) {
    if (v === 'a') return { ok: true };
    const e = step.errs[+String(v).slice(1)];
    return { ok: false, cue: e ? e.cue : 'Pick one answer' };
  }
  return { UNITS, IDEAS, NEAR, build, start, startMix, check, checkFacts, checkPick };
})();
/* ===================== MODEL END ===================== */
