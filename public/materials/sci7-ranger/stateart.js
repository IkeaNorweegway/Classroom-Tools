/* Valley Ranger · stateart.js
   Content (main session; do not change the wording in a build): state art, the symptoms the valley
   shows (design §8, v1 §3). Each item picks one state from a meter, and its hover pop-up is exact:
   obvious things are always named right the first time. The line changes when the state changes.
   meter: the model value it reads (0–100 unless noted). The batch 4 model supplies these;
   until then they come from DEFAULTS (v1 starting values) or a test override.
   states: checked in order; the first that fits is used. `min`/`max` are inclusive bounds on the meter;
   a state may name its own `meter` (the creek's muddy state reads waterQuality).
   needs: a flag that must be set before the item is drawn at all (the campground appears once planned).
   phase: only shown (and hoverable) at these times of day. sound: a caption with a sound icon, not a picture.
   at: x positions on the strip of its region (7 = coulee). */
(function (root) {
  'use strict';
  var DEFAULTS = {
    willow: 75, water: 70, creekTemp: 35, waterQuality: 75, loosestrife: 0, campSetback: 40, campSites: 60,
    grassHeight: 40, perchPoles: 2, hawksOnPoles: 0, wireHeight: 20, lines: 20, cover: 80, burnStage: 0,
    rust: 30, visitors: 900, frogs: 40, cottonYoung: 6, roadFlood: 0, levellerDepth: 0, riverRoad: 0, crossings: 0
  };

  var STATE_ART = [
    { id: 'willow', name: 'Creek willow', region: 1, at: [10.3, 10.8, 12.4], meter: 'willow', also: [{ region: 5, at: [4.6, 5.4] }],
      states: [
        { id: 'full', min: 60, pop: 'Willow thick along the creek, leaves right down to the ground.' },
        { id: 'browsed', min: 25, pop: 'Willow chewed down to stubs. Something has been browsing it hard.' },
        { id: 'bare', min: 0, pop: 'Bare willow stems. Almost nothing left to eat or to nest in.' }] },
    { id: 'pond', name: 'Beaver pond', region: 1, at: [11.0], meter: 'water',
      states: [
        { id: 'full', min: 60, pop: 'The pond is full, right up to the top of the dam.' },
        { id: 'low', min: 30, pop: 'The pond is low. A ring of mud shows around the edge.' },
        { id: 'mud', min: 0, pop: 'The pond has drained to mud. The bottom is cracked and dry.' }] },
    // batch 5: once the boreal is held, the beavers raise the dam and the pond backs up towards the road
    { id: 'pondroad', name: 'Road by the beaver pond', region: 1, at: [11.49], meter: 'roadFlood', needs: 'pondRises',
      states: [
        { id: 'flooded', min: 30, pop: 'Water right across the road. The county has put up a "Road closed" sign.' },
        { id: 'wet', min: 5, pop: 'Puddles on the road by the pond. The water is close to spilling over.' },
        { id: 'dry', min: 0, pop: 'The road by the pond is dry. The pond sits just below it.' }] },
    { id: 'leveller', name: 'Pond leveller', region: 1, at: [11.38], meter: 'levellerDepth', needs: 'pondRises',
      states: [
        { id: 'high', max: 25, pop: 'The leveller pipe sits high in the dam. The pond fills to the top before any water reaches it.' },
        { id: 'mid', max: 55, pop: 'The leveller pipe sits partway down the dam, with a fence cage so the beavers can\'t plug it.' },
        { id: 'deep', min: 56, pop: 'The leveller pipe sits deep in the dam. Water pours out of it all day.' }] },
    { id: 'creek', name: 'The creek', region: 1, at: [10.15, 10.6], meter: 'creekTemp', also: [{ region: 5, at: [4.9] }],
      states: [
        { id: 'muddy', meter: 'waterQuality', max: 49, pop: 'The creek is low and muddy here.' },
        { id: 'warm', min: 58, pop: 'The creek is low and warm here.' },          // 58 → about 15 °C (8 + 12 × value ÷ 100)
        { id: 'clear', min: 0, pop: 'The creek runs clear and cold.' }] },
    { id: 'marsh', name: 'The marsh', region: 1, at: [12.0], meter: 'loosestrife',
      states: [
        { id: 'solid', min: 31, pop: 'Purple flowers all along the marsh edge. The cattails are being crowded out.' },
        { id: 'patches', min: 1, pop: 'A few patches of purple flowers in the marsh. Not a plant from here.' },
        { id: 'none', min: 0, pop: 'Green cattails all along the marsh.' }] },
    { id: 'frogs', name: 'Frogs at night', region: 1, at: [12.0], meter: 'frogs', phase: [2, 3], sound: true,
      states: [
        { id: 'loud', min: 40, pop: 'The marsh is loud with frogs tonight.' },
        { id: 'few', min: 15, pop: 'Only a few frogs calling tonight.' },
        { id: 'quiet', min: 0, pop: 'Hardly a frog calling. The marsh is quiet.' }] },
    { id: 'campground', name: 'The campground', region: 1, at: [12.66], meter: 'campSetback', needs: 'campPlanned',
      states: [
        { id: 'edge', max: 59, pop: 'Campsites right at the water\'s edge. The bank is trampled bare.' },
        { id: 'back', max: 150, pop: 'Campsites back from the water, with a strip of willow in between.' },
        { id: 'hill', min: 151, pop: 'Campsites way up the hill. It\'s a long walk down to the water.' }] },
    { id: 'perches', name: 'Perch poles', region: 2, at: [15.3, 15.7], meter: 'hawksOnPoles',
      states: [
        { id: 'hawk', min: 1, pop: 'A hawk on a perch pole, watching the field.' },
        { id: 'empty', min: 0, pop: 'The perch poles stand empty.' }] },
    { id: 'grass', name: 'Prairie grass', region: 3, at: [16.6, 17.4, 18.4, 19.4], meter: 'grassHeight', unit: 'cm', also: [{ region: 7, at: [11.9, 15.0] }],
      states: [
        { id: 'tall', min: 46, pop: 'Tall, thick grass. I can hardly see the ground.' },
        { id: 'mixed', min: 15, pop: 'Grass about knee high, with short patches where the cattle grazed.' },
        { id: 'short', min: 0, pop: 'Short brown grass, with bare dirt between the clumps.' }] },
    { id: 'fence', name: 'Lease fence', region: 3, at: [16.7, 19.0], meter: 'wireHeight', unit: 'cm',
      states: [
        { id: 'high', min: 40, pop: 'Smooth bottom wire, about knee high off the ground.' },
        { id: 'low', min: 0, pop: 'The bottom wire sits close to the ground.' }] },
    { id: 'cutlines', name: 'Cut lines', region: 4, at: [8.2, 8.7], meter: 'lines',
      states: [
        { id: 'open', min: 30, pop: 'A straight cut line through the spruce, wide enough to drive.' },
        { id: 'healing', min: 0, pop: 'An old cut line, replanted with small spruce.' }] },
    { id: 'oldgrowth', name: 'Old forest', region: 4, at: [6.9, 7.3], meter: 'cover',
      states: [
        { id: 'old', min: 60, pop: 'Old spruce with lichen hanging from the branches.' },
        { id: 'cut', min: 0, pop: 'Stumps and young pines where the old forest was cut.' }] },
    { id: 'burn', name: 'The burn', region: 5, at: [3.4, 3.8], meter: 'burnStage', unit: 'stage',
      states: [
        { id: 'mosaic', min: 4, pop: 'A patchwork: meadow, young aspen and old spruce side by side.' },
        { id: 'aspen', min: 3, pop: 'Young aspen, waist high, growing through the old burn.' },
        { id: 'fireweed', min: 2, pop: 'Pink fireweed everywhere on the burn.' },
        { id: 'fresh', min: 1, pop: 'Black trunks and grey ash. The fire was here this year.' },
        { id: 'none', min: 0, pop: null }] },
    { id: 'pines', name: 'Whitebark pines', region: 6, at: [1.3, 1.7], meter: 'rust',
      states: [
        { id: 'dead', min: 70, pop: 'Grey, dead pines at the treeline.' },
        { id: 'rusty', min: 35, pop: 'Whitebark pines with rusty orange branches.' },
        { id: 'healthy', min: 0, pop: 'Whitebark pines with green crowns, full of cones.' }] },
    { id: 'trail', name: 'Alpine trail', region: 6, at: [2.2], meter: 'visitors', unit: 'a day',
      states: [
        { id: 'crowded', min: 401, pop: 'Hikers everywhere. The alpine meadow beside the trail is trampled.' },
        { id: 'quiet', min: 0, pop: 'A few hikers on the trail, staying on the path.' }] },
    { id: 'cottonwoods', name: 'Cottonwoods', region: 7, at: [9.4, 10.4, 11.2], meter: 'cottonYoung',
      states: [
        { id: 'young', min: 30, pop: 'Old cottonwoods with young ones growing up between them.' },
        { id: 'sprouting', min: 12, pop: 'Old cottonwoods, and a few knee-high young ones on the sand bars.' },
        { id: 'old', min: 0, pop: 'Only old cottonwoods. No young trees anywhere.' }] },
    // batch 7: Coulee Bend's riverside road (the flood release), the culverts (road crossings)
    { id: 'riverroad', name: 'Riverside road', region: 7, at: [7.0], meter: 'riverRoad',
      states: [
        { id: 'flooded', min: 30, pop: 'The river is over the road. The county has closed it.' },
        { id: 'wet', min: 5, pop: 'Mud and puddles on the road where the spring flood came up.' },
        { id: 'dry', min: 0, pop: 'The riverside road is dry, a few metres above the river.' }] },
    { id: 'culverts', name: 'Road crossing', region: 7, at: [5.35], meter: 'crossings',
      states: [
        { id: 'built', min: 4, pop: 'A culvert under the road, with low fences that guide the snakes into it.' },
        { id: 'few', min: 1, pop: 'One culvert under the road. Most snakes still cross on top.' },
        { id: 'none', min: 0, pop: 'A flattened snake on the road. Nothing gets them across safely.' }] }
  ];

  (root.VR = root.VR || {}).stateArt = { DEFAULTS: DEFAULTS, STATE_ART: STATE_ART };
})(this);
