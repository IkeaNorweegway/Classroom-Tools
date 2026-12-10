/* Valley Ranger · signs.js
   Content (main session; do not change the wording in a build): every animal sign and its
   three levels of identification (design §8).
     l1: first sighting. For a rare-find sign it always says it looks like nothing seen before.
     l2: second sighting: the group.
     l3: third sighting (or a right guess): the name plus one clue to where the animal is.
     tell: the one feature that tells this sign apart. A wrong guess of THIS species reads
           "Doesn't fit. " + tell (e.g. guessing wolf for a lynx track: "Doesn't fit. Wolf tracks show claw marks.").
   type: track | scat | chew | browse | call | feather | burrow | cache | other (journal Signs page groups).
   species: the journal species it identifies. Rare signs: `rare` (the rare find) and `answer` (the right
   guess: a journal species id or an EXTRA_NAMES id).
   at: x positions (screens) in its region; strip 'ghost' unless the region is 7 (coulee).
   when: seasons (0 spring, 1 summer, 2 fall, 3 winter) and phases (0 dawn, 1 day, 2 dusk, 3 night); missing = any.
   Calls show as a caption with a sound icon. */
(function (root) {
  'use strict';
  var SIGNS = [
    // ── R1 Wetland ──
    { id: 's-beaver', species: 'beaver', type: 'chew', region: 1, at: [10.4, 10.9, 11.45],
      l1: 'A tree stump chewed to a point.', l2: 'Rodent teeth marks, and wide ones.', l3: 'Beaver. Its pond and lodge will be close by.',
      tell: 'Beavers chew trees to a pencil point.' },
    { id: 's-mallard', species: 'mallard', type: 'feather', region: 1, at: [11.0, 11.9], when: { season: [0, 1, 2] },
      l1: 'A feather with a blue patch, floating by the reeds.', l2: 'A duck feather.', l3: 'Mallard. Dabbles for plants and seeds in shallow water.',
      tell: 'A mallard wing feather has a blue patch edged in white.' },
    { id: 's-mayfly', species: 'mayfly', type: 'other', region: 1, at: [10.2, 10.6], when: { season: [0, 1] },
      l1: 'Tiny empty insect skins stuck to the rocks.', l2: 'An insect that grew up in the water.', l3: 'Mayflies. Their larvae need clean, cold water.',
      tell: 'Mayflies leave empty skins with three tail threads.' },
    { id: 's-frog', species: 'leopardFrog', type: 'call', region: 1, at: [11.8, 12.1], when: { season: [0, 1], phase: [2, 3] },
      l1: 'A long snoring sound, then clucks, from the marsh.', l2: 'A frog calling.', l3: 'Northern leopard frog. It needs the marsh edge and clean water.',
      tell: 'Leopard frogs snore, then cluck.' },
    { id: 's-warbler', species: 'warbler', type: 'call', region: 1, at: [10.3, 10.8, 12.4], when: { season: [0, 1], phase: [0, 1] },
      l1: 'A bright song from the willows: sweet-sweet-sweet.', l2: 'A small songbird.', l3: 'Yellow warbler. It nests in the willows along the creek.',
      tell: 'Yellow warblers sing "sweet-sweet-sweet".' },
    { id: 's-heron', species: 'heron', type: 'track', region: 1, at: [11.72, 12.3], when: { season: [0, 1, 2] },
      l1: 'Long thin bird tracks in the mud: three toes forward, one back.', l2: 'A big wading bird.', l3: 'Great blue heron. It hunts fish and frogs in shallow water.',
      tell: 'Heron tracks are long, thin and as big as a hand.' },
    { id: 's-moose', species: 'moose', type: 'browse', region: 1, at: [10.1, 12.32],
      l1: 'Willow twigs bitten off high up, above my head.', l2: 'A very tall browsing animal, deer family.', l3: 'Moose. Look in the willows near water.',
      tell: 'Moose browse higher than any other animal here.' },
    // ── R2 Parkland ──
    { id: 's-squirrel', species: 'groundSquirrel', type: 'burrow', region: 2, at: [15.1, 15.4, 15.8], when: { season: [0, 1, 2] },
      l1: 'A small round hole with a mound of fresh dirt.', l2: 'A rodent burrow.', l3: 'Richardson\'s ground squirrel. They live in colonies in short grass.',
      tell: 'Ground squirrel holes are fist-sized, with fresh dirt.' },
    { id: 's-swainsons', species: 'swainsons', type: 'feather', region: 2, at: [15.3, 15.7], when: { season: [0, 1, 2] },
      l1: 'A long brown feather with dark bands, under a pole.', l2: 'A bird of prey feather.', l3: 'Swainson\'s hawk. It hunts ground squirrels and grasshoppers in open fields.',
      tell: 'Swainson\'s hawks leave long banded brown feathers in open country.' },
    { id: 's-badger', species: 'badger', type: 'burrow', region: 2, at: [15.6, 15.9],
      l1: 'A big hole dug wide, dirt thrown out in a fan.', l2: 'A digger with long claws, weasel family.', l3: 'American badger. It digs out ground squirrels.',
      tell: 'Badger holes are wider than they are tall.' },
    { id: 's-coyote', species: 'coyote', type: 'scat', region: 2, at: [13.3, 14.9, 15.65],
      l1: 'Twisted scat full of fur and small bones, by the trail.', l2: 'Dog family, a meat eater.', l3: 'Coyote. It eats mice, squirrels, berries, almost anything.',
      tell: 'Coyote scat is twisted and full of fur.' },
    { id: 's-magpie', species: 'magpie', type: 'call', region: 2, at: [13.6, 14.4], when: { phase: [0, 1, 2] },
      l1: 'Loud chattering from a bush: chek-chek-chek.', l2: 'A crow-family bird.', l3: 'Black-billed magpie. It eats almost anything, even scraps in town.',
      tell: 'Magpies chatter "chek-chek-chek".' },
    { id: 's-muledeer', species: 'muleDeer', type: 'track', region: 2, at: [13.2, 15.2],
      l1: 'A split hoof print, smaller than my hand.', l2: 'Deer family.', l3: 'Mule deer. Big ears; it browses shrubs on the hillsides.',
      tell: 'Mule deer prints are smaller than an elk\'s.' },
    // ── R3 Prairie ──
    { id: 's-pronghorn', species: 'pronghorn', type: 'track', region: 3, at: [16.8, 17.3],
      l1: 'A small heart-shaped hoof print in dry dirt.', l2: 'A hoofed grazer, built for running.', l3: 'Pronghorn. Open grassland with sage.',
      tell: 'Pronghorn prints are small, pointed hearts.' },
    { id: 's-owl', species: 'burrowingOwl', type: 'scat', region: 3, at: [17.9, 18.2], when: { season: [0, 1, 2] },
      l1: 'A small pile of grey pellets full of insect bits, by a hole.', l2: 'Coughed up by a bird of prey.', l3: 'Burrowing owl. It lives in old ground squirrel burrows.',
      tell: 'Burrowing owls leave pellets of insect bits at their burrows.' },
    { id: 's-grasshopper', species: 'grasshopper', type: 'chew', region: 3, at: [16.5, 17.6, 19.2], when: { season: [1, 2] },
      l1: 'Grass blades chewed ragged at the edges, and clicking in the heat.', l2: 'Insects eating the grass.', l3: 'Grasshoppers. Food for owls, hawks and grouse.',
      tell: 'Grasshoppers leave ragged, chewed edges.' },
    { id: 's-sharptail', species: 'sharptail', type: 'track', region: 3, at: [16.4, 18.6], when: { season: [3] },
      l1: 'Three-toed bird tracks in the snow, ending at a hollow.', l2: 'A ground bird, grouse family, that slept under the snow.', l3: 'Sharp-tailed grouse. It roosts in snow to keep warm.',
      tell: 'Grouse tracks end at a hollow where the bird slept in the snow.' },
    { id: 's-ferruginous', species: 'ferruginous', type: 'other', region: 3, at: [19.3],
      l1: 'A huge stick nest in a lone tree on the prairie.', l2: 'A bird of prey nest.', l3: 'Ferruginous hawk. The biggest hawk here, and it needs open prairie.',
      tell: 'Ferruginous hawks build huge stick nests in lone trees.' },
    // ── R4 Boreal ──
    { id: 's-hare', species: 'hare', type: 'track', region: 4, at: [6.4, 7.5, 8.8], when: { season: [3] },
      l1: 'Two big prints in front, two small behind, over and over.', l2: 'A hopping animal, rabbit family, with big furry feet.', l3: 'Snowshoe hare. Thick in the spruce and willow.',
      tell: 'Hare tracks show two big hind feet landing ahead of two small front feet.' },
    { id: 's-lynx', species: 'lynx', type: 'track', region: 4, at: [6.8, 8.2], when: { season: [3] },
      l1: 'A cat-like track. Small, no claw marks.', l2: 'Must be a big cat. Wide as my palm, 4 toes, no claws showing.', l3: 'Canada lynx. Big furry feet for snow. It\'ll be where the hares are.',
      tell: 'Lynx tracks are round, with no claw marks.' },
    { id: 's-caribou', species: 'caribou', type: 'other', region: 4, at: [7.2, 7.9], when: { season: [3] },
      l1: 'Holes pawed in the snow, down to the ground.', l2: 'Deer family, digging for food under the snow.', l3: 'Woodland caribou, digging for lichen in old forest.',
      tell: 'Caribou paw craters in the snow to reach lichen.' },
    { id: 's-wolf', species: 'wolf', type: 'track', region: 4, at: [8.3, 8.6],
      l1: 'A dog-like track, very big, with claws showing.', l2: 'Dog family, bigger than a coyote.', l3: 'Gray wolf. It follows the elk, moose and caribou, often along cut lines.',
      tell: 'Wolf tracks show claw marks.' },
    { id: 's-redsquirrel', species: 'redSquirrel', type: 'cache', region: 4, at: [6.6, 7.4],
      l1: 'A big pile of spruce cone scales at the foot of a tree.', l2: 'A rodent that eats the seeds from cones.', l3: 'Red squirrel. It stores cones in its pile for winter.',
      tell: 'Red squirrels leave big piles of cone scales.' },
    // ── R5 Foothills ──
    { id: 's-elk', species: 'elk', type: 'track', region: 5, at: [3.5, 4.4, 5.7],
      l1: 'A big split hoof print, rounded at the tips.', l2: 'Deer family, as long as my hand.', l3: 'Elk. They graze the meadows and browse willow by the creek.',
      tell: 'Elk prints are big and rounded.' },
    { id: 's-trout', species: 'bullTrout', type: 'other', region: 5, at: [4.85, 5.15], when: { season: [0, 1, 2] },
      l1: 'A long shadow holding still in a cold, deep pool.', l2: 'A big fish, trout family.', l3: 'Bull trout. It only lives where the water stays cold and clean.',
      tell: 'Bull trout have pale spots and no black on the back fin.' },
    { id: 's-grizzly-f', species: 'grizzly', type: 'other', region: 5, at: [3.3, 5.9], when: { season: [0, 1, 2] },
      l1: 'Big patches of dirt torn up, roots pulled out.', l2: 'Something with long claws, digging for food.', l3: 'Grizzly bear. It digs for roots and ground squirrels.',
      tell: 'Grizzlies tear up big patches digging for roots.' },
    // ── R6 Rockies ──
    { id: 's-bighorn', species: 'bighorn', type: 'track', region: 6, at: [0.9, 2.3],
      l1: 'Blocky hoof prints on a rocky ledge.', l2: 'A climber with hooves, sheep-and-goat family.', l3: 'Bighorn sheep. It grazes steep, grassy slopes.',
      tell: 'Bighorn prints are blocky, with straight edges.' },
    { id: 's-pika', species: 'pika', type: 'call', region: 6, at: [0.7, 1.2], when: { season: [0, 1, 2], phase: [0, 1] },
      l1: 'A sharp "eep!" from the rock pile.', l2: 'A small furry animal, rabbit family.', l3: 'American pika. It lives in high rock piles and needs cool summers.',
      tell: 'Pikas call a sharp "eep".' },
    { id: 's-nutcracker', species: 'nutcracker', type: 'chew', region: 6, at: [1.4, 1.7], when: { season: [1, 2] },
      l1: 'Pine cones torn open on a branch, the seeds gone.', l2: 'A bird with a strong beak, crow family.', l3: 'Clark\'s nutcracker. It eats and stores whitebark pine seeds.',
      tell: 'Nutcrackers tear whitebark cones open on the branch.' },
    { id: 's-grizzly-r', species: 'grizzly', type: 'track', region: 6, at: [2.4], when: { season: [0, 1, 2] },
      l1: 'A huge print with long claw marks far in front of the toes.', l2: 'A bear.', l3: 'Grizzly bear. Long front claws for digging.',
      tell: 'Grizzly claw marks sit far in front of the toes.' },
    // ── R7 Coulee Bend ──
    { id: 's-rattlesnake', species: 'rattlesnake', type: 'other', region: 7, at: [5.6, 10.8], when: { season: [0, 1, 2] },
      l1: 'A long dry skin, shed in one piece, by a rock.', l2: 'A snake.', l3: 'Prairie rattlesnake. It shelters in dens in the coulee slopes.',
      tell: 'A rattlesnake skin has rattle segments at the tail.' },
    { id: 's-lizard', species: 'hornedLizard', type: 'track', region: 7, at: [4.2, 11.6], when: { season: [1, 2], phase: [1] },
      l1: 'Tiny tracks with a tail line through the sand.', l2: 'A reptile with legs.', l3: 'Greater short-horned lizard. It lives on warm, dry coulee slopes.',
      tell: 'Lizard tracks have a tail line between the feet.' },
    { id: 's-eagle', species: 'goldenEagle', type: 'feather', region: 7, at: [6.8, 12.1],
      l1: 'A huge dark brown feather on a cliff ledge.', l2: 'A bird of prey, a very big one.', l3: 'Golden eagle. It hunts across the badlands, top of the food chain here.',
      tell: 'Golden eagle feathers are huge and dark brown.' },

    // ── Rare-find signs (16): the first look always says it's new; level 3 points to the find ──
    { id: 'r-frogEggs', rare: 'frogEggs', answer: 'leopardFrog', type: 'other', region: 1, at: [11.9], when: { season: [0] },
      l1: 'Clear jelly in the water. This looks like nothing I\'ve seen before.', l2: 'Eggs of something that lives in water.', l3: 'Frog eggs! Search the shallow marsh by day in spring.' },
    { id: 'r-badger', rare: 'badger', answer: 'badger', type: 'burrow', region: 2, at: [15.35], when: { season: [1] },
      l1: 'A fresh hole as wide as a dinner plate. This looks like nothing I\'ve seen before.', l2: 'Something big dug out a burrow, fast.', l3: 'A badger dug out a ground squirrel here. Watch the hay field at dusk in summer.' },
    { id: 'r-swiftFox', rare: 'swiftFox', answer: 'swiftFox', type: 'track', region: 3, at: [18.9],
      l1: 'Tiny dog-like tracks. This track looks like nothing I\'ve seen before.', l2: 'Dog family, and very small.', l3: 'Swift fox. Watch near the low mound at dusk.' },
    { id: 'r-owlBurrow', rare: 'owlBurrow', answer: 'burrowingOwl', type: 'track', region: 3, at: [18.05], when: { season: [1] },
      l1: 'Long-legged tracks around a burrow. This looks like nothing I\'ve seen before.', l2: 'A bird, not a squirrel, uses this hole.', l3: 'A burrowing owl lives here. Come back at dusk in summer.' },
    { id: 'r-lek', rare: 'lek', answer: 'sharptail', type: 'track', region: 3, at: [17.5], when: { season: [0] },
      l1: 'Grass trampled flat in a circle, covered in bird tracks. This looks like nothing I\'ve seen before.', l2: 'Grouse family: lots of them, in one spot.', l3: 'A sharp-tailed grouse dancing ground. Come at dawn in spring, with the scope.' },
    { id: 'r-pronghornFence', rare: 'pronghornFence', answer: 'pronghorn', type: 'other', region: 3, at: [16.7, 19.0], when: { season: [2] },
      l1: 'Tan-and-white hair on the bottom wire. This looks like nothing I\'ve seen before.', l2: 'A hoofed grazer squeezed under this wire.', l3: 'Pronghorn crawl under fences. Set a camera at a fence with a high bottom wire, in the fall.' },
    { id: 'r-flyingSquirrel', rare: 'flyingSquirrel', answer: 'flyingSquirrel', type: 'call', region: 4, at: [7.6], when: { phase: [3] },
      l1: 'A squeak, then something lands on a trunk. This sounds like nothing I\'ve heard before.', l2: 'A small rodent that glides.', l3: 'Northern flying squirrel. Night only, in the old spruce.' },
    { id: 'r-rootFungi', rare: 'rootFungi', answer: 'fungi', type: 'other', region: 4, at: [7.05],
      l1: 'White threads all over these roots. This looks like nothing I\'ve seen before.', l2: 'A fungus, joined to the tree roots.', l3: 'Fungi trading nutrients with the spruce. Dig with the soil probe in old forest.' },
    { id: 'r-lynxKits', rare: 'lynxKits', answer: 'lynx', type: 'track', region: 4, at: [8.0], when: { season: [1] },
      l1: 'One big set of cat tracks and several tiny ones. This looks like nothing I\'ve seen before.', l2: 'A mother cat with young.', l3: 'A lynx with kittens. Night camera in summer, where the hares are thick.' },
    { id: 'r-redd', rare: 'redd', answer: 'bullTrout', type: 'other', region: 5, at: [5.12], when: { season: [2] },
      l1: 'A patch of clean, turned-over gravel in the creek. This looks like nothing I\'ve seen before.', l2: 'A fish dug a nest here.', l3: 'A bull trout spawning bed. Cold headwaters, at dawn in the fall.' },
    { id: 'r-fireweedBees', rare: 'fireweedBees', answer: 'honeyBee', type: 'call', region: 5, at: [3.6], when: { season: [1], phase: [1] },
      l1: 'A loud hum over the burn. This sounds like nothing I\'ve heard before.', l2: 'Insects feeding on flowers.', l3: 'Honey bees on fireweed. A burn in its fireweed stage, on summer days.' },
    { id: 'r-wolverine', rare: 'wolverine', answer: 'wolverine', type: 'track', region: 6, at: [0.4], when: { season: [3] },
      l1: 'Big five-toed tracks loping across the snow. This track looks like nothing I\'ve seen before.', l2: 'Weasel family, and very big.', l3: 'Wolverine. The high snowfield in winter, with the scope.' },
    { id: 'r-nutcracker', rare: 'nutcracker', answer: 'nutcracker', type: 'cache', region: 6, at: [1.55], when: { season: [2] },
      l1: 'Little holes in the slope, each with a few pine seeds. This looks like nothing I\'ve seen before.', l2: 'A bird hid food here.', l3: 'A Clark\'s nutcracker cache. Seeds it forgets can grow into new whitebark pines. Treeline, fall days.' },
    { id: 'r-pikaHay', rare: 'pikaHay', answer: 'pika', type: 'cache', region: 6, at: [0.85], when: { season: [1, 2] },
      l1: 'A pile of fresh-cut grass and flowers under a rock. This looks like nothing I\'ve seen before.', l2: 'Something is storing food for winter.', l3: 'A pika\'s haypile. Listen in the rock piles in late summer.' },
    { id: 'r-yuccaMoth', rare: 'yuccaMoth', answer: 'yuccaMoth', type: 'other', region: 7, at: [10.4], when: { season: [1, 2] },
      l1: 'Tiny holes in a soapweed pod. This looks like nothing I\'ve seen before.', l2: 'An insect grew up inside this pod.', l3: 'Yucca moth larvae. The moth pollinates the soapweed on summer nights; each needs the other.' },
    { id: 'r-cottonSeedlings', rare: 'cottonSeedlings', answer: 'cottonwood', type: 'other', region: 7, at: [8.4], when: { season: [0, 1] },
      l1: 'White fluff all over a fresh sand bar. This looks like nothing I\'ve seen before.', l2: 'Seeds from a tree, landed on bare wet sand.', l3: 'Cottonwood seed. Look on new sand the summer after a big spring flood.' }
  ];

  // Names a student can guess that are not journal species (rare-find animals), with their tells.
  var EXTRA_NAMES = [
    { id: 'swiftFox', name: 'Swift fox', region: 3, tell: 'Swift fox tracks are tiny, smaller than a coyote\'s.' },
    { id: 'flyingSquirrel', name: 'Northern flying squirrel', region: 4, tell: 'Flying squirrels are only out at night, gliding between trees.' },
    { id: 'honeyBee', name: 'Honey bee', region: 5, tell: 'Honey bees hum over flowers on sunny days.' },
    { id: 'wolverine', name: 'Wolverine', region: 6, tell: 'Wolverine tracks have five toes and land in pairs.' },
    { id: 'yuccaMoth', name: 'Yucca moth', region: 7, tell: 'Yucca moths live only with soapweed.' }
  ];
  // Tells for journal species that have no sign of their own (used only for wrong guesses).
  // Plants not listed here use: "Doesn't fit. [Name] is a plant. It leaves no tracks or calls."
  var TELLS = {
    fungi: 'Fungi grow as white threads and caps on dead wood and roots.',
    bacteria: 'Bacteria are too small to see without a microscope.',
    cottonwood: 'Cottonwood seeds float on white fluff.'
  };

  var TYPE_NAME = { track: 'Tracks', scat: 'Scat and pellets', chew: 'Chewing', browse: 'Browsing', call: 'Calls', feather: 'Feathers', burrow: 'Burrows', cache: 'Stored food', other: 'Other signs' };

  (root.VR = root.VR || {}).signs = { SIGNS: SIGNS, EXTRA_NAMES: EXTRA_NAMES, TELLS: TELLS, TYPE_NAME: TYPE_NAME };
})(this);
