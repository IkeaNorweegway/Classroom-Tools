#!/usr/bin/env python3
"""Render the Grade 7 Science concept reference sheets. Figure rules are at the
top of concepts_kit.py. Writes the public HTML and the markdown summary.

    python3 scripts/render_sci7_concepts.py
"""
import math
from concepts_kit import *

COURSE = 'Grade 7 Science'


def write(slug, title, unit, legend, cards, panels, **kw):
    html = page(COURSE, title, f'Grade 7 Science · Alberta Curriculum · Unit {unit}', legend=legend, cards=cards, panels=panels, **kw)
    (ROOT / f'public/materials/sci7-{slug}-concepts-v1.html').write_text(html, encoding='utf-8')
    md = ROOT / f'worksheets/grade-7-science/{slug}/sci7-{slug}-concepts-v1.md'
    md.parent.mkdir(parents=True, exist_ok=True)
    md.write_text(md_page(COURSE, title, legend, cards), encoding='utf-8')
    print('wrote', slug)


def sec(text):
    return f'<span class="second">{text}</span>'


def node(x, y, name, role, fill='#fff', c=RULE, w=92, h=40):
    return R(x - w / 2, y - h / 2, w, h, fill, c, 1.8, 9) + T(x, y - 2, name, 14, INK, w=700) + T(x, y + 14, role, 12.5, GREY)


# ── Interactions and Ecosystems ────────────────────────────────────────────
def ecosystems():
    G, B, D, AB = '#dcfce7', '#fef3c7', '#f3e8ff', '#e0f2fe'
    web = panel('An Alberta food web', 4, 270, 'Energy goes from the Sun to grass, from grass to the rabbit and the mouse, and from both to the fox. Dead matter goes to the mushroom, which returns nutrients to the soil. Soil and water supply the grass.',
        node(62, 40, 'Sun', 'abiotic', AB, '#7dd3fc'), node(62, 136, 'Grass', 'producer', G, '#86efac'), node(62, 236, 'Soil, water', 'abiotic', AB, '#7dd3fc'),
        node(210, 78, 'Rabbit', 'consumer', B, '#fcd34d'), node(210, 160, 'Mouse', 'consumer', B, '#fcd34d'), node(370, 118, 'Fox', 'consumer', B, '#fcd34d'), node(270, 236, 'Mushroom', 'decomposer', D, '#d8b4fe'),
        A(62, 62, 62, 113, ORANGE, 3), A(62, 214, 62, 159, '#0369a1', 2.5, '6 4'), A(109, 126, 162, 92, GREEN, 3), A(109, 144, 162, 156, GREEN, 3), A(257, 86, 322, 108, GREEN, 3), A(257, 154, 322, 128, GREEN, 3),
        A(228, 181, 252, 214, PURPLE, 2.2, '6 4'), A(352, 140, 304, 214, PURPLE, 2.2, '6 4'), A(223, 238, 111, 238, '#0369a1', 2.5, '6 4'),
        T(166, 230, 'nutrients', 13, '#0369a1'), T(344, 188, 'dead matter', 13, PURPLE, 'start'), T(74, 92, 'light', 13, ORANGE, 'start'),
        T(300, 20, 'solid: energy', 13, GREEN, 'start', 700), T(300, 38, 'dashed: matter', 13, GREY, 'start', 700),
        pin(1, 428, 256), pin(2, 138, 190, 168, 174), pin(3, 138, 30, 108, 36), pin(4, 24, 100, 34, 116), pin(5, 396, 72, 388, 98), pin(6, 346, 250, 316, 242), pin(7, 280, 60, 290, 97))
    levels = [('producers', 180, '#bbf7d0', '10 000'), ('primary', 138, '#fef08a', '1000'), ('secondary', 96, '#fed7aa', '100'), ('tertiary', 62, '#fecaca', '10')]
    pyr = panel('Energy pyramid (units of energy)', 2, 270, 'Four levels from producers with 10 000 units of energy to primary consumers with 1000, secondary consumers with 100 and tertiary consumers with 10. About 10 percent passes up at each step.',
        ''.join(R(107 - w / 2, 194 - i * 56, w, 40, f, '#94a3b8', 1.2, 5) + T(107, 211 - i * 56, s, 13, INK, w=700) + M(107, 228 - i * 56, e, 14) for i, (s, w, f, e) in enumerate(levels)),
        ''.join(T(107, 190 - i * 56, '↑ about 10%', 13, GREEN, w=700) for i in range(3)), T(107, 258, 'widths are not to scale', 12.5, MUTE), pin(8, 18, 130, 42, 150))
    spots = [(0, 0, '#16a34a'), (34, 6, '#eab308'), (68, 0, '#b45309'), (12, 34, '#7c3aed'), (46, 38, '#dc2626'), (80, 32, '#0284c7'), (26, 66, '#0f766e'), (62, 68, '#be185d')]
    bio = panel('Biodiversity', 3, 150, 'Two areas of eight organisms. One area has one species and low biodiversity. The other has eight species and high biodiversity.',
        R(40, 10, 112, 100, '#f8fafc', RULE), R(180, 10, 112, 100, '#f0fdf4', '#86efac'), ''.join(dot(56 + a, 25 + b, 7, '#16a34a') + dot(196 + a, 25 + b, 7, c) for a, b, c in spots), T(96, 130, '1 species: low', 14), T(236, 130, '8 species: high', 14), pin(9, 310, 24, 284, 40))
    key = panel('Keystone species', 3, 150, 'A beaver builds a dam, the dam makes a wetland, and ducks, frogs and moose move in. Without the beaver the wetland drains.',
        node(54, 48, 'Beaver', 'builds a dam', '#fef3c7', '#fcd34d', 92), node(162, 48, 'Wetland', 'forms', '#e0f2fe', '#7dd3fc', 74), node(272, 48, 'Many species', 'ducks, moose', '#dcfce7', '#86efac', 102), A(102, 48, 123, 48, GREY, 2.5), A(201, 48, 219, 48, GREY, 2.5),
        T(165, 108, 'Remove the beaver: the dam breaks,', 14, RED), T(165, 128, 'the wetland drains, species leave.', 14, RED), pin(10, 22, 13, 30, 29))
    write('interactions-ecosystems', 'Interactions and Ecosystems', 1, [
        ('Ecosystem', 'All the living and non-living things in an area, interacting.', 'everything in the box'),
        ('Biotic factor', 'A living part of the ecosystem.', 'grass, mouse, fox'),
        ('Abiotic factor', 'A non-living part of the ecosystem.', 'sunlight, water, soil'),
        ('Producer', 'Makes its own food, using sunlight.', 'grass, algae'),
        ('Consumer', 'Eats other organisms for energy.', 'rabbit, mouse, fox'),
        ('Decomposer', 'Breaks down dead matter and returns nutrients.', 'mushroom, bacteria'),
        ('Food web', 'All the connected food chains in an ecosystem.', 'two chains lead to the fox'),
        ('Trophic level', 'A feeding level in a food chain or energy pyramid.', 'producers, primary consumers'),
        ('Biodiversity', 'The variety of species in an ecosystem.', 'eight species, not one'),
        ('Keystone species', 'A species with a large effect for its numbers.', 'beaver, wolf, grizzly'),
    ], [
        dict(name='Energy flows one way', eq='Sun → producer → consumer', move='→ each arrow points to the eater', eg='Grass → rabbit → fox. Energy leaves as heat; matter is recycled.'),
        dict(name='The 10% rule', eq='10 000 → 1000 → 100 → 10', move='→ about 10% passes to the next level', eg='Most of the rest is lost as heat.'),
        dict(name='Food chain or food web', eq='chain = one path' + sec('web = all the paths'), move='→ a web shows every feeding connection', eg='Lose the rabbit: the fox eats more mice.'),
        dict(name='Biodiversity', eq='species richness = number of species', move='→ more species, usually more stable', eg='A wetland has more species than a wheat field.'),
        dict(name='Keystone species', eq='small numbers, large effect', move='→ remove it and the ecosystem changes', eg='Beaver, wolf, grizzly.'),
        dict(name='Change and succession', eq='disturbance → succession', move='→ communities recover in stages', eg='After a fire: grasses → shrubs → trees.'),
    ], [web, pyr, bio, key],
        dek='A visual reference: a food web, the roles in it, and the rules that move energy and matter through an ecosystem.',
        big_mark='→', big_text='<strong>The big idea:</strong> energy flows one way and matter cycles. Every organism is connected to others in a food web, and removing one species can change the whole system.',
        rules_title='The ecosystem rules', rules_intro='Energy flow, feeding levels, biodiversity and change, one card each.')


# ── Plants ─────────────────────────────────────────────────────────────────
def plants():
    chl = lambda x, y, r=0: E(x, y, 11, 6, '#4ade80', '#166534', 1.6, r)
    cell = panel('Plant cell', 3, 190, 'A rectangular plant cell with a thick cell wall, a membrane just inside it, a large central vacuole, a round nucleus and oval chloroplasts in the cytoplasm.',
        R(70, 12, 190, 166, '#bef264', '#4d7c0f', 2, 14), R(79, 21, 172, 148, '#f7fee7', '#65a30d', 2, 10), R(84, 26, 162, 138, '#ecfccb', '#ca8a04', 2, 8),
        E(152, 92, 46, 46, '#dbeafe', '#3b82f6', 2), T(152, 97, 'vacuole', 13, NAVY), C(222, 130, 17, '#c4b5fd', PURPLE, 2), dot(222, 130, 5, PURPLE), chl(112, 42, 20), chl(212, 48, -20), chl(228, 88, 70), chl(104, 142, -20), chl(170, 152), chl(95, 96, 85),
        pin(1, 24, 40, 74, 50), pin(2, 24, 92, 84, 110), pin(3, 24, 146, 104, 142), pin(4, 306, 60, 190, 80), pin(5, 306, 140, 228, 132))
    sysm = panel('Moving water and sugar', 3, 190, 'A plant with roots, stem and leaves. A blue xylem arrow carries water up from the roots. An orange phloem arrow carries sugar from the leaves down to the roots.',
        L(60, 150, 270, 150, '#8a6a3a', 2.5), path('M165 150 V24', c='#3f6b33', sw=34), path('M165 150 V24', c='#86c06c', sw=30), path('M165 150 C150 166 138 174 124 184 M165 150 C180 166 192 174 206 184 M165 150 V186', c='#8a6a3a', sw=3),
        E(222, 48, 44, 17, '#86efac', '#3f6b33', 2, -14), E(108, 72, 44, 17, '#86efac', '#3f6b33', 2, 14), A(157, 146, 157, 32, BLUE, 4, size=12), A(173, 50, 173, 146, ORANGE, 4, size=12),
        T(60, 112, 'xylem:', 14, BLUE, w=800), T(60, 130, 'water up', 14, BLUE), T(262, 108, 'phloem:', 14, ORANGE, w=800), T(262, 126, 'sugar from leaves', 13, ORANGE),
        pin(6, 112, 112, 156, 112), pin(7, 208, 104, 174, 104))
    pho = panel('Photosynthesis', 3, 176, 'A leaf takes in light, carbon dioxide and water, and makes glucose and gives off oxygen.',
        path('M96 84 Q150 24 234 84 Q150 144 96 84 Z', '#86efac', '#3f6b33', 2.5), L(96, 84, 234, 84, '#3f6b33', 2), T(162, 76, 'chloroplasts', 13, '#14532d'), 
        A(60, 24, 112, 58, '#d97706', 3), T(50, 20, 'light', 14, '#b45309'), A(48, 92, 94, 86, GREY, 3), M(26, 98, 'CO₂', 16), A(100, 142, 122, 112, BLUE, 3), M(82, 152, 'H₂O', 16, BLUE),
        A(238, 78, 276, 62, GREEN, 3), M(296, 62, 'O₂', 16, GREEN), A(218, 106, 246, 128, ORANGE, 3), M(276, 140, 'glucose', 15, ORANGE), M(165, 172, 'CO₂ + H₂O + light → glucose + O₂', 15), pin(8, 162, 18, 162, 52))
    pet = ''.join(E(70 + 25 * math.cos(math.radians(a)), 66 + 25 * math.sin(math.radians(a)), 20, 13, '#fbcfe8', '#be185d', 1.4, a) for a in (20, 90, 160, 225, 315))
    flower = panel('Flower to seedling', 3, 176, 'Pollen moves from the anther to the stigma of a flower. Fertilization makes a seed. The seed germinates into a seedling.',
        pet, path('M70 158 V72', c='#3f6b33', sw=4), path('M70 70 V40', c='#4d7c0f', sw=6), E(70, 36, 9, 5, '#a3e635', '#4d7c0f', 1.5), path('M70 72 Q52 60 48 46', c='#ca8a04', sw=2), E(46, 42, 6, 4.5, '#facc15', '#a16207', 1.4), path('M70 72 Q88 60 92 46', c='#ca8a04', sw=2), E(94, 42, 6, 4.5, '#facc15', '#a16207', 1.4),
        Q(94, 34, 86, 14, 76, 28, '#a16207', 2.2, '4 3', 8), T(118, 40, 'anther', 13, anchor='start'), L(116, 37, 102, 41, GREY, 1.2), T(28, 14, 'stigma', 13), L(48, 16, 62, 31, GREY, 1.2),
        A(116, 104, 148, 104, GREY, 2.5), E(172, 104, 15, 10, '#d6a35c', '#7c4a12', 2), T(172, 134, 'seed', 13), A(196, 104, 228, 104, GREY, 2.5),
        L(226, 130, 312, 130, '#8a6a3a', 2.5), path('M268 130 V92', c='#3f6b33', sw=3.5), E(256, 88, 13, 6, '#86efac', '#3f6b33', 1.6, 25), E(281, 88, 13, 6, '#86efac', '#3f6b33', 1.6, -25), path('M268 130 V154 M268 140 L258 152 M268 140 L278 152', c='#8a6a3a', sw=2), T(268, 172, 'seedling', 13),
        T(147, 88, 'fertilize', 12.5), pin(9, 130, 14, 89, 22), pin(10, 238, 70, 262, 108))
    write('plants-food-fibre', 'Plants for Food and Fibre', 2, [
        ('Cell wall', 'Rigid outer layer; gives the cell support and shape.', 'plant cells, not animal cells'),
        ('Cell membrane', 'Controls what enters and leaves the cell.', 'just inside the cell wall'),
        ('Chloroplast', 'Where photosynthesis happens; contains chlorophyll.', 'green ovals'),
        ('Vacuole', 'Large central sac that stores water.', 'fills most of the cell'),
        ('Nucleus', 'Controls the cell’s activities; contains DNA.', 'round body'),
        ('Xylem', 'Tissue that carries water and minerals up from the roots.', 'roots → leaves'),
        ('Phloem', 'Tissue that carries sugar from the leaves to the rest of the plant.', 'leaves → roots, fruit'),
        ('Photosynthesis', 'Uses light, CO₂ and water to make glucose and oxygen.', 'in the chloroplasts'),
        ('Pollination', 'Pollen moves from an anther to a stigma.', 'by bees, wind or water'),
        ('Germination', 'A seed sprouts when conditions are right.', 'water, warmth, oxygen'),
    ], [
        dict(name='Cell theory', eq='all living things are made of cells', move='→ all cells come from existing cells', eg='One cell or trillions, the cell is the basic unit of life.'),
        dict(name='Plant cell or animal cell', eq='cell wall · chloroplasts' + sec('one large central vacuole'), move='→ animal cells do not have these', eg='Both have a membrane and a nucleus.'),
        dict(name='Xylem or phloem', eq='xylem: water up' + sec('phloem: sugar from the leaves'), move='→ two vascular tissues', eg='Sugar goes down to roots and also to growing tips and fruit.'),
        dict(name='Photosynthesis', eq='CO₂ + H₂O + light → glucose + O₂', move='→ chlorophyll captures the light', eg='Glucose feeds the plant; oxygen is released.'),
        dict(name='Sexual or asexual reproduction', eq='sex cells join → variation' + sec('one parent, no sex cells → clones'), move='→ variation or speed', eg='Seeds (usually two parents) · runners, bulbs, cuttings.'),
        dict(name='From flower to seedling', eq='pollination → fertilization → seed → germination', move='→ four steps in order', eg='Pollen reaches the stigma; then sex cells join; then a seed forms.'),
    ], [cell, sysm, pho, flower],
        dek='A visual reference: a plant cell, the tissues that move water and sugar, and the processes that feed and reproduce a plant.',
        big_mark='CO₂', big_text='<strong>The big idea:</strong> plants capture light to make food, move water and sugar through vascular tissue, and reproduce sexually or asexually.',
        rules_title='The plant rules', rules_intro='Cells, tissues, photosynthesis and reproduction, one card each.')


# ── Heat ───────────────────────────────────────────────────────────────────
def heat():
    y = lambda c: 132 - (c + 273) * 108 / 373
    th = panel('Temperature scales', 2, 160, 'A thermometer drawn to scale. Water boils at 100 degrees Celsius, 373 kelvin. Water freezes at 0 degrees Celsius, 273 kelvin. Absolute zero is negative 273 degrees Celsius, 0 kelvin.',
        R(88, 12, 14, 126, '#fff', '#94a3b8', 2, 7), R(91, y(20), 8, 140 - y(20), '#dc2626', '#dc2626', 0, 3), C(95, 142, 13, '#dc2626', '#991b1b', 2),
        ''.join(L(102, y(c), 110, y(c), INK, 1.6) + T(116, y(c) + 5 + d, s, 13, INK, 'start') + T(84, y(c) + 5 + d, k, 13, INK, 'end') for c, s, k, d in [(100, '100 °C', '373 K', 0), (0, '0 °C', '273 K', 4), (-273, '−273 °C', '0 K', 0)]),
        pin(1, 190, 36, 100, y(20)), pin(10, 194, 104, 160, 120))
    flow = panel('Heat flow and equilibrium', 2, 160, 'Heat flows from a hot block at 80 degrees to a cold block at 20 degrees. Later both blocks are at 50 degrees and there is no net flow.',
        R(16, 16, 64, 46, '#fecaca', '#dc2626', 2), M(48, 45, '80 °C', 16), R(134, 16, 64, 46, '#bfdbfe', BLUE, 2), M(166, 45, '20 °C', 16), A(84, 39, 130, 39, ORANGE, 4, size=12), T(107, 28, 'heat', 13, ORANGE, w=700), T(107, 86, 'later', 13),
        R(43, 96, 64, 46, '#e9d5ff', PURPLE, 2), M(75, 125, '50 °C', 16), R(107, 96, 64, 46, '#e9d5ff', PURPLE, 2), M(139, 125, '50 °C', 16), pin(2, 107, 66, 107, 43), pin(4, 20, 120, 43, 120))
    def pts(x0, y0, w, h, nx, ny):
        return ''.join(dot(x0 + w * (i + .5) / nx, y0 + h * (j + .5) / ny, 3, '#b91c1c') for i in range(nx) for j in range(ny))
    te = panel('Same temperature, different energy', 2, 160, 'A cup and a pot of water, both at 80 degrees. The pot has more particles, so it has more thermal energy.',
        path('M22 62 V118 H66 V62', '#dbeafe', BLUE, 2.5), pts(24, 72, 40, 42, 3, 3), path('M96 36 V118 H202 V36', '#dbeafe', BLUE, 2.5), pts(98, 44, 102, 72, 7, 5), M(44, 54, '80 °C', 15), M(149, 28, '80 °C', 15), T(44, 138, 'few', 13), T(149, 138, 'many particles', 13), T(107, 156, 'the pot has more thermal energy', 12.5, NAVY, w=700), pin(3, 88, 18, 110, 48))
    cond = panel('Conduction: contact', 2, 112, 'Heat travels along a metal spoon from hot soup to the handle.',
        path('M20 54 H112 Q106 98 66 98 Q26 98 20 54 Z', '#fed7aa', ORANGE, 2), L(70, 80, 178, 20, '#64748b', 7), A(88, 58, 150, 24, RED, 3), T(156, 72, 'particles', 13), T(156, 88, 'collide', 13), pin(5, 190, 48, 160, 32))
    conv = panel('Convection: currents', 2, 112, 'Warm water rises above a burner and cool water sinks, making a loop.',
        path('M50 18 V88 H164 V18', '#e0f2fe', BLUE, 2.5), R(78, 94, 58, 8, '#f97316', '#c2410c', 1, 3), A(96, 82, 96, 30, RED, 3), Q(100, 26, 128, 18, 146, 34, '#c2410c', 2.5), A(148, 38, 148, 78, BLUE, 3), Q(144, 82, 122, 88, 104, 82, BLUE, 2.5), T(80, 60, 'warm', 13, RED, 'middle', halo=True), T(124, 60, 'cool', 13, BLUE, halo=True), pin(6, 190, 30, 152, 46))
    wave = lambda x, yy: path(f'M{x} {yy} q6 -8 12 0 t12 0 t12 0 t12 0 t12 0', c='#d97706', sw=2.5) + head(x + 70, yy, 0, '#d97706', 9)
    rad = panel('Radiation: waves', 2, 112, 'Electromagnetic waves carry energy from the Sun to a hand through empty space.',
        C(40, 54, 22, '#fde047', '#ca8a04', 2), wave(72, 36), wave(72, 56), wave(72, 76), path('M166 22 q22 32 0 64', '#fecdd3', '#be123c', 2.5), T(107, 104, 'no contact needed', 13), pin(7, 190, 22, 142, 34))
    ins = panel('Insulator', 3, 132, 'Two cups at the start at 80 degrees. After 20 minutes the bare cup is at 45 degrees and the foam-wrapped cup is at 70 degrees.',
        path('M44 30 V92 H98 V30', '#fecaca', '#dc2626', 2.5), M(71, 66, '45 °C', 15), R(216, 22, 82, 80, '#fef3c7', '#d97706', 1.5, 8), path('M230 30 V92 H284 V30', '#fecaca', '#dc2626', 2.5), M(257, 66, '70 °C', 15), A(102, 50, 140, 50, ORANGE, 3.5), A(102, 74, 140, 74, ORANGE, 3.5), A(300, 62, 316, 62, ORANGE, 2, size=7), T(71, 120, 'no wrap', 14), T(257, 120, 'foam wrap', 14), T(165, 18, 'both started at 80 °C', 13), pin(8, 186, 64, 220, 64))
    spec = panel('Specific heat capacity (same heating)', 3, 132, 'Graph of temperature against time with the same mass and the same heating. Metal warms quickly and water warms slowly.',
        A(50, 112, 300, 112, INK, 2), A(50, 112, 50, 12, INK, 2), L(50, 104, 130, 18, '#9a3412', 3.5), L(50, 104, 280, 66, BLUE, 3.5), T(144, 26, 'metal: warms fast', 14, '#9a3412', 'start', 700), T(210, 102, 'water: warms slowly', 14, BLUE, 'middle', 700), T(280, 128, 'time', 13), T(56, 24, 'temp.', 13, anchor='start'), pin(9, 312, 40, 276, 67))
    write('heat-temperature', 'Heat and Temperature', 3, [
        ('Temperature', 'How fast the particles move on average (average kinetic energy).', '20 °C = 293 K'),
        ('Heat', 'Thermal energy moving from a hotter object to a colder one.', '80 °C block → 20 °C block'),
        ('Thermal energy', 'The total kinetic energy of all the particles in an object.', 'the pot has more than the cup'),
        ('Thermal equilibrium', 'Same temperature, so there is no net heat flow.', 'both at 50 °C'),
        ('Conduction', 'Heat transfer by direct contact; best in solids.', 'a metal spoon in soup'),
        ('Convection', 'Heat transfer by moving fluids; currents carry it.', 'water in a pot, wind'),
        ('Radiation', 'Heat transfer by electromagnetic waves; no medium needed.', 'sunlight, a campfire'),
        ('Insulator', 'A material that slows heat transfer.', 'wool, foam, trapped air'),
        ('Specific heat capacity', 'Energy needed to warm 1 g of a material by 1 °C.', 'water: high · metal: low'),
        ('Absolute zero', 'The lowest possible temperature; particles have minimum energy.', '0 K = −273 °C'),
    ], [
        dict(name='Heat or temperature', eq='heat = energy transferred' + sec('temperature = average particle motion'), move='→ same temperature, maybe not same energy', eg='A lake at 20 °C holds more thermal energy than a cup at 20 °C.'),
        dict(name='Celsius and Kelvin', eq='K = °C + 273', move='→ add 273; subtract 273 to go back', eg='20 °C = 293 K &nbsp;·&nbsp; 373 K = 100 °C'),
        dict(name='Particle model', eq='warmer → faster → expands', move='→ cooler → slower → contracts', eg='A balloon shrinks in the cold.'),
        dict(name='Three ways to transfer heat', eq='conduction · convection · radiation', move='→ contact, currents, waves', eg='Radiation is the only one that works in empty space.'),
        dict(name='Thermal equilibrium', eq='heat flows hot → cold until equal', move='→ then the net flow stops', eg='A hot drink cools to room temperature.'),
        dict(name='Specific heat capacity', eq='high: warms and cools slowly', move='→ water is very high, metals are low', eg='Coastal air changes temperature slowly because of the water.'),
    ], [th, flow, te, cond, conv, rad, ins, spec],
        dek='A visual reference: temperature and heat, the particle model, and the three ways energy moves.',
        big_mark='°C', big_text='<strong>The big idea:</strong> heat is thermal energy on the move; temperature measures the average motion of the particles. Heat flows from hot to cold until equilibrium.',
        rules_title='The heat rules', rules_intro='Heat and temperature, the particle model, and the three transfer modes.')


# ── Structures ─────────────────────────────────────────────────────────────
def structures():
    sol = panel('Solid', 2, 104, 'A solid dam, filled all the way through.', poly([(66, 16), (104, 16), (158, 88), (66, 88)], '#cbd5e1', GREY), path('M18 34 H66 V88 H18', '#bfdbfe', '#bfdbfe', 1), T(42, 66, 'water', 13, NAVY), T(98, 70, 'dam', 14, INK, w=700), pin(1, 180, 30, 112, 42))
    tx = [(28, 84), (81, 84), (134, 84), (187, 84)]; up = [(54, 34), (107, 34), (160, 34)]
    fr = panel('Frame', 2, 104, 'A bridge truss made of connected bars in triangles with open spaces.', ''.join(L(*tx[i], *tx[i + 1], BLUE, 4) for i in range(3)), ''.join(L(*up[i], *up[i + 1], BLUE, 4) for i in range(2)), ''.join(L(*tx[i], *up[i], BLUE, 4) + L(*up[i], *tx[i + 1], BLUE, 4) for i in range(3)), ''.join(dot(*q, 4, NAVY) for q in tx + up), pin(2, 186, 22, 160, 34))
    sh = panel('Shell', 2, 104, 'A thin curved dome with open space inside.', path('M38 88 A69 66 0 0 1 176 88 H166 A59 57 0 0 0 48 88 Z', '#fde68a', '#b45309', 2.5), L(24, 88, 190, 88, GREY, 2.5), T(107, 76, 'open inside', 13), pin(3, 190, 24, 154, 42))
    beam = panel('A loaded beam', 3, 190, 'A beam on two supports. Its own weight is the dead load and a person is the live load. It sags: the top is squeezed in compression and the bottom is stretched in tension.',
        path('M40 88 Q165 112 290 88 L290 118 Q165 142 40 118 Z', '#dbeafe', BLUE, 2.5), poly([(56, 122), (40, 150), (72, 150)], '#94a3b8', GREY, 1.5), poly([(274, 122), (258, 150), (290, 150)], '#94a3b8', GREY, 1.5),
        C(165, 40, 9, '#fde68a', INK, 2), path('M165 49 V76 M165 58 L152 68 M165 58 L178 68 M165 76 L156 97 M165 76 L174 97', c=INK, sw=2.5), A(238, 56, 238, 92, GREY, 3), 
        A(84, 106, 128, 112, RED, 3), A(246, 106, 202, 112, RED, 3),A(140, 127, 92, 121, GREEN, 3), A(190, 127, 238, 121, GREEN, 3),
        T(238, 46, 'weight of beam', 13), T(112, 46, 'person', 13), T(165, 176, 'red: compression · green: tension', 14, INK, w=700), pin(4, 306, 62, 240, 70), pin(5, 68, 60, 150, 58), pin(6, 22, 98, 84, 106), pin(7, 120, 154, 112, 124), top=22)
    stab = panel('Stability', 3, 190, 'A wide low block with a low centre of gravity is stable. A tall narrow block with a high centre of gravity tips when leaned because its weight line falls outside its base.',
        L(16, 150, 314, 150, GREY, 2.5), R(40, 88, 110, 62, SKY, BLUE, 2.5, 2), dot(95, 119, 6, RED), L(95, 125, 95, 150, RED, 2, '4 3'), L(40, 156, 150, 156, GREEN, 5), T(95, 180, 'low and wide: stable', 13, INK, w=700),
        f'<g transform="rotate(28 246 150)">{R(206, 30, 40, 120, "#fee2e2", "#dc2626", 2.5, 2)}</g>', top=22)
    ang = math.radians(28); gx, gy = 226 - 246, 90 - 150
    cxg, cyg = 246 + gx * math.cos(ang) - gy * math.sin(ang), 150 + gx * math.sin(ang) + gy * math.cos(ang)
    stab['body'] += dot(cxg, cyg, 6, RED) + L(cxg, cyg + 6, cxg, 150, RED, 2, '4 3') + T(236, 180, 'tall and narrow: tips', 13, INK, w=700) + pin(8, 122, 62, 97, 114) + pin(9, 24, 132, 46, 156)
    lev = panel('A lever', 3, 140, 'A lever with the load of 300 newtons close to the fulcrum and an effort of 100 newtons three times as far away on the other side.',
        L(58, 88, 292, 88, GREY, 6), poly([(118, 92), (100, 122), (136, 122)], '#94a3b8', GREY, 2), R(40, 46, 40, 38, '#fecaca', '#dc2626', 2, 3), T(60, 38, 'load 300 N', 14, RED, w=700), A(292, 40, 292, 82, GREEN, 4, size=12), T(322, 30, 'effort 100 N', 14, GREEN, 'end', 700), T(118, 138, 'fulcrum', 13), T(80, 112, '1 m', 13), T(208, 112, '3 m', 13), L(60, 98, 60, 104, INK, 1.5), L(292, 98, 292, 104, INK, 1.5), top=12)
    ma = panel('Mechanical advantage', 3, 140, 'Mechanical advantage is load force divided by effort force. 300 newtons over 100 newtons is 3. The effort moves three times as far.',
        M(165, 42, 'MA = load force ÷ effort force', 18), M(165, 72, '300 N ÷ 100 N = 3', 18, BLUE), T(165, 102, 'MA > 1: less force, longer distance'.replace('>', '&gt;'), 14), T(165, 124, 'MA < 1: more force, but faster and farther'.replace('<', '&lt;'), 14), pin(10, 20, 28, 44, 34), top=12)
    write('structures-forces', 'Structures and Forces', 4, [
        ('Solid structure', 'Solid material all the way through.', 'dam, brick wall'),
        ('Frame structure', 'A rigid skeleton of connected parts with open spaces.', 'bridge truss, bicycle'),
        ('Shell structure', 'A thin curved surface that spreads out forces.', 'egg, dome, helmet'),
        ('Dead load', 'The weight of the structure itself.', 'weight of the beam'),
        ('Live load', 'Weight the structure carries that can change.', 'people, furniture, vehicles'),
        ('Compression', 'A force that squeezes or shortens.', 'top of a loaded beam'),
        ('Tension', 'A force that stretches or lengthens.', 'bottom of a loaded beam'),
        ('Centre of gravity', 'The point where all the weight seems to act.', 'the red dot'),
        ('Base of support', 'The area under a structure that holds it up.', 'the green line'),
        ('Mechanical advantage', 'Load force divided by effort force.', '300 N ÷ 100 N = 3'),
    ], [
        dict(name='Structure types', eq='solid · frame · shell', move='→ many structures combine them', eg='A dam is solid; a bicycle is a frame; an egg is a shell.'),
        dict(name='Loads', eq='dead · live · dynamic', move='→ itself, what it carries, changing forces', eg='Walls are dead; people are live; wind and earthquakes are dynamic.'),
        dict(name='Internal forces', eq='compression · tension · shear · torsion', move='→ squeeze, stretch, slide, twist', eg='Scissors shear paper; wringing a cloth is torsion.'),
        dict(name='Stability', eq='low centre of gravity + wide base', move='→ tips when its weight falls outside the base', eg='Triangles also stop a frame from wobbling.'),
        dict(name='Simple machines', eq='lever · pulley · wheel and axle · inclined plane · wedge · screw', move='→ change the size or direction of a force', eg='A ramp is an inclined plane.'),
        dict(name='Mechanical advantage', eq='MA = load force / effort force', move='→ less force means more distance', eg='MA = 3: a third of the force, three times the distance. No energy is created.'),
    ], [sol, fr, sh, beam, stab, lev, ma],
        dek='A visual reference: three structure types, the loads they carry, the forces inside them, and how machines give a mechanical advantage.',
        big_mark='F', big_text='<strong>The big idea:</strong> loads create forces inside every structure: compression, tension, shear and torsion. A low centre of gravity and a wide base keep it stable.',
        rules_title='The structures rules', rules_intro='Structure types, loads, internal forces, stability and simple machines.')


# ── Planet Earth ───────────────────────────────────────────────────────────
def earth():
    cx, cy = 150, 100
    lay = panel('Earth’s layers (not to scale)', 3, 206, 'A cutaway of Earth: a thin crust, the mantle, the liquid outer core and the solid inner core.',
        C(cx, cy, 92, '#8b5a2b', '#6b4423', 1.5), C(cx, cy, 84, '#f97316', '#c2410c', 1.5), C(cx, cy, 50, '#fbbf24', '#b45309', 1.5), C(cx, cy, 25, '#fef08a', '#a16207', 1.5),
        pin(1, 272, 26, *on_circle(cx, cy, 88, 45)), T(290, 31, 'crust', 13, anchor='start'), pin(2, 272, 76, *on_circle(cx, cy, 67, 22)), T(262, 106, 'mantle', 13, anchor='start'), pin(3, 272, 134, *on_circle(cx, cy, 38, -15)), T(258, 164, 'outer core', 13, anchor='start'), pin(4, 24, 180, *on_circle(cx, cy, 8, 220)), T(40, 198, 'inner core', 13, anchor='start'))
    ig, se, me = (165, 34), (266, 150), (64, 150)
    def rock(p, s, how, fill, c):
        return R(p[0] - 56, p[1] - 22, 112, 44, fill, c, 2, 10) + T(p[0], p[1] - 3, s, 14, INK, w=800) + T(p[0], p[1] + 14, how, 12.5, GREY)
    cyc = panel('Rock cycle', 3, 206, 'Igneous rock weathers to sediment and becomes sedimentary rock. Heat and pressure make metamorphic rock. Melting and cooling make igneous rock. Dashed arrows show the changes can go either way round.',
        A(206, 60, 252, 122, '#b45309', 3), A(206, 150, 124, 150, '#b45309', 3), A(78, 122, 124, 60, '#b45309', 3),
        rock(ig, 'Igneous', 'magma cools', '#fee2e2', '#f87171'), rock(se, 'Sedimentary', 'layers cement', '#fef3c7', '#fbbf24'), rock(me, 'Metamorphic', 'heat + pressure', '#ede9fe', '#a78bfa'),
        T(244, 84, 'weathering', 13, anchor='start'), T(86, 84, 'melting', 13, anchor='end'), T(165, 198, 'Any rock type can become any other.', 13, NAVY, w=700),
        pin(5, 94, 22, 109, 30), pin(6, 312, 116, 304, 130), pin(7, 18, 116, 26, 130))
    def slab(x, y, w, h, c='#bfdbfe'):
        return R(x, y, w, h, c, BLUE, 1.8, 2)
    div = panel('Divergent: apart (side view)', 2, 150, 'Two plates move apart and magma rises between them.',
        slab(12, 46, 82, 30), slab(120, 46, 82, 30), poly([(94, 112), (107, 40), (120, 112)], '#fb923c', ORANGE, 1.5), R(12, 112, 190, 14, '#fed7aa', '#fed7aa', 0, 0), A(74, 61, 32, 61, INK, 3), A(140, 61, 182, 61, INK, 3), T(107, 144, 'magma rises: ridge', 13), pin(8, 34, 22, 44, 48), pin(9, 152, 22, 109, 46))
    con = panel('Convergent: together (side view)', 2, 150, 'Two plates push together. One plate slides under the other.',
        path('M12 52 H100 L162 108 L146 124 L92 78 H12 Z', '#bfdbfe', BLUE, 1.8), path('M108 46 H204 V76 H132 Z', '#d9f99d', '#4d7c0f', 1.8), poly([(138, 46), (154, 22), (170, 46)], '#a3a3a3', GREY, 1.5), A(22, 65, 72, 65, INK, 3), A(198, 62, 152, 62, INK, 3), T(107, 144, 'one plate subducts', 13), pin(10, 72, 24, 106, 52))
    tra = panel('Transform: past (top view)', 2, 150, 'Seen from above, two plates slide past each other in opposite directions along a fault. A road is offset.',
        slab(24, 10, 80, 116), slab(110, 10, 80, 116, '#d9f99d'), L(107, 10, 107, 126, RED, 3, '6 4'), A(64, 106, 64, 30, INK, 3.5), A(150, 30, 150, 106, INK, 3.5), L(26, 50, 103, 50, GREY, 4), L(111, 86, 188, 86, GREY, 4), T(107, 144, 'grey: one road, broken', 13), pin(11, 88, 118, 106, 100))
    write('planet-earth', 'Planet Earth', 5, [
        ('Crust', 'The thin, rocky outer layer of Earth.', 'where we live'),
        ('Mantle', 'Hot rock that flows very slowly; helps move the plates.', 'convection currents'),
        ('Outer core', 'Liquid metal around the inner core.', 'makes the magnetic field'),
        ('Inner core', 'Solid metal centre, under extreme pressure.', 'iron and nickel'),
        ('Igneous rock', 'Forms when magma or lava cools and hardens.', 'granite, basalt'),
        ('Sedimentary rock', 'Forms when sediments are compacted and cemented.', 'limestone, sandstone'),
        ('Metamorphic rock', 'Forms when heat and pressure change a rock.', 'marble, slate'),
        ('Tectonic plate', 'A large moving slab of crust and upper mantle.', 'North American plate'),
        ('Divergent boundary', 'Plates move apart; magma rises to fill the gap.', 'mid-ocean ridge'),
        ('Convergent boundary', 'Plates move together; one may slide under (subduct).', 'mountains, volcanoes'),
        ('Transform boundary', 'Plates slide past each other.', 'San Andreas fault'),
    ], [
        dict(name='Earth’s layers', eq='crust → mantle → outer core → inner core', move='→ rock, hot rock, liquid metal, solid metal', eg='The inner core is hottest but solid, because of the pressure.'),
        dict(name='The rock cycle', eq='igneous · sedimentary · metamorphic', move='→ cooling, cementing, heat and pressure', eg='Any rock type can become any other.'),
        dict(name='Plate boundaries', eq='divergent · convergent · transform', move='→ apart, together, past', eg='Most earthquakes and volcanoes are near boundaries.'),
        dict(name='Evidence for plate tectonics', eq='fit · fossils · magnetic stripes · GPS', move='→ matching clues across continents', eg='The coasts of Africa and South America fit together.'),
        dict(name='Earthquakes', eq='focus: underground' + sec('epicenter: on the surface above it'), move='→ Richter: energy · Mercalli: effects', eg='Stress builds until rock breaks and sends out seismic waves.'),
        dict(name='Volcanoes', eq='shield: runny lava, gentle' + sec('composite: thick lava, explosive'), move='→ thicker lava, more explosive', eg='Mauna Loa is a shield; Mount St. Helens is a composite.'),
    ], [lay, cyc, div, con, tra],
        dek='A visual reference: Earth’s layers, the rock cycle, and the plate boundaries that build mountains, volcanoes and earthquakes.',
        big_mark='↻', big_text='<strong>The big idea:</strong> Earth is always changing: plates move, rocks are recycled, and the land is built up and worn down.',
        rules_title='The Planet Earth rules', rules_intro='Layers, rocks, plates, earthquakes and volcanoes, one card each.')


for build in (ecosystems, plants, heat, structures, earth):
    build()
