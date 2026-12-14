/* Say It, Trace It · words for Science 7, Unit A: Interactions and Ecosystems (Alberta 2007 PoS).
 * Modified / IPP word goals anchored to LO 7-1-01 to 7-1-05.
 *
 * Each word:
 *   id, word      the word as it is traced (lowercase; a space is a gap)
 *   group, lo     the group it belongs to and its outcome code
 *   core          true = in the core set; false = extra (teacher switch)
 *   def           the definition, 5–9 easy words, read aloud on definition prompts
 *   sentence      one short sentence to read along
 *   facts         spoken while the student traces, 12 words or fewer each; misconception facts first
 *   alts          other things a student may say that count (sound-alikes the matcher would miss)
 *   early         also count while the word is still on picture prompts (part of a two-word term)
 *   pic           the picture, a scene in a 240 × 160 box drawn by saytrace.js. ['sp', id, x, y, height, facing]
 *               stands a Valley Ranger species (art.js) on (x, y), scaled to that height
 *
 * Facts checked against the unit context and notes. Alberta facts: 2013 southern Alberta flood; leafy spurge and
 * zebra mussels (Alberta is mussel-free and inspects boats); woodland caribou habitat loss; cottonwoods need floods. */
(function (root) {
  'use strict';

  const GROUPS = [
    { id: 'places', name: 'Living things and places', short: 'Places', lo: '7-1-01, 7-1-05' },
    { id: 'food', name: 'Food and energy', short: 'Food', lo: '7-1-02' },
    { id: 'kinds', name: 'Many kinds', short: 'Kinds', lo: '7-1-03' },
    { id: 'change', name: 'Change and care', short: 'Change', lo: '7-1-04' }
  ];

  const WORDS = [
    // ───────────── Living things and places ─────────────
    {
      id: 'living', word: 'living', group: 'places', lo: '7-1-01', core: true,
      def: 'Things that grow, need food, and have young.',
      sentence: 'A moose is a living thing.',
      facts: [
        'You are a living thing.',
        'Plants are living things too.',
        'Mushrooms and tiny bacteria are living.',
        'Living things need water to stay alive.',
        'Scientists call living things biotic.'
      ],
      alts: ['live', 'alive', 'living thing', 'living things'],
      pic: { bg: 'meadow', items: [['sun', 205, 28, 14], ['sp', 'aspen', 40, 140, 100], ['sp', 'moose', 150, 142, 80], ['sp', 'fireweed', 92, 142, 50], ['sp', 'mallard', 214, 142, 22, -1]] }
    },
    {
      id: 'nonliving', word: 'nonliving', group: 'places', lo: '7-1-01', core: true,
      def: 'Things like rocks, water, and air that never grow.',
      sentence: 'Rocks and water are nonliving.',
      facts: [
        'Sun, air, water, and rocks are nonliving.',
        'Living things need nonliving things to live.',
        'Plants need sunlight, water, and air.',
        'Snow and wind are nonliving.',
        'Scientists call nonliving things abiotic.'
      ],
      alts: ['non living', 'not living', 'none living', 'no living', 'nun living'],
      pic: { bg: 'plain', items: [['sun', 196, 36, 18], ['cloud', 70, 34, 1], ['pond', 120, 128, 70, 16], ['rock', 40, 132, 1.3], ['rock', 196, 136, 0.9], ['drops', 64, 62]] }
    },
    {
      id: 'habitat', word: 'habitat', group: 'places', lo: '7-1-01', core: true,
      def: 'The home where a plant or animal lives.',
      sentence: 'A beaver\'s habitat is a pond.',
      facts: [
        'A habitat gives food, water, and shelter.',
        'Many animals can share one habitat.',
        'Burrowing owls make their habitat in Alberta grassland.',
        'A fish\'s habitat is a lake or river.',
        'If a habitat is lost, animals must move or die.'
      ],
      alts: ['habit at', 'have a tat', 'habitats', 'habitate'],
      pic: { bg: 'wetland', items: [['lodge', 150, 112, 1], ['sp', 'beaver', 84, 124, 28], ['sp', 'willow', 214, 118, 60], ['sp', 'aspen', 26, 118, 90]] }
    },
    {
      id: 'forest', word: 'forest', group: 'places', lo: '7-1-05', core: true,
      def: 'A place with many trees growing close together.',
      sentence: 'Moose and lynx live in the forest.',
      facts: [
        'Northern Alberta is covered by boreal forest.',
        'Boreal forest has spruce, pine, and aspen trees.',
        'Wolves, lynx, and owls live in the forest.',
        'Trees give animals food and shelter.',
        'Fire is a natural part of the boreal forest.'
      ],
      alts: ['forests', 'for rest', 'forrest', 'florist'],
      pic: { bg: 'forest', items: [['sp', 'spruce', 30, 140, 110], ['sp', 'spruce', 72, 136, 90], ['sp', 'aspen', 196, 140, 105], ['sp', 'spruce', 226, 136, 95], ['sp', 'lynx', 128, 142, 50]] }
    },
    {
      id: 'wetland', word: 'wetland', group: 'places', lo: '7-1-05', core: true,
      def: 'Soggy ground under shallow water much of the year.',
      sentence: 'Ducks and frogs live in the wetland.',
      facts: [
        'Marshes, bogs, and sloughs are all wetlands.',
        'Wetlands clean water, like a filter.',
        'Wetlands hold water and help stop floods.',
        'Many birds nest in Alberta wetlands.',
        'Muskeg is a wetland in northern Alberta.'
      ],
      alts: ['wet land', 'wetlands', 'what land'],
      pic: { bg: 'wetland', items: [['sp', 'cattail', 30, 120, 70], ['sp', 'cattail', 52, 122, 58], ['sp', 'mallard', 120, 116, 24], ['sp', 'leopardFrog', 190, 126, 18], ['sp', 'cattail', 224, 120, 66]] }
    },
    {
      id: 'grassland', word: 'grassland', group: 'places', lo: '7-1-05', core: true,
      def: 'Open, flat ground with few trees, like the prairie.',
      sentence: 'Pronghorn run across the grassland.',
      facts: [
        'Southern Alberta has prairie grassland.',
        'Grassland is dry, with hot summers.',
        'Pronghorn and ground squirrels live in grassland.',
        'Grass roots grow deep to find water.',
        'Much of the grassland is now farm fields.'
      ],
      alts: ['grass land', 'grasslands', 'prairie'],
      pic: { bg: 'prairie', items: [['sun', 204, 30, 15], ['sp', 'fescue', 36, 140, 30], ['sp', 'pronghorn', 120, 142, 62], ['sp', 'sage', 186, 140, 26], ['sp', 'groundSquirrel', 222, 142, 22, -1]] }
    },
    {
      id: 'ecosystem', word: 'ecosystem', group: 'places', lo: '7-1-01', core: false,
      def: 'All the living and nonliving things in one place.',
      sentence: 'A pond is a small ecosystem.',
      facts: [
        'People are part of ecosystems too.',
        'An ecosystem can be big or small.',
        'A forest and a pond are both ecosystems.',
        'Every part of an ecosystem affects the others.',
        'Alberta has forest, grassland, wetland, and mountain ecosystems.'
      ],
      alts: ['eco system', 'echo system', 'ecosystems', 'eco-system'],
      pic: { bg: 'wetland', items: [['sun', 208, 26, 13], ['sp', 'cattail', 30, 120, 55], ['sp', 'mallard', 104, 116, 20], ['sp', 'bullTrout', 150, 146, 14], ['rock', 210, 128, 0.9], ['sp', 'leopardFrog', 182, 126, 15], ['ring', 120, 92, 112, 62]] }
    },
    {
      id: 'biotic', word: 'biotic', group: 'places', lo: '7-1-01', core: false,
      def: 'The living parts of an ecosystem.',
      sentence: 'Trees and birds are biotic.',
      facts: [
        'Biotic means living.',
        'Bio means life.',
        'Plants, animals, and fungi are biotic.',
        'Bacteria are biotic, even though they are tiny.',
        'Biotic things need abiotic things to live.'
      ],
      alts: ['bionic', 'by attic', 'bi otic', 'biotics', 'by optic', 'buy optic'],
      pic: { bg: 'plain', items: [['sp', 'aspen', 48, 140, 100], ['sp', 'warbler', 108, 92, 22], ['sp', 'fungi', 150, 140, 24], ['sp', 'hare', 206, 142, 32], ['glow', 48, 140], ['glow', 206, 142]] }
    },
    {
      id: 'abiotic', word: 'abiotic', group: 'places', lo: '7-1-01', core: false,
      def: 'The nonliving parts of an ecosystem.',
      sentence: 'Sunlight and soil are abiotic.',
      facts: [
        'Abiotic means not living.',
        'The letter a in front means not.',
        'Water, air, rocks, and sunlight are abiotic.',
        'Temperature is abiotic too.',
        'Abiotic things decide what can live in a place.'
      ],
      alts: ['a biotic', 'abiotics', 'a bionic', 'abionic', 'a by attic', 'hey biotic'],
      pic: { bg: 'soil', items: [['sun', 200, 30, 16], ['cloud', 72, 30, 0.9], ['drops', 66, 56], ['rock', 128, 108, 1.4], ['thermo', 36, 98]] }
    },

    // ───────────── Food and energy ─────────────
    {
      id: 'plant', word: 'plant', group: 'food', lo: '7-1-02', core: true,
      def: 'A green living thing with roots, stems, and leaves.',
      sentence: 'A plant grows toward the light.',
      facts: [
        'Plants make their own food from sunlight, water, and air.',
        'Plants do not eat food from the soil.',
        'Almost every food chain starts with a plant.',
        'Plants give off the oxygen we breathe.',
        'Grass, trees, and moss are all plants.'
      ],
      alts: ['plants', 'plan', 'planned', 'planet'],
      pic: { bg: 'meadow', items: [['sun', 200, 30, 16], ['rays', 200, 30, 120, 90], ['sp', 'fireweed', 120, 140, 100]] }
    },
    {
      id: 'animal', word: 'animal', group: 'food', lo: '7-1-02', core: true,
      def: 'A living thing that moves around to find food.',
      sentence: 'A deer is an animal that eats plants.',
      facts: [
        'Animals cannot make their own food.',
        'People are animals too.',
        'Animals eat plants or other animals.',
        'Insects, fish, frogs, and birds are all animals.',
        'Animals get energy from their food.'
      ],
      alts: ['animals', 'an animal', 'aminal', 'enamel'],
      pic: { bg: 'meadow', items: [['sp', 'muleDeer', 70, 142, 80], ['sp', 'grasshopper', 150, 140, 18], ['sp', 'warbler', 196, 70, 24], ['sp', 'leopardFrog', 206, 142, 18]] }
    },
    {
      id: 'energy', word: 'energy', group: 'food', lo: '7-1-02', core: true,
      def: 'What living things need to move and grow.',
      sentence: 'Food gives animals energy.',
      facts: [
        'Energy gets smaller at each step up a food chain.',
        'Almost all energy in food starts with the sun.',
        'Each living thing uses most of its energy just to live.',
        'Only a little energy passes to the next animal.',
        'That is why there are few top predators.'
      ],
      alts: ['energies', 'and energy', 'in energy', 'inner g'],
      pic: { bg: 'meadow', items: [['sun', 26, 30, 15], ['arrow', 42, 46, 56, 64], ['sp', 'fescue', 66, 138, 40], ['bolt', 66, 74, 1.5], ['arrow', 92, 120, 118, 120], ['sp', 'hare', 146, 140, 36], ['bolt', 146, 82, 0.85], ['arrow', 170, 120, 190, 120], ['sp', 'lynx', 214, 140, 46], ['bolt', 214, 76, 0.42]] }
    },
    {
      id: 'foodchain', word: 'food chain', group: 'food', lo: '7-1-02', core: true,
      def: 'Shows who eats whom, one step at a time.',
      sentence: 'Grass, hare, then lynx is a food chain.',
      facts: [
        'The arrow points from the food to the eater.',
        'A food chain starts with a plant.',
        'Energy gets smaller at each step.',
        'Most food chains have only three or four steps.',
        'Grass, then grasshopper, then owl, is a food chain.'
      ],
      alts: ['foodchain', 'food chains', 'food change'],
      early: ['chain', 'food'],
      pic: { bg: 'plain', items: [['sp', 'fescue', 36, 116, 40], ['arrow', 64, 100, 90, 100], ['sp', 'hare', 122, 116, 40], ['arrow', 152, 100, 176, 100], ['sp', 'lynx', 208, 116, 52]] }
    },
    {
      id: 'producer', word: 'producer', group: 'food', lo: '7-1-02', core: true,
      def: 'A living thing that makes food from sunlight.',
      sentence: 'Grass is a producer.',
      facts: [
        'Plants are producers.',
        'Producers use sunlight to make food.',
        'Every food chain starts with a producer.',
        'Algae in lakes are producers too.',
        'Without producers, animals would have no food.'
      ],
      alts: ['producers', 'produce her', 'pro deuce her', 'produce'],
      pic: { bg: 'meadow', items: [['sun', 34, 34, 17], ['rays', 34, 34, 120, 80], ['sp', 'aspen', 120, 140, 105], ['sp', 'fescue', 190, 140, 32], ['sp', 'cattail', 224, 142, 56]] }
    },
    {
      id: 'consumer', word: 'consumer', group: 'food', lo: '7-1-02', core: true,
      def: 'A living thing that eats other living things.',
      sentence: 'A hare is a consumer.',
      facts: [
        'Consumers cannot make their own food.',
        'All animals are consumers.',
        'People are consumers too.',
        'A hare eats plants. A lynx eats hares.',
        'Consumers get their energy by eating.'
      ],
      alts: ['consumers', 'con sumer', 'consume her', 'consume'],
      pic: { bg: 'meadow', items: [['sp', 'willow', 60, 140, 80], ['sp', 'hare', 128, 142, 56, -1], ['munch', 100, 108]] }
    },
    {
      id: 'decomposer', word: 'decomposer', group: 'food', lo: '7-1-02', core: true,
      def: 'Breaks down dead things and feeds the soil.',
      sentence: 'A mushroom is a decomposer.',
      facts: [
        'Decomposers are important members of every ecosystem.',
        'Mushrooms and bacteria are decomposers.',
        'They break down dead plants and animals.',
        'They put food back into the soil.',
        'Plants use that food in the soil to grow.',
        'Without them, dead things would pile up.'
      ],
      alts: ['decomposers', 'decompose', 'the composer', 'de composer', 'composer'],
      pic: { bg: 'soil', items: [['log', 104, 113, 1.7], ['sp', 'fungi', 76, 90, 24], ['sp', 'fungi', 124, 90, 20], ['sp', 'millipede', 204, 113, 18], ['dots', 120, 138]] }
    },
    {
      id: 'predator', word: 'predator', group: 'food', lo: '7-1-02', core: false,
      def: 'An animal that hunts other animals for food.',
      sentence: 'A wolf is a predator.',
      facts: [
        'Wolves, owls, and lynx are predators.',
        'Predators keep prey numbers in balance.',
        'A predator can also be prey.',
        'There are few predators at the top of a food chain.'
      ],
      alts: ['predators', 'predate her', 'pred a tor', 'predictor'],
      pic: { bg: 'forest', items: [['sp', 'spruce', 26, 136, 100], ['sp', 'wolf', 92, 142, 66], ['speed', 150, 120], ['sp', 'hare', 196, 142, 32]] }
    },
    {
      id: 'prey', word: 'prey', group: 'food', lo: '7-1-02', core: false,
      def: 'An animal that is hunted and eaten.',
      sentence: 'A hare is prey for a lynx.',
      facts: [
        'Hares, mice, and deer are prey.',
        'Prey hide, or run fast, to stay safe.',
        'Many prey animals have lots of babies.',
        'One animal can be both prey and predator.'
      ],
      alts: ['pray', 'pre', 'prayer', 'prey animal', 'pray animal', 'pay'],
      pic: { bg: 'forest', items: [['sp', 'spruce', 210, 136, 110], ['sp', 'hare', 120, 142, 60], ['eyes', 206, 86], ['sp', 'willow', 50, 140, 60]] }
    },
    {
      id: 'foodweb', word: 'food web', group: 'food', lo: '7-1-02', core: false,
      def: 'Many chains of who eats whom, joined together.',
      sentence: 'A food web shows many links.',
      facts: [
        'Most animals eat more than one kind of food.',
        'A food web is more real than a food chain.',
        'If one animal disappears, many others change.',
        'The arrows point from the food to the eater.'
      ],
      alts: ['foodweb', 'food webs', 'food wed'],
      early: ['web'],
      pic: { bg: 'plain', items: [['sp', 'fescue', 40, 150, 24], ['sp', 'willow', 120, 150, 34], ['sp', 'grasshopper', 210, 150, 14], ['sp', 'hare', 70, 92, 28], ['sp', 'groundSquirrel', 172, 92, 22], ['sp', 'coyote', 120, 40, 32], ['arrow', 44, 126, 62, 96], ['arrow', 114, 128, 84, 96], ['arrow', 126, 128, 160, 96], ['arrow', 200, 130, 182, 96], ['arrow', 78, 72, 106, 46], ['arrow', 166, 72, 136, 46]] }
    },

    // ───────────── Many kinds ─────────────
    {
      id: 'species', word: 'species', group: 'kinds', lo: '7-1-03', core: true,
      def: 'One kind of living thing.',
      sentence: 'A moose is one species.',
      facts: [
        'Members of one species can have young together.',
        'Wolves and coyotes are different species.',
        'Alberta has thousands of species.',
        'Many species in one place keeps it healthy.'
      ],
      alts: ['specie', 'speeches', 'spices', 'spee sees', 'species of'],
      pic: { bg: 'meadow', items: [['sp', 'moose', 60, 142, 70], ['sp', 'moose', 140, 142, 90, -1], ['sp', 'moose', 206, 142, 62]] }
    },
    {
      id: 'biodiversity', word: 'biodiversity', group: 'kinds', lo: '7-1-03', core: false,
      def: 'Many different kinds of living things in one place.',
      sentence: 'A wetland has high biodiversity.',
      facts: [
        'Bio means life. Diversity means many kinds.',
        'More species make an ecosystem stronger.',
        'High biodiversity helps nature handle change.',
        'Losing species lowers biodiversity.'
      ],
      alts: ['bio diversity', 'by a diversity', 'biodiverse', 'bio-diversity', 'by diversity'],
      pic: { bg: 'wetland', items: [['sp', 'cattail', 22, 120, 55], ['sp', 'heron', 64, 122, 62], ['sp', 'mallard', 122, 116, 20], ['sp', 'warbler', 180, 50, 20], ['sp', 'leopardFrog', 160, 128, 14], ['sp', 'willow', 214, 120, 50], ['sp', 'bullTrout', 98, 148, 12]] }
    },

    // ───────────── Change and care ─────────────
    {
      id: 'fire', word: 'fire', group: 'change', lo: '7-1-04', core: true,
      def: 'A natural change that burns forest or grass.',
      sentence: 'Fire burned part of the forest.',
      facts: [
        'Fire is a natural part of many forests.',
        'Some pine cones open only after a fire.',
        'New plants grow fast after a fire.',
        'Lightning starts many forest fires.',
        'People can cause fires too.'
      ],
      alts: ['fires', 'far', 'fi', 'wildfire', 'forest fire'],
      pic: { bg: 'forest', items: [['sp', 'spruce', 36, 140, 100], ['fire', 120, 140, 1.3], ['sp', 'spruce', 200, 140, 100], ['fire', 200, 140, 0.9], ['smoke', 160, 40]] }
    },
    {
      id: 'flood', word: 'flood', group: 'change', lo: '7-1-04', core: true,
      def: 'Lots of water covers land that is usually dry.',
      sentence: 'The flood covered the river valley.',
      facts: [
        'Southern Alberta had a big flood in 2013.',
        'Floods carry new soil onto the land.',
        'Cottonwood trees need floods to start new seedlings.',
        'Wetlands soak up water and slow floods.',
        'Floods can wash away animal homes.'
      ],
      alts: ['floods', 'flud', 'flooded', 'blood', 'flooding'],
      pic: { bg: 'flood', items: [['cloud', 60, 30, 1.1], ['cloud', 170, 26, 0.9], ['drops', 56, 54], ['drops', 166, 50], ['sp', 'cottonwood', 196, 112, 90], ['fence', 70, 116]] }
    },
    {
      id: 'pollution', word: 'pollution', group: 'change', lo: '7-1-04', core: true,
      def: 'Harmful things people put in air, land, or water.',
      sentence: 'Trash in the lake is pollution.',
      facts: [
        'Pollution can make plants and animals sick.',
        'An oil spill is pollution.',
        'Smoke from cars and factories pollutes the air.',
        'Pollution in water can travel far.',
        'Picking up trash helps stop pollution.'
      ],
      alts: ['polution', 'pollutions', 'pollute', 'pollusion', 'a pollution'],
      pic: { bg: 'wetland', items: [['factory', 196, 92], ['smoke', 186, 22], ['trash', 70, 128, 1], ['trash', 130, 134, 0.8], ['oil', 104, 122], ['sp', 'mallard', 160, 118, 20]] }
    },
    {
      id: 'care', word: 'care', group: 'change', lo: '7-1-04', core: true,
      def: 'Looking after the land, water, and animals.',
      sentence: 'We take care of our wetland.',
      facts: [
        'People are part of nature, not outside it.',
        'Indigenous peoples have cared for this land for thousands of years.',
        'Taking only what you need is caring for the land.',
        'Planting trees is one way to care.',
        'Caring for the land is called stewardship.'
      ],
      alts: ['take care', 'caring', 'cair', 'kare', 'cares', 'stewardship'],
      pic: { bg: 'meadow', items: [['person', 'kid', 70, 142, 80], ['sapling', 120, 142], ['person', 'scouts', 186, 142, 70], ['heart', 120, 70]] }
    },
    {
      id: 'invasive', word: 'invasive', group: 'change', lo: '7-1-04', core: false,
      def: 'A new species that spreads and causes harm.',
      sentence: 'Leafy spurge is an invasive plant.',
      facts: [
        'Invasive species come from other places.',
        'They spread fast and crowd out local species.',
        'Alberta checks boats to keep zebra mussels out.',
        'Clean your boots and boats to stop them spreading.'
      ],
      alts: ['invasive species', 'in vasive', 'evasive', 'invasives', 'invade'],
      pic: { bg: 'prairie', items: [['spurge', 40, 140], ['spurge', 80, 142], ['spurge', 120, 140], ['spurge', 160, 142], ['sp', 'fescue', 206, 140, 22], ['spurge', 236, 141]] }
    },
    {
      id: 'habitatloss', word: 'habitat loss', group: 'change', lo: '7-1-04', core: false,
      def: 'When the homes of plants and animals are destroyed.',
      sentence: 'Cutting the forest causes habitat loss.',
      facts: [
        'Nature does not always recover from habitat loss.',
        'Habitat loss is the biggest danger to wildlife.',
        'Roads, farms, and towns take over habitats.',
        'Woodland caribou in Alberta are losing their forest.'
      ],
      alts: ['habitat lost', 'habitats lost', 'habitat loses', 'loss of habitat'],
      early: ['habitat', 'loss'],
      pic: { bg: 'meadow', items: [['stump', 40, 142], ['stump', 84, 144], ['stump', 128, 142], ['sp', 'spruce', 210, 140, 100], ['sp', 'caribou', 170, 142, 60, -1], ['road', 0, 150]] }
    }
  ];

  const api = { unit: 'Interactions and Ecosystems', unitCode: '7-1', key: 'interactions-ecosystems', GROUPS, WORDS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else { root.ST = root.ST || {}; root.ST.words = api; }
})(typeof window !== 'undefined' ? window : globalThis);
