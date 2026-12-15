/* Valley Ranger · regions.js
   Content tables for the whole game: regions, the two strips, landmarks, travel stops,
   gear, ranks, rumours and field-request pools. No logic and no DOM.
   Source of truth: _courses/grade-7-science/interactions-ecosystems/valley-ranger-design-v2.md
   Positions are in screens (1 screen = 1280 logical px). */
(function (root) {
  'use strict';

  var SEASONS = ['Spring', 'Summer', 'Fall', 'Winter'];
  var PHASES = ['Dawn', 'Day', 'Dusk', 'Night'];
  var PHASE_SECONDS = 75;          // 4 phases × 75 s = one 5-minute season (design §5)

  // ── Strips ───────────────────────────────────────────────
  // Ghost Pine is the home valley; Coulee Bend is reached in R7 (batch 7).
  var STRIPS = {
    ghost: { id: 'ghost', name: 'Ghost Pine Valley', screens: 20, waterY: 520 },
    coulee: { id: 'coulee', name: 'Coulee Bend', screens: 16, waterY: 530 }
  };

  // ── Regions, in the order they are earned (design §3) ────
  // ground: path height (logical px from the top of a 720-high view).
  var REGIONS = [
    { n: 1, id: 'wetland', name: 'Wetland and creek', short: 'Wetland', strip: 'ghost', x0: 10, x1: 13,
      section: '§1 Ecosystems and their components', lo: ['7-1-01', '7-1-05'], target: 70,
      ranger: 'Ranger Sam', ground: 512,
      sky: ['#cfe8ef', '#eef7f4'], far: '#8fb3b0', mid: '#5f9a86', land: '#6f9f5a', soil: '#5a4632',
      problem: { title: 'The new campground', who: 'Sam',
        text: 'Pine Bend wants a campground by the creek. Learn the wetland, then set the campground plan at the station.',
        dials: ['setback', 'sites'],
        // batch 4: hints (each halves the points for this problem), the consultant's report, the question
        hints: ['Watch the creek\'s water quality and the frogs at the marsh. Hover them, and check the trend under each dial.',
          'The campground setback is the dial to look at first. Then the number of sites.'],
        consultant: { firm: 'Bradley & Moss Ecological', what: 'The marsh edge is being lost, and the creek is getting muddier.',
          cause: 'Campsites close to the water wash soil and litter into the creek and trample the bank where frogs and ducks nest. More sites trample it more.',
          range: 'Set the campground back about 100–140 m from the water, with 30–45 sites.' },
        why: { q: 'Why did the frogs stay at the marsh?',
          right: 'The frogs need the marsh edge and clean water. Keeping the campsites back from the water kept their habitat and kept the water clean.',
          wrong: [['People aren\'t part of the ecosystem, so the campground couldn\'t affect the frogs.', 'People are part of the ecosystem. Where we camp changes the water and the habitat.'],
            ['Water is abiotic, so a change to it only affects non-living things.', 'Living and non-living things depend on each other. Muddy water harms the frogs and their food.']] } } },
    { n: 2, id: 'parkland', name: 'Parkland and Pine Bend', short: 'Parkland', strip: 'ghost', x0: 13, x1: 16,
      section: '§2 Energy flow', lo: ['7-1-02'], target: 70,
      ranger: 'Ranger Okafor', ground: 500,
      sky: ['#d6e9f5', '#f4f6ea'], far: '#a7bfa4', mid: '#86ad6e', land: '#8db866', soil: '#634c33',
      problem: { title: 'Ground squirrels in the hay fields', who: 'Mayor Ruiz',
        text: 'Farmers near Pine Bend say ground squirrels are ruining the hay. Find out what eats them before you choose.',
        dials: ['bait', 'perches'],
        hints: ['Watch the hawks and badgers, not only the squirrels. Something is killing the animals that eat squirrels.',
          'The poison bait dial is the one to look at first. Then the perch poles.'],
        consultant: { firm: 'Bradley & Moss Ecological', what: 'Hawks, badgers and coyotes are declining across the parkland.',
          cause: 'They eat poisoned ground squirrels, so the poison passes up the food chain. With fewer predators, the squirrels come back faster than before.',
          range: 'Use little or no bait (0–15% of fields), and put up 12–20 perch poles so the hawks can hunt the open fields.' },
        why: { q: 'Why did the hawks decline when only the ground squirrels were poisoned?',
          right: 'Hawks eat ground squirrels, so the poison moved along the food chain to them.',
          wrong: [['Removing prey only affects the prey.', 'Food webs are connected. What happens to the prey passes to everything that eats it.'],
            ['Hawks are at the top, so they have the most energy and can\'t be hurt.', 'Energy gets less at each level, not more. Top predators are few, and easy to harm.']] } } },
    { n: 3, id: 'prairie', name: 'Prairie', short: 'Prairie', strip: 'ghost', x0: 16, x1: 20,
      section: '§3 Energy pyramids', lo: ['7-1-02'], target: 72,
      ranger: 'Ranger Tamsin', ground: 494,
      sky: ['#d9ecf7', '#fbf3dc'], far: '#c9c2a0', mid: '#c2b277', land: '#c9b46a', soil: '#6d5533',
      problem: { title: 'The grazing lease', who: 'Ranger Tamsin',
        text: 'The grazing lease is up for renewal. How many cattle can the native grass feed, and can the pronghorn still get through the fences?',
        dials: ['stocking', 'wire'],
        hints: ['Watch the grass height, the burrowing owls and the pronghorn. Hover the grass and the fence, and check the trend under each dial.',
          'The cattle stocking rate is the dial to look at first. Then the fence\'s bottom wire.'],
        consultant: { firm: 'Bradley & Moss Ecological', what: 'The native fescue is grazed short, and the pronghorn herd is shrinking.',
          cause: 'The cattle eat the grass faster than it grows back. Only a small share of the grass\'s energy ends up in the cattle, so the grass can feed fewer of them than it looks. Pronghorn crawl under fences instead of jumping, and the bottom wire is too low for them.',
          range: 'Graze about 14–20 head per section ("take half, leave half"), and raise the smooth bottom wire to 40–48 cm.' },
        why: { q: 'Why could the prairie feed so few cattle?',
          right: 'Only about 10% of the grass\'s energy becomes cattle. The rest is used by the grass and the cattle for living, or lost as heat.',
          wrong: [['Cattle eat all the energy in the grass, so more grass means many more cattle.', 'Most of the energy is used for living and lost as heat at each step. Only about a tenth passes up.'],
            ['Energy is recycled back to the grass by decomposers, so the grass never runs out.', 'Decomposers recycle matter (nutrients), not energy. New energy comes only from the sun.']] } } },
    { n: 4, id: 'boreal', name: 'Boreal forest', short: 'Boreal', strip: 'ghost', x0: 6, x1: 10,
      section: '§4 Biodiversity', lo: ['7-1-03'], target: 72,
      ranger: 'Ranger Lindqvist', ground: 502,
      sky: ['#cbdfe6', '#e9f0ea'], far: '#6f8f88', mid: '#3f6e57', land: '#557a4a', soil: '#4d3c2b',
      problem: { title: 'Caribou and the cut lines', who: 'Ranger Lindqvist',
        text: 'The caribou herd is shrinking. Old seismic lines cut straight through their range. And back in the wetland, the beavers have raised their dam: the pond is creeping over the road.',
        dials: ['lineRestore', 'setAside', 'leveller'],
        hints: ['Watch the caribou, the lichen and the cut lines in the boreal, and the pond and the road in the wetland.',
          'Cut-line restoration and the old-growth set-aside are the boreal dials. In the wetland, set the pond leveller pipe: not so high the road floods, not so deep the pond drains.'],
        consultant: { firm: 'Bradley & Moss Ecological', what: 'The caribou are falling, and the wetland road is flooding.',
          cause: 'Wolves travel fast along the open cut lines into the caribou range, and the young forest on old cuts feeds more moose, which feeds more wolves. Caribou need old forest, where the lichen grows. At the pond, a pipe through the dam can hold the water just under the road and keep the beavers, who store water for a dry year.',
          range: 'Restore 8–12 km of cut line a year, set aside 60–80% of the caribou range, and set the leveller pipe 30–50 cm below the dam crest.' },
        why: { q: 'Why did the marsh get through the drought?',
          right: 'The beaver dam stored water. With the leveller keeping the pond just under the road, the marsh plants and the animals that need them had water through the dry summer.',
          wrong: [['Nature always recovers, so the marsh would have been fine either way.', 'Not always. Without the stored water, the marsh dries and the animals that need it leave or die.'],
            ['There were more animals at the pond, so it had more biodiversity.', 'Biodiversity counts the kinds of living things, not how many of each. The pond kept its kinds because it kept its water.']] } } },
    { n: 5, id: 'foothills', name: 'Foothills', short: 'Foothills', strip: 'ghost', x0: 3, x1: 6,
      section: '§5 Environmental change', lo: ['7-1-04'], target: 74,
      ranger: 'Ranger Haldane', ground: 488,
      sky: ['#d3e4ee', '#f2efe2'], far: '#9aa7a0', mid: '#8a9b74', land: '#9aab70', soil: '#5e4a32',
      problem: { title: 'Wolves at Box K, and the fire season', who: 'Dale at Box K',
        text: 'Dale has lost calves to wolves and wants the pack gone. Lightning season is coming to the backcountry. And back in the wetland, a purple plant has turned up at the boat launch.',
        dials: ['guard', 'wolfRemoval', 'burnShare', 'prescribed', 'boatWash'],
        hints: ['Watch Dale\'s calves, the wolves and the creek willow in the foothills, the fuel on the forest floor, and the purple loosestrife in the wetland marsh.',
          'Guard dogs and wolf removal are the Box K dials: keep the calves safe without losing the wolves. Set the share of fire left to burn before lightning season, and the prescribed burns. In the wetland, the boat wash.'],
        consultant: { firm: 'Bradley & Moss Ecological', what: 'The foothills creek willow is being browsed down, dead fuel is building on the forest floor, and loosestrife is spreading in the wetland marsh.',
          cause: 'With fewer wolves about, elk stop moving and crowd the creek, eating the willow that shades the water. Guard dogs keep wolves off calves without removing the pack. Fire has always been part of the foothills: a fire left to burn in the backcountry clears dead fuel and lets fireweed, berries and young aspen in; one put out everywhere lets fuel build to a bigger fire. Loosestrife seeds ride in on boats and trailers.',
          range: 'Guard dogs and fencing at 50–70, wolf removal 0–10%, leave 60–80% of the backcountry fire to burn (keep it off the town edge), 10–20 ha of prescribed burns each spring, and wash 70–90% of boats. If loosestrife is already thick, release leaf beetles too.' },
        why: { q: 'Why did the burn fill with fireweed and young aspen?',
          right: 'Succession: after a fire, fast-growing plants like fireweed move in first, then shrubs and young trees. The animals that eat them come back with them.',
          wrong: [['Fire destroys an ecosystem forever.', 'Fire is a natural change here. The burn grows back in stages, and it ends up with more kinds of habitat than before.'],
            ['The ash is a producer, so it feeds the new plants.', 'Ash is not living, so it can\'t be a producer. Plants make their own food from light. The ash adds some minerals to the soil.']] } } },
    { n: 6, id: 'rockies', name: 'Rockies', short: 'Rockies', strip: 'ghost', x0: 0, x1: 3,
      section: '§6 Sustainability and stewardship', lo: ['7-1-04', '7-1-05'], target: 75,
      ranger: 'Ranger Moreau', ground: 478,
      sky: ['#c6dced', '#eef3f6'], far: '#a9b8c8', mid: '#7f8f9e', land: '#8c9a78', soil: '#5b5048',
      problem: { title: 'Visitors and the whitebark pine', who: 'Ranger Moreau',
        text: 'More hikers every year, and the old whitebark pines at the treeline are dying.',
        dials: ['visitors', 'seedlings'],
        hints: ['Watch the alpine meadow by the trail, the grizzlies, the rust on the whitebark pines and the nutcrackers. Hover the pines and the trail.',
          'The trail visitor limit is one dial: not so low the town loses its visitors, not so high the meadow is trampled. The other is the rust-resistant whitebark seedlings.'],
        consultant: { firm: 'Bradley & Moss Ecological', what: 'The whitebark pines are dying of blister rust, the nutcrackers are leaving, and the meadow beside the trail is trampled.',
          cause: 'Blister rust is a fungus from overseas, and most of the old pines can\'t fight it. Clark\'s nutcrackers eat whitebark seeds and bury extras, which plants the next pines: fewer pines, fewer nutcrackers, fewer new pines. Too many hikers trample the alpine plants and push the grizzlies away from the trail.',
          range: 'Set the trail limit to about 250–400 a day, and plant 600–1200 rust-resistant whitebark seedlings a year.' },
        why: { q: 'Why did the nutcrackers leave when the whitebark pines died?',
          right: 'Nutcrackers feed on whitebark pine seeds, and the pines need nutcrackers to bury their seeds. Each needs the other (mutualism), so losing the pines meant losing the birds\' food.',
          wrong: [['Nutcrackers are predators of the pines, so they left when the pines were gone.', 'The birds and the pines help each other. The nutcrackers plant the pines by burying the seeds they don\'t eat.'],
            ['Nature always recovers, so the nutcrackers will come back on their own.', 'Not without the pines. Rust-resistant seedlings are what bring the pines, and then the birds, back.']] } } },
    { n: 7, id: 'coulee', name: 'Coulee Bend', short: 'Coulee Bend', strip: 'coulee', x0: 0, x1: 16,
      section: 'All sections', lo: ['7-1-01', '7-1-02', '7-1-03', '7-1-04', '7-1-05'], target: 75,
      ranger: 'Ranger Delgado', ground: 506,
      sky: ['#d8e7f2', '#f8ecd6'], far: '#c8a57c', mid: '#b98d5f', land: '#b7a46c', soil: '#7a5a3a',
      problem: { title: 'A valley already in trouble', who: 'Ranger Delgado',
        text: 'Below the dam, the old cottonwoods are dying and no young ones are growing. Cattle crowd the river flats, and rattlesnakes die on the road. Set the Coulee Bend plan at the ranger office.',
        dials: ['flood', 'flatsGrazing', 'crossings'],
        hints: ['Watch the young cottonwoods on the river flats, the riverside road, the grass on the flats, the lizards and the snakes on the road. Hover the trees, the road and the culvert.',
          'The spring flood release from the dam is one dial: enough to lay down fresh sand, not so much it floods the road. The others are the grazing on the flats and the road crossings for the snakes.'],
        consultant: { firm: 'Bradley & Moss Ecological', what: 'The cottonwoods along the river are all old, with no young trees. Cattle have the flats grazed short, and many rattlesnakes are killed on the road.',
          cause: 'Plains cottonwood seeds only grow on bare, wet sand that a spring flood has just laid down. The dam holds the floods back, so no new trees start. Heavy grazing tramples the few seedlings and packs the lizards\' slopes. Snakes cross the road to reach their winter den.',
          range: 'Release about 60–85% of a natural spring flood, keep grazing on the flats near 8–14 head per section, and build 4–6 road crossings.' },
        why: { q: 'Why did the cottonwoods stop replacing themselves after the dam was built?',
          right: 'Cottonwood seeds need fresh, wet sand from a spring flood. The dam held the floods back, so no new trees could start. The flood is a disturbance that renews their habitat.',
          wrong: [['The old trees used up all the water, so the young ones died.', 'The river still has water. What is missing is the flood that lays down fresh sand for seeds.'],
            ['Floods only destroy, so the dam protected the trees.', 'Without floods, the cottonwoods can\'t start new trees. Some disturbance keeps this habitat alive.']] } } }
  ];

  // ── Dials (design §7). Sweet spots live in model.js, never here. ──
  var DIALS = {
    setback:     { region: 1, name: 'Campground setback from water', unit: 'm', min: 0, max: 200, step: 10, start: 40 },
    sites:       { region: 1, name: 'Campsites', unit: 'sites', min: 10, max: 80, step: 5, start: 60 },
    bait:        { region: 2, name: 'Poison bait for ground squirrels', unit: '% of fields', min: 0, max: 100, step: 5, start: 50 },
    perches:     { region: 2, name: 'Raptor perch poles', unit: 'poles', min: 0, max: 30, step: 1, start: 2 },
    stocking:    { region: 3, name: 'Cattle stocking rate', unit: 'head per section', min: 0, max: 40, step: 1, start: 30 },
    wire:        { region: 3, name: 'Fence bottom wire height (smooth wire)', unit: 'cm', min: 0, max: 60, step: 2, start: 20 },
    lineRestore: { region: 4, name: 'Cut-line restoration', unit: 'km a year', min: 0, max: 20, step: 1, start: 0 },
    setAside:    { region: 4, name: 'Old-growth set-aside', unit: '% of caribou range', min: 0, max: 100, step: 5, start: 30 },
    leveller:    { region: 1, name: 'Pond leveller pipe depth', unit: 'cm below dam crest', min: 0, max: 100, step: 5, start: 0, opens: 4 },
    guard:       { region: 5, name: 'Guard dogs and fencing at Box K', unit: 'effort', min: 0, max: 100, step: 5, start: 0 },
    wolfRemoval: { region: 5, name: 'Wolf removal', unit: '% of the pack', min: 0, max: 100, step: 5, start: 0 },
    burnShare:   { region: 5, name: 'Backcountry fire left to burn', unit: '%', min: 0, max: 100, step: 5, start: 0 },
    prescribed:  { region: 5, name: 'Prescribed burns next spring', unit: 'ha', min: 0, max: 30, step: 1, start: 0 },
    boatWash:    { region: 1, name: 'Boat-wash coverage', unit: '% of boats', min: 0, max: 100, step: 5, start: 0, opens: 5 },
    visitors:    { region: 6, name: 'Trail visitor limit', unit: 'a day', min: 0, max: 1000, step: 25, start: 900 },
    seedlings:   { region: 6, name: 'Rust-resistant whitebark seedlings', unit: 'a year', min: 0, max: 2000, step: 50, start: 0 },
    flood:       { region: 7, name: 'Spring flood release from the dam', unit: '% of a natural flood', min: 0, max: 100, step: 5, start: 10 },
    flatsGrazing:{ region: 7, name: 'Grazing on the river flats', unit: 'head per section', min: 0, max: 40, step: 1, start: 28 },
    crossings:   { region: 7, name: 'Rattlesnake road crossings', unit: 'culverts', min: 0, max: 10, step: 1, start: 0 }
  };

  // ── Landmarks (hover pop-ups in the ranger's voice; design §8) ──
  // kind drives the drawing. use: what Space/tap does there.
  var LANDMARKS = [
    // Rockies 0–3
    { strip: 'ghost', x: 0.45, kind: 'snowfield', name: 'Snowfield', pop: 'A high snowfield. It stays white most of the year.' },
    { strip: 'ghost', x: 1.5, kind: 'treeline', name: 'Treeline', pop: 'The treeline. The pines up here are short and twisted by the wind.' },
    { strip: 'ghost', x: 2.05, kind: 'helipad', name: 'Rockies helipad', pop: 'A helipad, used in fire season.', use: 'heli', heli: true },
    { strip: 'ghost', x: 2.6, kind: 'trailhead', name: 'Rockies trailhead', pop: 'Rockies trailhead. The gravel road ends here.', use: 'truck' },
    // Foothills 3–6
    { strip: 'ghost', x: 5.82, kind: 'helipad', name: 'Fire base helipad', pop: 'The fire base. A helipad and a water tank for fire season.', use: 'heli', heli: true },
    { strip: 'ghost', x: 4.0, kind: 'barn', name: 'Box K ranch', pop: 'Box K ranch. Dale runs cattle here.' },
    { strip: 'ghost', x: 4.95, kind: 'dock', name: 'Headwaters dock', pop: 'The creek starts near here. The water is cold and clear.', use: 'canoe', plane: true },
    { strip: 'ghost', x: 5.5, kind: 'trailhead', name: 'Foothills trailhead', pop: 'Foothills trailhead, beside the Box K gate.', use: 'truck' },
    // Boreal 6–10
    { strip: 'ghost', x: 7.0, kind: 'oldgrowth', name: 'Old spruce forest', pop: 'Old spruce. The ground under them is covered in pale lichen.' },
    { strip: 'ghost', x: 7.8, kind: 'sign', name: 'Caribou range sign', pop: '"Caribou range. Keep vehicles on the road."' },
    { strip: 'ghost', x: 8.5, kind: 'trailhead', name: 'Cut-line road', pop: 'A gravel pull-out where an old cut line meets the road.', use: 'truck' },
    { strip: 'ghost', x: 9.5, kind: 'dock', name: 'Long Lake dock', pop: 'Long Lake. Deep enough for a floatplane.', use: 'canoe', plane: true },
    // Wetland 10–13
    { strip: 'ghost', x: 11.0, kind: 'pond', name: 'Beaver pond', pop: 'The beaver pond. Still, deep water with plants all along the edge.' },
    { strip: 'ghost', x: 11.38, kind: 'dam', name: 'Beaver dam', pop: 'A beaver dam of sticks and mud. It holds the pond back.' },
    { strip: 'ghost', x: 11.6, kind: 'dock', name: 'Boat launch', pop: 'The boat launch. A gravel ramp and room for a few trailers.', use: 'canoe', truck: true },
    { strip: 'ghost', x: 12.0, kind: 'marsh', name: 'The marsh', pop: 'The marsh. Cattails and shallow water as far as the bend.' },
    { strip: 'ghost', x: 12.5, kind: 'dock', name: 'Station dock', pop: 'The station dock. My canoe lives here.', use: 'canoe' },
    { strip: 'ghost', x: 12.85, kind: 'station', name: 'Ranger station', pop: 'Ghost Pine ranger station. Job board, dials and the season log are inside.', use: 'station', truck: true, heli: true },
    // on the bank above the marsh, clear of the campground (12.65–12.95); placed here by the teacher
    { strip: 'ghost', x: 12.2, kind: 'garden', name: 'Station garden', pop: 'Your strawberry bed: three plants. Keep them watered, fed and weeded. Press Space here to tend it.', use: 'garden' },
    // Parkland 13–16
    { strip: 'ghost', x: 13.8, kind: 'town', name: 'Pine Bend', pop: 'Pine Bend. About 900 people, a feed store and a hockey rink.' },
    { strip: 'ghost', x: 14.5, kind: 'townhall', name: 'Town hall', pop: 'Pine Bend town hall. The council meets here.' },
    { strip: 'ghost', x: 15.0, kind: 'gravel', name: 'Gravel pit', pop: 'An old gravel pit. Bare and dry.' },
    { strip: 'ghost', x: 15.5, kind: 'trailhead', name: 'Parkland trailhead', pop: 'A trailhead at the edge of the hay fields.', use: 'truck' },
    // Prairie 16–20
    { strip: 'ghost', x: 17.0, kind: 'fescue', name: 'Fescue flats', pop: 'Native rough fescue. This grass has never been ploughed.' },
    { strip: 'ghost', x: 18.0, kind: 'burrows', name: 'Old burrows', pop: 'Short grass and a scatter of old ground squirrel burrows.' },
    { strip: 'ghost', x: 19.0, kind: 'mound', name: 'Low mound', pop: 'A low mound with a hole dug into the side.' },
    { strip: 'ghost', x: 19.5, kind: 'trailhead', name: 'Prairie trailhead', pop: 'The last trailhead before the grazing lease.', use: 'truck' },
    // Coulee Bend (batch 7 fills this in)
    { strip: 'coulee', x: 0.6, kind: 'damwall', name: 'Coulee Dam', pop: 'A concrete dam. The river below it runs low and steady.' },
    { strip: 'coulee', x: 1.0, kind: 'trailhead', name: 'Dam road', pop: 'The dam road.', use: 'truck' },
    { strip: 'coulee', x: 2.0, kind: 'dock', name: 'Upper landing', pop: 'A muddy landing on the river.', use: 'canoe' },
    { strip: 'coulee', x: 5.0, kind: 'trailhead', name: 'Hoodoo pull-out', pop: 'A pull-out under the hoodoos.', use: 'truck' },
    { strip: 'coulee', x: 6.5, kind: 'hoodoos', name: 'Hoodoos', pop: 'Sandstone pillars, each with a hard cap rock on top.' },
    { strip: 'coulee', x: 8.0, kind: 'dock', name: 'Middle landing', pop: 'A gravel bar where the river slows.', use: 'canoe' },
    { strip: 'coulee', x: 9.0, kind: 'trailhead', name: 'River flats road', pop: 'Where the road drops to the river flats.', use: 'truck' },
    { strip: 'coulee', x: 12.35, kind: 'station', name: 'Coulee Bend ranger office', pop: 'Ranger Delgado\'s office. The Coulee Bend dials and the job board are inside.', use: 'station', truck: true, heli: true },
    { strip: 'coulee', x: 12.75, kind: 'townhall', name: 'County hall', pop: 'The county hall. The council meets here.', use: 'council' },
    { strip: 'coulee', x: 13.0, kind: 'trailhead', name: 'Coulee Bend village', pop: 'Coulee Bend village. A gas station and a café.', use: 'truck' },
    { strip: 'coulee', x: 14.0, kind: 'dock', name: 'Lower landing', pop: 'The lower landing, by the bridge.', use: 'canoe' },
    { strip: 'coulee', x: 15.5, kind: 'trailhead', name: 'Badlands lookout', pop: 'The badlands lookout.', use: 'truck' }
  ];

  // Water the canoe can use. The canoe stays on one stretch; it gets in and out at that stretch's docks.
  // Ghost Creek runs from Long Lake (boreal) through the beaver pond to the marsh by the station.
  var WATER = {
    ghost: [{ x0: 4.7, x1: 5.3, name: 'Headwaters pool' }, { x0: 9.15, x1: 12.62, name: 'Ghost Creek' }],
    coulee: [{ x0: 1.4, x1: 3.0, name: 'Upper river' }, { x0: 7.2, x1: 8.8, name: 'River bend' }, { x0: 13.2, x1: 14.8, name: 'Lower river' }]
  };

  // ── Travel modes (design v1 §4; speeds in screens per second) ──
  var MODES = {
    // Speeds in screens a second. Travel starts slow and gets faster with each region earned:
    // walk and canoe (R1) → truck (R2) → horse (R3) → floatplane (R4) → helicopter (R5).
    // Trips by truck and air take longer the farther they go (W.driveSec), never less than min.
    foot:  { name: 'on foot', speed: 0.5 },
    canoe: { name: 'by canoe', speed: 0.8, gear: 'canoe' },
    horse: { name: 'by horse', speed: 1.2, gear: 'horse' },
    truck: { name: 'by truck', speed: 2, min: 2, gear: 'truck' },
    floatplane: { name: 'by floatplane', speed: 4, min: 1.5, gear: 'floatplane' },
    helicopter: { name: 'by helicopter', speed: 8, min: 1, gear: 'helicopter' }
  };

  // ── Gear (design §13). "fieldKit" is the notebook + binoculars. ──
  var GEAR = [
    { id: 'fieldKit', name: 'Field notebook and binoculars', start: true, icon: '📓' },
    { id: 'canoe', name: 'Canoe', start: true, icon: '🛶' },
    { id: 'waterKit', name: 'Water kit', icon: '🧪', earn: 'R1 tagging task' },
    { id: 'trailCam', name: 'Trail camera', icon: '📷', earn: 'R2 promotion step' },
    { id: 'truck', name: 'Truck', icon: '🛻', earn: 'Region 2', region: 2 },
    { id: 'horse', name: 'Horse', icon: '🐎', earn: 'Region 3', region: 3 },
    { id: 'soilProbe', name: 'Soil probe', icon: '🪛', earn: '3 field notes' },
    { id: 'drone', name: 'Drone', icon: '🛸', earn: 'R3 promotion' },
    { id: 'floatplane', name: 'Floatplane', icon: '🛩️', earn: 'Region 4', region: 4 },
    { id: 'nightCam', name: 'Night camera', icon: '🌙', earn: '5 rare finds' },
    { id: 'scope', name: 'Spotting scope', icon: '🔭', earn: 'R4 promotion' },
    { id: 'helicopter', name: 'Helicopter', icon: '🚁', earn: 'Region 5 (fire)', region: 5 },
    { id: 'hydrophone', name: 'Sound recorder', icon: '🎙️', earn: 'R5 promotion' },
    { id: 'dipNet', name: 'Dip net', icon: '🥅', earn: '3 wetland field requests' }
  ];

  var RANKS = [
    { name: 'Trainee', at: 0 }, { name: 'Ranger I', at: 150 }, { name: 'Ranger II', at: 400 },
    { name: 'Ranger III', at: 700 }, { name: 'Senior Ranger', at: 1000 }, { name: 'Chief Ranger', at: 1400 }
  ];

  // ── Rare finds and their rumours (design §4, §12). One clue each; never the name. ──
  var RARES = [
    { id: 'frogEggs', region: 1, name: 'Leopard frog eggs', rumour: 'Kids at the boat launch say there were clumps of jelly with black dots in the marsh last spring.' },
    { id: 'badger', region: 2, name: 'Badger digging out a ground squirrel', rumour: 'A farmer found fresh holes as wide as a dinner plate in a hay field, dug overnight in summer.' },
    { id: 'swiftFox', region: 3, name: 'Swift fox', rumour: 'Ranger Tamsin\'s trail camera caught a tiny fox at dusk near a low mound.' },
    { id: 'owlBurrow', region: 3, name: 'Burrowing owl at its burrow', rumour: 'Something on long legs bobs up and down at the old burrows on summer evenings.' },
    { id: 'lek', region: 3, name: 'Sharp-tailed grouse dancing ground', rumour: 'At dawn in spring you can hear cooing and stamping out on the prairie, like a dance floor.' },
    { id: 'pronghornFence', region: 3, name: 'Pronghorn crawling under a fence', rumour: 'Tan-and-white hair keeps turning up on the bottom wire of the fences in the fall.' },
    { id: 'flyingSquirrel', region: 4, name: 'Northern flying squirrel', rumour: 'A hiker heard something like a squeaky toy at night in the spruce.' },
    { id: 'rootFungi', region: 4, name: 'Fungi joined to tree roots', rumour: 'The old forester says the spruce roots are "wrapped in white threads". You would have to dig to see.' },
    { id: 'lynxKits', region: 4, name: 'Lynx with kittens', rumour: 'A trapper says that in a year with lots of hares, a mother cat brings her young out on summer nights.' },
    { id: 'redd', region: 5, name: 'Bull trout spawning bed', rumour: 'An angler saw a big spotted fish fanning gravel in the cold headwaters at dawn, in the fall.' },
    { id: 'fireweedBees', region: 5, name: 'Fireweed honey bees on the burn', rumour: 'A beekeeper moves her hives up to the foothills in the summer after a burn. She says it makes the best honey of the year.' },
    { id: 'wolverine', region: 6, name: 'Wolverine', rumour: 'A skier saw big five-toed tracks crossing the snowfield in winter. Too big for a fox.' },
    { id: 'nutcracker', region: 6, name: 'Clark\'s nutcracker caching seeds', rumour: 'In the fall, grey-and-black birds keep flying up to the treeline with their throats full.' },
    { id: 'pikaHay', region: 6, name: 'Pika haying', rumour: 'Up in the rock piles, something squeaks all through late summer and carries grass in its mouth.' },
    { id: 'yuccaMoth', region: 7, name: 'Yucca moth on soapweed', rumour: 'In Coulee Bend, the soapweed flowers get a small white visitor on summer nights.' },
    { id: 'cottonSeedlings', region: 7, name: 'Cottonwood seedlings on new sand', rumour: 'The old river guide says baby cottonwoods only show up after a big spring flood leaves fresh sand.' }
  ];

  // ── Field requests (design §9). Each draw picks `count` spots from `spots`.
  // verb is the action word on the button; the real tools (count, photo, sample) arrive in batches 3–4.
  // phase: only at these times of day (indexes into PHASES). mode: 'canoe' = done from the canoe.
  // gear: only drawn once the gear is owned. noWinter: needs open water.
  var REQUESTS = [
    // R1 Wetland
    { id: 'r1-ducks', region: 1, who: 'Sam', title: 'Count the mallards on the beaver pond', verb: 'Count', icon: '🦆', spots: [10.95, 11.1, 11.25], count: 1, phase: [0, 1], noWinter: true, done: 'Mallards counted and logged.' },
    { id: 'r1-beaver-signs', region: 1, who: 'Sam', title: 'Find 3 signs of beaver along the creek', verb: 'Search', icon: '🦫', spots: [10.3, 10.55, 10.8, 11.3, 11.45], count: 3, done: 'Three beaver signs found: chewed stumps, a slide and a fresh branch.' },
    { id: 'r1-dam', region: 1, who: 'Sam', title: 'Check the beaver dam for leaks', verb: 'Inspect', icon: '🪵', spots: [11.38], count: 1, done: 'The dam is holding. A small seep at the base, nothing more.' },
    { id: 'r1-litter', region: 1, who: 'Pine Bend scouts', title: 'Pick up litter along the creek', verb: 'Pick up', icon: '🛍️', spots: [10.15, 10.5, 10.75, 12.15, 12.7], count: 3, done: 'Three bags of litter out of the creek. The scouts say thanks.' },
    { id: 'r1-depth', region: 1, who: 'Sam', title: 'Measure the pond depth from the canoe', verb: 'Measure', icon: '📏', spots: [11.05, 11.2], count: 1, mode: 'canoe', noWinter: true, done: 'Pond depth logged: deep in the middle, shallow at the edges.' },
    { id: 'r1-frogs', region: 1, who: 'Sam', title: 'Listen for frogs calling at the marsh', verb: 'Listen', icon: '🐸', spots: [11.85, 12.1, 12.3], count: 1, phase: [2], done: 'Frog calls logged for the marsh survey.' },
    { id: 'r1-heron', region: 1, who: 'Pine Bend birders', title: 'Paddle the creek and watch for a heron', verb: 'Watch', icon: '🪶', spots: [10.2, 10.45, 10.7], count: 1, mode: 'canoe', phase: [0, 1], noWinter: true, done: 'Watch logged for the birders.' },
    { id: 'r1-signposts', region: 1, who: 'Sam', title: 'Check the marsh-edge signs are still standing', verb: 'Inspect', icon: '🪧', spots: [11.7, 12.35], count: 2, done: 'Both signs standing. One needed a new screw.' },
    { id: 'r1-sample', region: 1, who: 'Sam', title: 'Take a water sample below the campground site', verb: 'Sample', icon: '🧪', spots: [12.58], count: 1, gear: 'waterKit', noWinter: true, done: 'Water sample taken.' },
    { id: 'r1-dipnet', region: 1, who: 'Sam', title: 'Dip-net the creek for mayfly larvae', verb: 'Dip', icon: '🥅', spots: [10.25, 10.6], count: 1, gear: 'dipNet', noWinter: true, done: 'Creek bugs counted.' },
    // R2 Parkland
    { id: 'r2-burrows', region: 2, who: 'Ranger Okafor', title: 'Survey ground squirrel burrows in a hay field', verb: 'Count', icon: '🕳️', spots: [15.2, 15.5, 15.8], count: 2, done: 'Burrows counted.' },
    { id: 'r2-perches', region: 2, who: 'Ranger Okafor', title: 'Check the perch poles for hawks', verb: 'Watch', icon: '🦅', spots: [15.3, 15.7], count: 1, phase: [2], done: 'Perch-pole check logged.' },
    { id: 'r2-hawk', region: 2, who: 'A kid in Pine Bend', title: 'A kid found an injured hawk', verb: 'Help', icon: '🩹', spots: [13.9, 14.2], count: 1, done: 'Hawk boxed up for the vet.' },
    // R3 Prairie
    { id: 'r3-grass', region: 3, who: 'Ranger Tamsin', title: 'Measure grass height at 3 posts', verb: 'Measure', icon: '📏', spots: [16.6, 17.2, 17.8, 18.4, 19.1], count: 3, done: 'Grass heights logged.' },
    { id: 'r3-owl', region: 3, who: 'Ranger Tamsin', title: 'Look for a burrowing owl', verb: 'Watch', icon: '🦉', spots: [18.0], count: 1, phase: [2], done: 'Owl watch logged.' },
    { id: 'r3-pronghorn', region: 3, who: 'Ranger Tamsin', title: 'Count pronghorn on the flats', verb: 'Count', icon: '🦌', spots: [16.9, 17.4], count: 1, gear: 'drone', done: 'Pronghorn counted.' },
    { id: 'r3-fence', region: 3, who: 'Ranger Tamsin', title: 'Check the lease fence for hair on the bottom wire', verb: 'Inspect', icon: '🪢', spots: [16.7, 19.0], count: 2, done: 'Fence checked. Tan-and-white hair on the low spots.' },
    { id: 'r3-grouse', region: 3, who: 'Prairie birders', title: 'Listen for sharp-tailed grouse at dawn', verb: 'Listen', icon: '🐦', spots: [17.6, 18.6], count: 1, phase: [0], noWinter: true, done: 'Grouse calls logged for the birders.' },
    { id: 'r3-hoppers', region: 3, who: 'Ranger Tamsin', title: 'Sweep-net grasshoppers in the grass', verb: 'Sweep', icon: '🦗', spots: [16.5, 17.9, 19.2], count: 2, phase: [1], noWinter: true, done: 'Grasshopper counts logged.' },
    { id: 'r3-sage', region: 3, who: 'Ranger Tamsin', title: 'Map the sage patches on the lease', verb: 'Map', icon: '🌿', spots: [16.8, 18.2, 19.3], count: 2, done: 'Sage patches mapped.' },
    { id: 'r3-water', region: 3, who: 'A rancher on the lease', title: 'Check the stock-water trough is running', verb: 'Inspect', icon: '🚰', spots: [18.8], count: 1, done: 'Trough running. The rancher waves from the truck.' },
    // R4 Boreal
    { id: 'r4-line', region: 4, who: 'Ranger Lindqvist', title: 'Walk a cut line and log wolf tracks', verb: 'Search', icon: '🐾', spots: [8.2, 8.4, 8.7], count: 2, done: 'Track log updated.' },
    { id: 'r4-lichen', region: 4, who: 'Ranger Lindqvist', title: 'Lichen survey in the old spruce', verb: 'Survey', icon: '🌿', spots: [6.8, 7.1, 7.4], count: 2, done: 'Lichen plots logged.' },
    { id: 'r4-hares', region: 4, who: 'Ranger Lindqvist', title: 'Hare count', verb: 'Count', icon: '🐇', spots: [6.5, 9.0], count: 1, done: 'Hare count logged.' },
    { id: 'r4-plant', region: 4, who: 'Ranger Lindqvist', title: 'Plant spruce seedlings on an old cut line', verb: 'Plant', icon: '🌲', spots: [8.25, 8.65], count: 2, noWinter: true, done: 'Seedlings planted. In 20 years the wolves won\'t use this line.' },
    { id: 'r4-cones', region: 4, who: 'Ranger Lindqvist', title: 'Find red squirrel cone piles (middens)', verb: 'Search', icon: '🌰', spots: [6.6, 7.2, 7.6, 8.9], count: 2, done: 'Middens logged. Piles of cone scales as big as a car tire.' },
    { id: 'r4-caribou', region: 4, who: 'Ranger Lindqvist', title: 'Look for caribou tracks in the old spruce', verb: 'Search', icon: '🦌', spots: [6.9, 7.3, 7.7], count: 2, done: 'Caribou tracks logged: big round hooves.' },
    { id: 'r4-lynx', region: 4, who: 'A trapper', title: 'Listen for a lynx at night', verb: 'Listen', icon: '🐈', spots: [7.5, 9.1], count: 1, phase: [3], done: 'A lynx called once, far off.' },
    { id: 'r4-leveller', region: 1, who: 'Sam', title: 'Clear sticks from the pond leveller pipe', verb: 'Clear', icon: '🪵', spots: [11.38], count: 1, opens: 4, noWinter: true, done: 'Pipe cleared. The beavers had stuffed it with mud again.' },
    { id: 'r4-road', region: 1, who: 'County roads', title: 'Check the road by the beaver pond', verb: 'Inspect', icon: '🚧', spots: [11.25, 11.5], count: 1, opens: 4, done: 'Road checked and logged.' },
    // R5 Foothills
    { id: 'r5-fireweed', region: 5, who: 'Ranger Haldane', title: 'Check the burn for fireweed', verb: 'Survey', icon: '🌸', spots: [3.4, 3.7], count: 1, done: 'Burn survey logged.' },
    { id: 'r5-calves', region: 5, who: 'Dale at Box K', title: 'Count calves with Dale', verb: 'Count', icon: '🐄', spots: [4.0], count: 1, done: 'Calves counted with Dale.' },
    { id: 'r5-willow', region: 5, who: 'Ranger Haldane', title: 'Check the foothills creek willow for browsing', verb: 'Inspect', icon: '🌿', spots: [4.6, 5.4], count: 2, done: 'Willow checked. The browse line shows how hard the elk are eating it.' },
    { id: 'r5-fuel', region: 5, who: 'Ranger Haldane', title: 'Measure the dead fuel on the forest floor', verb: 'Measure', icon: '🪵', spots: [3.15, 4.4, 5.65], count: 2, noWinter: true, done: 'Fuel plots logged: dead branches, needles and fallen trees.' },
    { id: 'r5-trout', region: 5, who: 'Ranger Haldane', title: 'Watch for bull trout in the headwaters pool', verb: 'Watch', icon: '🐟', spots: [4.8, 5.15], count: 1, mode: 'canoe', phase: [0, 1], noWinter: true, done: 'Trout watch logged.' },
    { id: 'r5-howl', region: 5, who: 'Ranger Haldane', title: 'Listen for the wolf pack at dusk', verb: 'Listen', icon: '🐺', spots: [3.5, 5.85], count: 1, phase: [2], done: 'Howls logged. The pack is still in the foothills.' },
    { id: 'r5-fireguard', region: 5, who: 'Dale at Box K', title: 'Check the fire guard along the Box K fence', verb: 'Inspect', icon: '🔥', spots: [4.25], count: 1, noWinter: true, done: 'The fire guard is clear: a strip of bare ground between the forest and the barns.' },
    { id: 'r5-boatwash', region: 1, who: 'Kai at the boat launch', title: 'Boat-wash duty: check 3 boats for plant pieces', verb: 'Inspect', icon: '🚤', spots: [11.52, 11.68, 11.74], count: 3, opens: 5, noWinter: true, done: 'Three boats checked. One had purple loosestrife stuck to the trailer. Washed off.' },
    // a one-time job: once loosestrife passes 10% of the marsh, release leaf beetles that eat only loosestrife
    { id: 'r5-beetles', region: 1, who: 'Ranger Haldane', title: 'Release leaf beetles on the loosestrife', verb: 'Release', icon: '🪲', spots: [11.9, 12.1], count: 2, opens: 5, noWinter: true,
      needs: { region: 1, key: 'loosestrife', min: 10 }, once: true, effect: 'beetles',
      done: 'Beetles released. They eat only loosestrife, so the cattails are safe. Give them a few seasons.' },
    // R6 Rockies
    { id: 'r6-visitors', region: 6, who: 'Ranger Moreau', title: 'Count visitors at the trailhead', verb: 'Count', icon: '🥾', spots: [2.6], count: 1, phase: [1], done: 'Visitor count logged.' },
    { id: 'r6-rust', region: 6, who: 'Ranger Moreau', title: 'Check whitebark pines for rust', verb: 'Inspect', icon: '🌲', spots: [1.3, 1.6, 1.8], count: 2, done: 'Pines checked.' },
    { id: 'r6-pika', region: 6, who: 'Ranger Moreau', title: 'Listen for pikas in the rock piles', verb: 'Listen', icon: '🐭', spots: [0.9, 1.1], count: 1, phase: [0, 1], noWinter: true, done: 'Pika calls logged: short, sharp "eeep"s from the rocks.' },
    { id: 'r6-sheep', region: 6, who: 'Ranger Moreau', title: 'Count bighorn sheep on the slopes', verb: 'Count', icon: '🐏', spots: [0.7, 2.3], count: 1, phase: [0, 1, 2], done: 'Sheep counted.' },
    { id: 'r6-meadow', region: 6, who: 'Ranger Moreau', title: 'Check the alpine meadow beside the trail', verb: 'Inspect', icon: '🌼', spots: [2.15, 2.35], count: 2, noWinter: true, done: 'Meadow plots logged. Bare ground shows where hikers left the trail.' },
    { id: 'r6-cones', region: 6, who: 'Ranger Moreau', title: 'Count cones on the whitebark pines', verb: 'Count', icon: '🌰', spots: [1.35, 1.75], count: 2, phase: [1], noWinter: true, done: 'Cone counts logged.' },
    { id: 'r6-plant', region: 6, who: 'Ranger Moreau', title: 'Plant rust-resistant whitebark seedlings', verb: 'Plant', icon: '🌱', spots: [1.4, 1.9], count: 2, noWinter: true, done: 'Seedlings in. They come from old pines that survived the rust.' },
    { id: 'r6-snow', region: 6, who: 'Ranger Moreau', title: 'Look for tracks on the snowfield', verb: 'Search', icon: '❄️', spots: [0.35, 0.55], count: 1, done: 'Tracks logged: hare, fox and something with five big toes.' },
    // R7 Coulee Bend
    { id: 'r7-seedlings', region: 7, who: 'Ranger Delgado', title: 'Count cottonwood seedlings', verb: 'Count', icon: '🌱', spots: [9.5, 10.2, 11.0], count: 2, done: 'Seedlings counted.' },
    { id: 'r7-snakes', region: 7, who: 'Ranger Delgado', title: 'Snake survey at the road', verb: 'Survey', icon: '🐍', spots: [5.55, 9.3], count: 1, phase: [1], noWinter: true, done: 'Snake survey logged.' },
    { id: 'r7-yucca', region: 7, who: 'Ranger Delgado', title: 'Dig out a yucca seed pod for the seed bank', verb: 'Dig', icon: '🌵', spots: [10.7, 15.2], count: 1, noWinter: true, done: 'Seed pod bagged. Each seed has a tiny hole where a yucca moth larva ate its way out.' },
    { id: 'r7-sand', region: 7, who: 'Ranger Delgado', title: 'Map the fresh sand bars after the spring flood', verb: 'Map', icon: '🏖️', spots: [7.4, 8.6, 13.4], count: 2, mode: 'canoe', noWinter: true, done: 'Sand bars mapped. New sand is where the next cottonwoods can start.' },
    { id: 'r7-cattle', region: 7, who: 'A rancher on the flats', title: 'Count the cattle on the river flats', verb: 'Count', icon: '🐄', spots: [10.0, 11.5], count: 1, done: 'Cattle counted with the rancher.' },
    { id: 'r7-lizard', region: 7, who: 'Ranger Delgado', title: 'Look for short-horned lizards on the warm slope', verb: 'Search', icon: '🦎', spots: [4.3, 11.7], count: 1, phase: [1], noWinter: true, done: 'Lizard search logged. They sit flat and still on the warm ground.' },
    { id: 'r7-eagle', region: 7, who: 'Coulee Bend birders', title: 'Watch the cliffs for a golden eagle', verb: 'Watch', icon: '🦅', spots: [6.7, 15.5], count: 1, phase: [1], done: 'Eagle watch logged for the birders.' },
    { id: 'r7-road', region: 7, who: 'County roads', title: 'Check the riverside road after the spring flood', verb: 'Inspect', icon: '🚧', spots: [6.9, 7.1], count: 1, done: 'Road checked and logged.' }
  ];

  // ── Things the ranger says (one line each) ──
  var LINES = {
    solved: 'Main problem solved: {title}.',
    fieldNote: 'Name one thing you changed in the {region} and the evidence that it worked.',
    welcome: 'Sam here. Welcome to Ghost Pine, ranger. The creek and the wetland are yours. Learn them.',
    promote: 'Sam here. Council\'s noticed what you\'ve done with the {from}. The {to} is yours too. Your ranger keys are at the station.',
    toCoulee: 'Sam here. Council\'s noticed what you\'ve done with the Rockies. The county has asked for you in Coulee Bend, the next valley over. Ranger Delgado meets you at the ranger office there. Take the truck from the station.',
    border: 'Not your patch yet. {ranger} looks after the {region}.',
    frozen: 'The creek is frozen. The canoe waits for spring.',
    noTruck: 'The truck comes with the parkland.',
    stationOnly: 'You can end the season at the station.'
  };

  var DATA = { SEASONS: SEASONS, PHASES: PHASES, PHASE_SECONDS: PHASE_SECONDS, STRIPS: STRIPS,
    REGIONS: REGIONS, DIALS: DIALS, LANDMARKS: LANDMARKS, WATER: WATER, MODES: MODES, GEAR: GEAR,
    RANKS: RANKS, RARES: RARES, REQUESTS: REQUESTS, LINES: LINES };

  if (typeof module !== 'undefined' && module.exports) module.exports = DATA;
  else (root.VR = root.VR || {}).data = DATA;
})(this);
