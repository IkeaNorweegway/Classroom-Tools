/* Valley Ranger · species.js
   Content (main session; do not change the wording in a build): the journal species, field notes,
   rare-find subjects and people, with each one's silhouette cue for the art.
   Source: design v2 §12 and v1 §5. Statuses are Alberta's; confirm before release (design §20).
   role: producer | primary | secondary | tertiary | omnivore | decomposer
   size: height in logical px at scale 1 (the ranger is about 100). pose: what the default drawing shows. */
(function (root) {
  'use strict';
  var SPECIES = [
    // ── v1 journal (24) ──
    { id: 'fescue', name: 'Rough fescue', regions: [3, 2], role: 'producer', eats: 'sunlight', cue: 'Tufted round bunch of fine blades', size: 34, colours: ['#7c9a48'], pose: 'clump' },
    { id: 'willow', name: 'Willow', regions: [1, 5], role: 'producer', eats: 'sunlight', cue: 'Many thin stems fanning up from one base, narrow leaves', size: 80, colours: ['#6c5a3a', '#7fae58'], pose: 'shrub' },
    { id: 'aspen', name: 'Trembling aspen', regions: [2, 5, 4], role: 'producer', eats: 'sunlight', cue: 'Straight white trunk with black marks, round leaves', size: 150, colours: ['#eef0ea', '#6fa44c'], pose: 'tree' },
    { id: 'spruce', name: 'White spruce', regions: [4, 5], role: 'producer', eats: 'sunlight', cue: 'Tall narrow cone, layered branches', size: 160, colours: ['#2f5b40'], pose: 'tree' },
    { id: 'cattail', name: 'Cattail', regions: [1], role: 'producer', eats: 'sunlight', cue: 'Tall blades with a brown "hot dog" head', size: 70, colours: ['#4d7a3c', '#6b4a2c'], pose: 'clump' },
    { id: 'lichen', name: 'Reindeer lichen', regions: [4], role: 'producer', note: 'An alga and a fungus living together', eats: 'sunlight', cue: 'Pale grey-green branched mat on the ground', size: 14, colours: ['#d9dccb'], pose: 'mat' },
    { id: 'elk', name: 'Elk', regions: [5, 2], role: 'primary', eats: 'Grass, willow, aspen', cue: 'Big body, dark neck mane, branched antlers swept back, pale rump', size: 120, colours: ['#9a6a3e', '#5a3a22', '#e8d4b0'], pose: 'standing' },
    { id: 'moose', name: 'Moose', regions: [4, 1], role: 'primary', eats: 'Willow, water plants', cue: 'Shoulder hump, long drooping face, flap of skin (bell) under the chin, long legs', size: 140, colours: ['#3e2c20'], pose: 'standing' },
    { id: 'hare', name: 'Snowshoe hare', regions: [4], role: 'primary', eats: 'Willow, shrubs, bark', cue: 'Long ears, huge hind feet; brown in summer, white in winter', size: 28, colours: ['#8a6a4a', '#f4f4f0'], pose: 'sitting' },
    { id: 'beaver', name: 'Beaver', regions: [1], role: 'primary', eats: 'Aspen and willow bark', cue: 'Round brown body, flat paddle-shaped tail', size: 30, colours: ['#6b4a2c', '#3a2a1c'], pose: 'standing' },
    { id: 'caribou', name: 'Woodland caribou', regions: [4], role: 'primary', eats: 'Lichen', cue: 'Antlers on both sexes, pale neck and mane, big round hooves', size: 115, colours: ['#6a5644', '#eee7da'], pose: 'standing', atRisk: 'Threatened' },
    { id: 'pronghorn', name: 'Pronghorn', regions: [3], role: 'primary', eats: 'Grass, sage', cue: 'Short pronged horns, white rump and white neck bands, slim legs', size: 85, colours: ['#c28a4a', '#fbf6ee'], pose: 'standing' },
    { id: 'mallard', name: 'Mallard', regions: [1], role: 'primary', note: 'Mostly plants, some insects', eats: 'Water plants, seeds, insects', cue: 'Duck with a green head (male) and a curled-up tail feather', size: 26, colours: ['#2f7a4a', '#9a8a70'], pose: 'swimming' },
    { id: 'mayfly', name: 'Mayfly (larva)', regions: [1, 5], role: 'primary', eats: 'Algae, dead leaves', cue: 'Small insect with three long tail threads', size: 10, colours: ['#6b5a3a'], pose: 'underwater' },
    { id: 'wolf', name: 'Gray wolf', regions: [5, 4], role: 'secondary', note: 'Top consumer', eats: 'Elk, moose, caribou, hare', cue: 'Long legs, long straight tail held low, big feet', size: 80, colours: ['#8a8a84', '#5a5a56'], pose: 'walking' },
    { id: 'lynx', name: 'Canada lynx', regions: [4], role: 'secondary', eats: 'Snowshoe hare', cue: 'Black ear tufts, very short black-tipped tail, big furry feet', size: 55, colours: ['#a89a80'], pose: 'walking' },
    { id: 'burrowingOwl', name: 'Burrowing owl', regions: [3], role: 'secondary', eats: 'Grasshoppers, mice', cue: 'Small owl on long legs, round head with no ear tufts', size: 24, colours: ['#a07a4a', '#efe4cc'], pose: 'standing', atRisk: 'Endangered' },
    { id: 'bullTrout', name: 'Bull trout', regions: [5, 1], role: 'secondary', eats: 'Mayflies, small fish', cue: 'Long fish with pale spots, no black marks on the back fin', size: 22, colours: ['#5a6a5a', '#e9b8a0'], pose: 'underwater', atRisk: 'Threatened' },
    { id: 'leopardFrog', name: 'Northern leopard frog', regions: [1], role: 'secondary', eats: 'Insects', cue: 'Green frog with round dark spots ringed in pale', size: 14, colours: ['#6aa04a', '#2f4a2a'], pose: 'sitting', atRisk: 'Threatened' },
    { id: 'warbler', name: 'Yellow warbler', regions: [1], role: 'secondary', eats: 'Insects', cue: 'Small bright yellow songbird with a thin pointed beak', size: 14, colours: ['#f2d23a'], pose: 'perched' },
    { id: 'heron', name: 'Great blue heron', regions: [1], role: 'tertiary', eats: 'Fish, frogs', cue: 'S-shaped neck, dagger beak, very long legs', size: 95, colours: ['#7a8a9a'], pose: 'wading' },
    { id: 'grizzly', name: 'Grizzly bear', regions: [6, 5], role: 'omnivore', note: 'Feeds at several levels', eats: 'Roots, berries, elk calves, ground squirrels', cue: 'Big shoulder hump, dished face, long front claws', size: 110, colours: ['#7a5a3a', '#b89a70'], pose: 'walking', atRisk: 'Threatened' },
    { id: 'fungi', name: 'Fungi (shelf fungus, mushrooms)', regions: [4, 1], role: 'decomposer', eats: 'Dead wood and leaves', cue: 'Half-round shelf on a log; mushroom caps on stems', size: 22, colours: ['#c9a46a', '#f0e6d0'], pose: 'on log' },
    { id: 'bacteria', name: 'Soil bacteria', regions: [1, 2, 3, 4, 5, 6], role: 'decomposer', eats: 'Dead matter', cue: 'A soft glow in the soil; the card shows rods and dots under a microscope', size: 30, colours: ['#d8f0a0'], pose: 'glow' },
    // ── added in v2 (21; the design says 20: count to confirm with the teacher) ──
    { id: 'groundSquirrel', name: 'Richardson\'s ground squirrel', regions: [2, 3], role: 'primary', eats: 'Grass, seeds, crops', cue: 'Plump tan rodent standing straight up like a post, short thin tail', size: 20, colours: ['#b8955e'], pose: 'standing up' },
    { id: 'swainsons', name: 'Swainson\'s hawk', regions: [2], role: 'secondary', eats: 'Ground squirrels, grasshoppers', cue: 'Hawk with a dark brown chest band ("bib") and pale throat', size: 32, colours: ['#6a4a30', '#f0e4cc'], pose: 'perched' },
    { id: 'badger', name: 'American badger', regions: [2, 3], role: 'secondary', eats: 'Ground squirrels', cue: 'Low flat wide body, white stripe from nose over the head, long front claws', size: 26, colours: ['#8a7a66', '#f4f0e8', '#2a2a2a'], pose: 'walking' },
    { id: 'coyote', name: 'Coyote', regions: [2, 3], role: 'secondary', note: 'Also eats berries: an omnivore', eats: 'Mice, ground squirrels, hares, berries', cue: 'Like a small wolf: big pointed ears, bushy tail held down', size: 55, colours: ['#b0946a'], pose: 'walking' },
    { id: 'magpie', name: 'Black-billed magpie', regions: [2], role: 'omnivore', eats: 'Insects, seeds, scraps, eggs', cue: 'Black and white bird with a very long tail', size: 30, colours: ['#1f2a24', '#ffffff'], pose: 'perched' },
    { id: 'grasshopper', name: 'Grasshopper', regions: [3, 2], role: 'primary', eats: 'Grass and leaves', cue: 'Long body, big bent jumping hind legs', size: 10, colours: ['#8a9a4a'], pose: 'on grass' },
    { id: 'sharptail', name: 'Sharp-tailed grouse', regions: [3], role: 'primary', note: 'Also eats insects in summer', eats: 'Buds, seeds, insects', cue: 'Plump speckled ground bird with a short pointed tail', size: 30, colours: ['#a08a6a'], pose: 'standing' },
    { id: 'ferruginous', name: 'Ferruginous hawk', regions: [3], role: 'secondary', eats: 'Ground squirrels', cue: 'Big pale hawk with rusty-red back and legs', size: 38, colours: ['#f4ece0', '#b5582e'], pose: 'perched', atRisk: 'Endangered' },
    { id: 'sage', name: 'Prairie sage', regions: [3, 7], role: 'producer', eats: 'sunlight', cue: 'Low silver-grey bush of soft leaves', size: 26, colours: ['#9fae9b'], pose: 'clump' },
    { id: 'blackSpruce', name: 'Black spruce', regions: [4], role: 'producer', eats: 'sunlight', cue: 'Thin scraggly spruce with a club of branches at the top, in wet ground', size: 120, colours: ['#3a5a3c'], pose: 'tree' },
    { id: 'redSquirrel', name: 'Red squirrel', regions: [4], role: 'primary', eats: 'Spruce cone seeds', cue: 'Small red-brown squirrel with a bushy tail curled up its back', size: 16, colours: ['#a8582e'], pose: 'on branch' },
    { id: 'fireweed', name: 'Fireweed', regions: [5], role: 'producer', eats: 'sunlight', cue: 'Tall stalk topped with a spike of pink-purple flowers', size: 60, colours: ['#4d7a3c', '#d64a9a'], pose: 'clump' },
    { id: 'muleDeer', name: 'Mule deer', regions: [5, 2], role: 'primary', eats: 'Shrubs, grass', cue: 'Very large ears, black-tipped tail, forked antlers', size: 80, colours: ['#8a7660'], pose: 'standing' },
    { id: 'whitebark', name: 'Whitebark pine', regions: [6], role: 'producer', eats: 'sunlight', cue: 'Short, twisted pine with a spreading top, at the treeline', size: 110, colours: ['#6a5a48', '#4f6b4a'], pose: 'tree', atRisk: 'Endangered' },
    { id: 'bighorn', name: 'Bighorn sheep', regions: [6], role: 'primary', eats: 'Grass, shrubs', cue: 'Heavy curled horns (ram), white rump, stocky body', size: 80, colours: ['#8a6a4a', '#f4eee2'], pose: 'standing' },
    { id: 'pika', name: 'American pika', regions: [6], role: 'primary', eats: 'Grass and flowers', cue: 'Tiny round grey-brown ball with round ears and no tail, on rocks', size: 12, colours: ['#8a7a6a'], pose: 'on rock' },
    { id: 'nutcracker', name: 'Clark\'s nutcracker', regions: [6], role: 'primary', note: 'Also eats insects', eats: 'Whitebark pine seeds, insects', cue: 'Grey bird with black and white wings and a long pointed black beak', size: 26, colours: ['#a6a8a6', '#1f2a24'], pose: 'perched' },
    { id: 'cottonwood', name: 'Plains cottonwood', regions: [7], role: 'producer', eats: 'sunlight', cue: 'Huge spreading tree with a thick grey furrowed trunk, by the river', size: 170, colours: ['#8a7a66', '#5f8a47'], pose: 'tree' },
    { id: 'rattlesnake', name: 'Prairie rattlesnake', regions: [7], role: 'secondary', eats: 'Mice, ground squirrels', cue: 'Thick blotched snake in an S-coil with a rattle at the tail', size: 16, colours: ['#a8925e', '#6a5232'], pose: 'coiled' },
    { id: 'hornedLizard', name: 'Greater short-horned lizard', regions: [7], role: 'secondary', eats: 'Ants, beetles', cue: 'Flat round body like a pancake, short horns around the back of the head', size: 8, colours: ['#b8a07a'], pose: 'on ground', atRisk: 'Endangered' },
    { id: 'goldenEagle', name: 'Golden eagle', regions: [7, 6], role: 'tertiary', eats: 'Ground squirrels, hares, grouse', cue: 'Very big dark brown eagle with a golden nape and feathered legs', size: 48, colours: ['#4a3422', '#c89a4a'], pose: 'perched' }
  ];

  // Field notes: not journal entries; they count for Decomposer Day (design §12). Earthworms left out on purpose.
  var FIELD_NOTES = [
    { id: 'millipede', name: 'Millipede', role: 'decomposer', eats: 'Dead leaves', cue: 'Long round-bodied many-legged creature, curled in a spiral', size: 8, colours: ['#4a3a2a'], where: 'Underground layer, boreal and parkland' },
    { id: 'carrionBeetle', name: 'Carrion beetle', role: 'decomposer', eats: 'Dead animals', cue: 'Black beetle with orange bands across its back', size: 7, colours: ['#1f1f1f', '#e08a2a'], where: 'Underground layer, foothills and prairie' },
    { id: 'springtail', name: 'Springtail', role: 'decomposer', eats: 'Fungi and rotting leaves', cue: 'Tiny grey-blue speck that flips into the air', size: 4, colours: ['#7a8a9a'], where: 'Leaf litter in the boreal; on snow in late winter' },
    { id: 'slimeMould', name: 'Slime mould', role: 'decomposer', eats: 'Bacteria on rotting wood', cue: 'Bright yellow spreading blob on a log', size: 10, colours: ['#f2d23a'], where: 'Wet logs in the boreal, summer' }
  ];

  // Rare finds: the art is a scene, not just the animal (ids match regions.js RARES).
  var RARE_ART = {
    frogEggs: 'Clear jelly clumps with black dots, in shallow marsh water among cattail stems',
    badger: 'Badger head-first in a fresh hole, dirt flying, a ground squirrel diving into the next hole',
    swiftFox: 'Tiny pale fox with big ears and a black-tipped tail beside a low mound at dusk',
    owlBurrow: 'Burrowing owl standing on the dirt mound at a burrow mouth, bobbing',
    lek: 'Three sharp-tailed grouse with wings held out and tails up, stamping on a flattened patch',
    pronghornFence: 'Pronghorn on its knees crawling under the bottom wire of a fence',
    flyingSquirrel: 'Flying squirrel gliding between spruce trunks with the skin between its legs spread',
    rootFungi: 'Underground cutaway: spruce roots wrapped in white threads',
    lynxKits: 'Lynx with two small kittens at the edge of spruce at night',
    redd: 'Bull trout fanning a clean oval of gravel on the creek bottom',
    fireweedBees: 'Honey bees on pink fireweed spikes over black burned stumps',
    wolverine: 'Wolverine loping across a snowfield: low, broad, bushy tail, pale band on its side',
    nutcracker: 'Nutcracker pushing seeds into a small hole in the slope beside a whitebark pine',
    pikaHay: 'Pika carrying a mouthful of grass and flowers to a pile under a rock',
    yuccaMoth: 'Small white moth on a cream soapweed flower at night',
    cottonSeedlings: 'Rows of tiny cottonwood seedlings on a fresh, wet sand bar'
  };

  // People (no species art rules; flat figures in the ranger's style, 2 px outline).
  var PEOPLE = [
    { id: 'sam', name: 'Sam', role: 'Station chief', look: 'Grey ranger shirt, flat-brim hat, reading glasses on a cord, holds a radio' },
    { id: 'dale', name: 'Dale', role: 'Rancher at Box K', look: 'Cowboy hat, denim jacket, work gloves' },
    { id: 'ruiz', name: 'Mayor Ruiz', role: 'Mayor of Pine Bend', look: 'Blazer, scarf, clipboard' },
    { id: 'tamsin', name: 'Ranger Tamsin', role: 'Prairie ranger', look: 'Ranger uniform, sun hat, binoculars' },
    { id: 'okafor', name: 'Ranger Okafor', role: 'Parkland ranger', look: 'Ranger uniform, ball cap, tablet' },
    { id: 'lindqvist', name: 'Ranger Lindqvist', role: 'Boreal ranger', look: 'Ranger uniform, wool toque, snowshoes on the pack' },
    { id: 'haldane', name: 'Ranger Haldane', role: 'Foothills ranger', look: 'Ranger uniform, fire-crew helmet clipped to the pack' },
    { id: 'moreau', name: 'Ranger Moreau', role: 'Rockies ranger', look: 'Ranger uniform, climbing helmet, rope coil' },
    { id: 'delgado', name: 'Ranger Delgado', role: 'Coulee Bend ranger', look: 'Ranger uniform, wide sun hat, snake tongs' },
    { id: 'elder', name: 'The Elder', role: 'Knowledge keeper (placeholder name)', look: 'Warm jacket and a plain cap; no regalia or ceremonial items (design §19)' },
    { id: 'scouts', name: 'Pine Bend scouts', role: 'Volunteers', look: 'Two kids in scout neckerchiefs with litter bags' },
    { id: 'kid', name: 'A kid in Pine Bend', role: 'Found the hawk', look: 'Kid with a bike helmet holding a cardboard box' }
  ];

  var ROLE_NAME = { producer: 'Producer', primary: 'Primary consumer', secondary: 'Secondary consumer', tertiary: 'Tertiary consumer', omnivore: 'Omnivore (several levels)', decomposer: 'Decomposer' };

  var OUT = { SPECIES: SPECIES, FIELD_NOTES: FIELD_NOTES, RARE_ART: RARE_ART, PEOPLE: PEOPLE, ROLE_NAME: ROLE_NAME };
  (root.VR = root.VR || {}).species = OUT;
})(this);
