#!/usr/bin/env python3
"""Render the Math 9 concept reference sheets (all but Powers, which is hand-made
and supplies the shared CSS). Figure rules are at the top of concepts_kit.py.

Writes the worksheet copy, the public copy and the markdown summary.

    python3 scripts/render_math9_concepts.py
"""
import math
from concepts_kit import *

COURSE = 'Grade 9 Mathematics'


def write(slug, title, legend, cards, panels, strand, **kw):
    html = page(COURSE, title, f'Grade 9 Mathematics · Alberta Curriculum · {strand}', legend=legend, cards=cards, panels=panels, **kw)
    src = next((ROOT / 'worksheets/math-9').rglob(f'math9-{slug}-concepts-v1.html'))
    pub = ROOT / 'public/materials/math-9/worksheets' / src.relative_to(ROOT / 'worksheets/math-9')
    src.write_text(html, encoding='utf-8')
    pub.write_text(html, encoding='utf-8')
    src.with_suffix('.md').write_text(md_page(COURSE, title, legend, cards), encoding='utf-8')
    print('wrote', slug)


def sec(text):
    return f'<span class="second">{text}</span>'


def frac(x, y, a, b, size=26, c=INK, w=None):
    w = w or size * .8
    return M(x, y - 8, a, size, c) + L(x - w / 2, y, x + w / 2, y, c, 2.5) + M(x, y + size * .85, b, size, c)


# ── Rational numbers ───────────────────────────────────────────────────────
def rational():
    frac_p = panel('A rational number', 2, 150, 'A fraction a over b. The numerator a is on top, the denominator b is below, and b is not zero.',
        frac(70, 72, 'a', 'b', 50, w=46), T(112, 48, 'numerator', 14, anchor='start'), T(112, 104, 'denominator', 14, anchor='start'),
        T(107, 143, 'a and b are integers, b ≠ 0', 14), pin(1, 20, 24, 46, 58))
    rec = panel('Reciprocal', 2, 150, 'Two thirds flips to three halves. Two thirds times three halves equals one.',
        frac(58, 66, '2', '3', 34), A(88, 66, 128, 66, BLUE, 3), frac(158, 66, '3', '2', 34, BLUE), T(108, 54, 'flip', 13),
        M(107, 142, '2/3 × 3/2 = 1', 17), pin(4, 20, 24, 44, 48))
    def strip(y, k, c):
        w = 15
        return ''.join(R(17 + i * w, y, w, 22, c if i < k else '#fff', '#94a3b8', 1, 0) for i in range(12))
    lcd = panel('LCD of 1/4 and 1/6 is 12', 2, 150, 'Two strips cut into twelfths: one quarter is three twelfths and one sixth is two twelfths.',
        M(17, 38, '1/4 = 3/12', 17, anchor='start'), strip(46, 3, '#93c5fd'), M(17, 96, '1/6 = 2/12', 17, anchor='start'), strip(104, 2, '#fcd34d'),
        T(107, 144, 'same-size pieces', 14), pin(3, 190, 24, 180, 46))
    x = lambda v: 165 + 135 * v
    line = panel('Opposites on the number line', 3, 130, 'A number line from negative one to one. Negative three quarters and three quarters are opposites, the same distance from zero.',
        L(x(-1) - 12, 84, x(1) + 12, 84, INK, 2.5),
        ''.join(L(x(k / 4), 79, x(k / 4), 89, INK, 1.8) for k in range(-4, 5)),
        ''.join(M(x(v), 112, s, 16) for v, s in [(-1, '−1'), (-.75, '−3/4'), (-.25, '−1/4'), (0, '0'), (.75, '3/4'), (1, '1')]),
        dot(x(-.75), 84, 6, BLUE), dot(x(.75), 84, 6, BLUE), dot(x(-.25), 84, 5, GREY),
        Q(x(0), 74, x(-.375), 36, x(-.75), 74, PURPLE, 2, '5 4'), Q(x(0), 74, x(.375), 36, x(.75), 74, PURPLE, 2, '5 4'),
        T(x(-.375), 44, '3/4 unit', 13, PURPLE), T(x(.375), 44, '3/4 unit', 13, PURPLE), pin(2, x(.95), 40, x(.75), 84))
    rows = [('B', 'Brackets'), ('E', 'Exponents'), ('D/M', 'Divide or multiply, left to right'), ('A/S', 'Add or subtract, left to right')]
    bed = panel('Order of operations', 3, 130, 'Brackets, then exponents, then divide or multiply left to right, then add or subtract left to right.',
        ''.join(R(44, 8 + i * 30, 52, 24, SKY, SKY, 1, 6) + T(70, 25 + i * 30, a, 14, NAVY, w=800) + T(108, 25 + i * 30, b, 14, INK, 'start') for i, (a, b) in enumerate(rows)),
        pin(5, 20, 20, 44, 20))
    write('rational-numbers', 'Rational Numbers', [
        ('Rational number', 'Any number that can be written as a/b, where a and b are integers and b ≠ 0.', '−3/4, 5, 0.25'),
        ('Opposite', 'The number the same distance from 0 on the other side. That distance is the absolute value.', 'opposite of −3/4 is 3/4'),
        ('LCD', 'Least common denominator: the smallest denominator the fractions can share.', 'LCD of 1/4 and 1/6 is 12'),
        ('Reciprocal', 'The fraction flipped. A number times its reciprocal is 1.', 'reciprocal of 2/3 is 3/2'),
        ('BEDMAS', 'Order of operations: Brackets, Exponents, Divide/Multiply, Add/Subtract.', '2 + 3 × 4 = 14'),
    ], [
        dict(name='Compare negatives', eq='−1/4 &gt; −3/4', move='→ closer to zero is greater', eg='−1/4 is closer to 0, so it is greater.'),
        dict(name='Add or subtract fractions', eq='1/2 + 1/3 = 3/6 + 2/6 = 5/6', move='→ find the LCD first', eg='Add only the numerators. Keep the denominator.'),
        dict(name='Multiply fractions', eq='(−3/4) × (2/5) = −6/20 = −3/10', move='→ multiply across', eg='Negative × positive = negative.'),
        dict(name='Divide fractions', eq='(3/4) ÷ (2/5) = (3/4) × (5/2) = 15/8', move='→ multiply by the reciprocal', eg='Keep the first, flip the second, multiply.'),
        dict(name='Sign rules', eq='(−) × (−) = (+) &nbsp;·&nbsp; (−) × (+) = (−)', move='→ count negative factors', eg='Odd number of negative factors → negative result.'),
        dict(name='BEDMAS order', eq='B → E → D/M → A/S', move='→ left to right within a step', eg='2 + 3 × 4 = 2 + 12 = 14'),
    ], [frac_p, rec, lcd, line, bed], 'Number',
        dek='A visual reference: the parts of a rational number, the words you need, and the rules for computing with fractions and signs.',
        big_mark='a/b', big_text='<strong>The big idea:</strong> every rational number can be written as a fraction. Find the LCD to add or subtract, multiply by the reciprocal to divide, and count the negative signs.',
        rules_title='Rules at a glance', rules_intro='Every rule for fractions and signs, with the move that makes it work.')


# ── Square roots ───────────────────────────────────────────────────────────
def roots():
    s = 22
    sq = panel('A perfect square', 3, 150, 'A five by five grid of 25 squares with side 5. The square root of 25 is 5.',
        ''.join(R(70 + i * s, 18 + j * s, s, s, PALE, '#93c5fd', 1.2, 0) for i in range(5) for j in range(5)),
        M(125, 146, '5', 18), M(56, 79, '5', 18), M(250, 64, '5 × 5 = 25', 20), M(250, 98, '√25 = 5', 20, BLUE), pin(1, 30, 24, 70, 34))
    rad = panel('Parts of a square root', 3, 150, 'The square root of 49 equals 7. The 49 under the radical symbol is the radicand and 7 is the principal square root.',
        path('M70 82 L82 76 L98 110 L118 34 H196', c=NAVY, sw=4.5), M(156, 98, '49', 56), M(216, 98, '=', 40, anchor='middle'), M(262, 98, '7', 56, BLUE),
        T(156, 140, 'radicand', 14), T(262, 140, 'positive root', 14), pin(3, 100, 136, 134, 104), pin(2, 304, 34, 274, 62))
    x = lambda v: 60 + 210 * (v - 6)
    est = panel('Estimate √40', 3, 150, 'A number line from 6 to 7. The square root of 40 is at about 6.3, between root 36 and root 49.',
        L(40, 84, 290, 84, INK, 2.5), ''.join(L(x(6 + k / 10), 80 if k % 5 else 76, x(6 + k / 10), 88 if k % 5 else 92, INK, 1.5) for k in range(11)),
        M(x(6), 114, '6', 18), M(x(7), 114, '7', 18), M(x(6), 138, '= √36', 16, GREY), M(x(7), 138, '= √49', 16, GREY),
        dot(x(math.sqrt(40)), 84, 6, BLUE), M(x(math.sqrt(40)) + 8, 60, '√40 ≈ 6.3', 18, BLUE, 'start'), pin(4, 60, 34, x(math.sqrt(40)), 84))
    k = 13; a = (84, 118); b = (84 + 8 * k, 118); c = (84, 118 - 6 * k)
    tri = panel('Right triangle', 3, 150, 'A right triangle with legs 6 and 8 and hypotenuse 10. The right angle is opposite the hypotenuse.',
        poly([a, b, c], PALE), square(a, b, c, 12), M(70, 84, '6', 19), M(136, 138, '8', 19), M(148, 70, '10', 19, BLUE),
        T(200, 52, 'hypotenuse', 14, anchor='start'), T(200, 88, '6² + 8² = 10²', 15, anchor='start', math_=True), T(200, 110, '36 + 64 = 100', 15, anchor='start', math_=True),
        pin(5, 184, 20, (b[0] + c[0]) / 2 - 14, (b[1] + c[1]) / 2 - 10.5))
    write('square-roots', 'Square Roots and Radicals', [
        ('Perfect square', 'A whole number that is the square of a whole number.', '25 = 5², 49 = 7²'),
        ('Principal square root', 'The positive square root. The symbol √ always means this one.', '√25 = 5, not ±5'),
        ('Radicand', 'The number under the radical symbol.', 'in √49, the radicand is 49'),
        ('Irrational number', 'Cannot be written as a/b; its decimal never ends and never repeats.', '√40, √2, π'),
        ('Hypotenuse', 'The side opposite the right angle; always the longest side.', 'c in a² + b² = c²'),
    ], [
        dict(name='Principal square root', eq='√a ≥ 0', move='→ take the positive root', eg='√9 = 3, not ±3'),
        dict(name='Square root of a fraction', eq='√(a/b) = √a / √b', move='→ root the top and the bottom', eg='√(9/25) = 3/5'),
        dict(name='Works over ×, not over +', eq='√(ab) = √a × √b' + sec('√(a + b) ≠ √a + √b'), move='→ add first, then root', eg='√(9 + 16) = √25 = 5, but √9 + √16 = 3 + 4 = 7'),
        dict(name='Perfect square test', eq='whole number n: √n is rational only if n is a perfect square', move='→ check the list of squares', eg='√49 = 7 &nbsp;·&nbsp; √50 is irrational'),
        dict(name='Estimate a square root', eq='36 &lt; 40 &lt; 49, so 6 &lt; √40 &lt; 7', move='→ bracket between perfect squares', eg='40 is closer to 36, so √40 ≈ 6.3'),
        dict(name='Pythagorean theorem', eq='a² + b² = c²', move='→ c is the hypotenuse', eg='6² + 8² = 36 + 64 = 100 = 10²'),
    ], [sq, rad, est, tri], 'Number',
        dek='A visual reference: the parts of a radical, the words you need, and the rules for estimating roots and using the Pythagorean theorem.',
        big_mark='√', big_text='<strong>The big idea:</strong> a square root asks which number, multiplied by itself, gives this one. The principal root is the positive answer, and roots split over multiplication, not addition.',
        rules_title='Rules at a glance', rules_intro='The root rules and the Pythagorean relationship, one card each.')


# ── Linear relations ───────────────────────────────────────────────────────
def relations():
    X = lambda v: 46 + 52 * v
    Y = lambda v: 268 - 27 * v
    g = ''.join(L(X(i), Y(0), X(i), Y(9), '#e2e8f0', 1) for i in range(1, 8)) + ''.join(L(X(0), Y(j), X(7), Y(j), '#e2e8f0', 1) for j in range(1, 10))
    ax = A(X(0), Y(0), X(7.4), Y(0), INK, 2) + A(X(0), Y(0), X(0), Y(9.6), INK, 2) + M(X(7.5), Y(0) + 18, 'x', 16, italic=True) + M(X(0) - 14, Y(9.4), 'y', 16, italic=True)
    ax += ''.join(T(X(i), Y(0) + 18, i, 13) for i in range(0, 8)) + ''.join(T(X(0) - 8, Y(j) + 5, j, 13, anchor='end') for j in (2, 4, 6, 8))
    graph = panel('Two lines on one grid', 4, 296, 'Grid with y equals negative 2x plus 8, from (0, 8) to (4, 0), and y equals x through the origin. A slope triangle on the first line runs 1 and rises negative 2.',
        g, ax, L(X(0), Y(0), X(7), Y(7), ORANGE, 3, '8 5'), L(X(0), Y(8), X(4), Y(0), BLUE, 3.5),
        L(X(1), Y(6), X(2), Y(6), GREEN, 3), L(X(2), Y(6), X(2), Y(4), GREEN, 3),
        T(X(1.5), Y(6) - 7, 'run 1', 13, GREEN, w=700, halo=True), T(X(2) + 7, Y(5) + 5, 'rise −2', 13, GREEN, 'start', 700, halo=True),
        dot(X(0), Y(8), 6, BLUE), dot(X(4), Y(0), 6, BLUE),
        T(X(0) + 17, Y(8) - 2, '(0, 8)', 14, INK, 'start', 700, halo=True), T(X(4) + 14, Y(0) - 8, '(4, 0)', 14, INK, 'start', 700, halo=True),
        M(X(4.1), Y(8.4), 'partial: y = −2x + 8', 16, BLUE, halo=True), M(X(6.1), Y(4.1), 'direct: y = x', 16, ORANGE, halo=True),
        pin(1, X(2.1), Y(1.1), X(2.95), Y(2)), pin(2, X(1), Y(3.6), X(1.94), Y(5.2)), pin(3, X(.42), Y(9.3), X(0) + 2, Y(8) - 3), pin(4, X(4.25), Y(2.3), X(4) + 1, Y(0) - 5),
        pin(5, X(6.6), Y(5.2), X(5.8), Y(5.8)), pin(6, X(2.1), Y(7.4), X(.5), Y(7)))
    tb = ''.join(R(20, 138 + i * 28, 46, 28, '#fff' if i else SKY, RULE, 1, 0) + R(66, 138 + i * 28, 46, 28, '#fff' if i else SKY, RULE, 1, 0) + M(43, 158 + i * 28, a, 16, italic=not i) + M(89, 158 + i * 28, b, 16, italic=not i)
                 for i, (a, b) in enumerate([('x', 'y'), (0, 8), (1, 6), (2, 4), (3, 2)]))
    st = ''.join(Q(114, 180 + i * 28, 136, 194 + i * 28, 115, 206 + i * 28, GREEN, 2, size=7) + T(134, 198 + i * 28, '−2', 14, GREEN, 'start', 700) for i in range(3))
    four = panel('Rule of Four: one relation', 2, 296, 'The same relation in words, starts at 8 and drops 2 each time; as an equation, y equals negative 2x plus 8; as a table; and as the graph beside it. In the table y changes by negative 2 each time x goes up by 1.',
        T(20, 22, 'Verbal', 13, MUTE, 'start', 700), M(20, 41, 'starts at 8, drops 2 each time', 14, anchor='start', w=600),
        T(20, 68, 'Equation', 13, MUTE, 'start', 700), M(20, 88, 'y = −2x + 8', 17, BLUE, 'start'), T(20, 114, 'Graph: the solid line', 13, MUTE, 'start', 700), T(20, 133, 'Table', 13, MUTE, 'start', 700),
        tb, st, T(107, 292, 'x goes up 1 → y changes by −2', 12.5, GREY), pin(7, 192, 222, 156, 222))
    write('linear-relations', 'Linear Relations', [
        ('Linear relation', 'Equal changes in x produce equal changes in y. The graph is a straight line.', 'y = −2x + 8'),
        ('Slope (m)', 'Steepness and direction of the line: rise over run.', 'm = −2/1 = −2'),
        ('y-intercept (b)', 'Where the line crosses the y-axis (x = 0).', 'in y = −2x + 8, b = 8'),
        ('x-intercept', 'Where the line crosses the x-axis (y = 0).', '0 = −2x + 8, so x = 4'),
        ('Direct variation', 'Linear relation with y-intercept 0; passes through the origin.', 'y = kx'),
        ('Partial variation', 'Linear relation with a y-intercept that is not 0.', 'y = kx + b'),
        ('Rate of change', 'How much y changes when x goes up by 1; the same as slope.', '$50/hour → m = 50'),
    ], [
        dict(name='Slope from two points', eq='m = (y₂ − y₁) / (x₂ − x₁)', move='→ rise over run', eg='(1, 3) and (4, 12): m = 9/3 = 3'),
        dict(name='Slope-intercept form', eq='y = mx + b', move='→ m = slope, b = y-intercept', eg='y = 2x + 5: m = 2, b = 5'),
        dict(name='Find b from a point', eq='y = mx + b', move='→ substitute a point, solve for b', eg='m = 3, point (2, 10): 10 = 3(2) + b → b = 4'),
        dict(name='Direct or partial variation', eq='y = kx &nbsp;·&nbsp; y = kx + b', move='→ direct passes through the origin', eg='y = 3x is direct; y = 3x + 2 is partial'),
        dict(name='Rate of change', eq='m = Δy / Δx', move='→ change in y for one unit of x', eg='y goes up $150 in 3 hours: m = 150/3 = $50/hour'),
        dict(name='Rule of Four', eq='verbal · table · equation · graph', move='→ one relation, four views', eg='y = −2x + 8 is shown all four ways on page 1.'),
    ], [graph, four], 'Algebra',
        dek='A visual reference: a line on a graph, the words that describe it, and the formulas that connect its four representations.',
        big_mark='y = mx + b', big_text='<strong>The big idea:</strong> every linear relation tells the same story four ways: words, a table, an equation and a graph. Slope is the rate of change; the y-intercept is the starting value.',
        rules_title='Formulas and rules', rules_intro='Slope, the intercepts, and the four representations they connect.')


# ── Linear equations ───────────────────────────────────────────────────────
def equations():
    def pan(x):
        return L(x, 34, x - 45, 86, GREY, 1.8) + L(x, 34, x + 45, 86, GREY, 1.8) + path(f'M{x-46} 86 H{x+46} Q{x+40} 98 {x+26} 98 H{x-26} Q{x-40} 98 {x-46} 86 Z', SKY, BLUE, 2)
    bal = panel('An equation is a balance', 3, 160, 'A level balance scale with 3x plus 5 on one side and 14 on the other. The solution is x equals 3.',
        L(82, 34, 248, 34, INK, 4), L(165, 34, 165, 128, INK, 4), L(135, 128, 195, 128, INK, 4), dot(165, 34, 5), pan(82), pan(248),
        M(82, 80, '3x + 5', 16), M(248, 80, '14', 17), R(120, 134, 90, 24, PALE, '#93c5fd', 1.5, 7), M(165, 152, 'x = 3', 17, BLUE),
        pin(1, 165, 13), pin(2, 80, 146, 120, 146))
    x = lambda v: 56 + 40 * v
    ineq = panel('An inequality and its solution set', 3, 160, 'A number line for x greater than or equal to 2: a closed dot at 2 and shading to the right.',
        M(165, 36, 'x ≥ 2', 26, BLUE), A(x(-.7), 96, x(6.4), 96, INK, 2), ''.join(L(x(k), 91, x(k), 101, INK, 1.8) + M(x(k), 124, k, 17) for k in range(0, 7)),
        A(x(2), 96, x(6.4), 96, BLUE, 7, size=14), dot(x(2), 96, 8, BLUE), T(x(2), 148, 'closed dot: 2 is included', 14),
        pin(4, 96, 30, 130, 30), pin(6, x(5), 62, x(5), 96))
    lcd = panel('Clear the fractions', 3, 130, 'x over 3 plus 1 over 4 equals 5 over 12. Multiply every term by the LCD, 12, to get 4x plus 3 equals 5.',
        M(165, 28, 'x/3 + 1/4 = 5/12', 21), A(96, 40, 96, 88, BLUE, 2.5), T(112, 68, 'multiply every term by 12', 14, BLUE, 'start', 700), M(165, 114, '4x + 3 = 5', 21), pin(5, 40, 64, 92, 64))
    steps = ['Distribute', 'Combine', 'Variables', 'Constants', 'Divide', 'Verify']
    box = ''
    for i, s in enumerate(steps):
        cx, y = 62 + (i % 3) * 103, 16 + (i // 3) * 62
        box += R(cx - 42, y, 84, 34, '#dcfce7' if i == 5 else PALE, '#86efac' if i == 5 else '#93c5fd', 1.5, 8) + T(cx, y + 22, s, 14, '#166534' if i == 5 else NAVY, w=700)
        if i % 3 < 2:
            box += A(cx + 44, y + 17, cx + 59, y + 17, GREY, 2, size=7)
    box += path('M268 50 V64 H62 V70', c=GREY, sw=2) + head(62, 77, math.pi / 2, GREY, 7)
    order = panel('Solve in order', 3, 130, 'Six steps in order: distribute, combine, variables, constants, divide, verify.', box, pin(3, 268, 120, 268, 110))
    write('linear-equations', 'Linear Equations and Inequalities', [
        ('Equation', 'Two expressions set equal.', '3x + 5 = 14'),
        ('Solution', 'The value that makes the equation true.', 'x = 3'),
        ('Verify', 'Substitute the solution into the original equation to check.', '3(3) + 5 = 14 ✓'),
        ('Inequality', 'Two expressions compared with &lt;, &gt;, ≤ or ≥.', '2x + 1 ≥ 5'),
        ('LCD', 'Least common denominator; multiply by it to clear fractions.', 'LCD of 3, 4 and 12 is 12'),
        ('Solution set', 'All the values that make an inequality true.', 'x ≥ 2'),
    ], [
        dict(name='Solve in order', eq='Distribute → Combine → Variables → Constants → Divide → Verify', move='→ skip a step you do not need', eg='4(x − 3) = 2x + 6 → 4x − 12 = 2x + 6 → 2x = 18 → x = 9'),
        dict(name='Clear the fractions', eq='multiply every term by the LCD', move='→ do this before the six steps', eg='x/3 + 1/4 = 5/12 → 4x + 3 = 5 → x = 1/2'),
        dict(name='Inequality sign flip', eq='× or ÷ both sides by a negative', move='→ flip the inequality sign', eg='−3x ≤ −6 → x ≥ 2'),
        dict(name='Verify the solution', eq='substitute into the original', move='→ check both sides match', eg='3x + 5 = 14, x = 3: 3(3) + 5 = 14 ✓'),
        dict(name='Graph a solution set', eq='open circle: &lt; or &gt;' + sec('closed circle: ≤ or ≥'), move='→ shade the side that is true', eg='x ≥ 2: closed circle at 2, shade to the right'),
        dict(name='One solution or many', eq='equation: one value' + sec('inequality: a set of values'), move='→ test a value to check the side', eg='x ≥ 2: test x = 5. 5 ≥ 2 is true, so shade that side.'),
    ], [bal, ineq, lcd, order], 'Algebra',
        dek='A visual reference: the balance model, the words you need, and the six-step path that solves equations and inequalities.',
        big_mark='x = ?', big_text='<strong>The big idea:</strong> an equation is a balance: whatever you do to one side, you do to the other. An inequality works the same way, but its sign flips when you multiply or divide by a negative.',
        rules_title='The solving rules', rules_intro='The step order, the fraction-clearing move, and the one inequality exception.',
        band=band_html('The one inequality rule', 'Solve inequalities exactly like equations, with one exception.',
            '<div class="band-eq">When you <strong>multiply or divide both sides by a negative</strong>, flip the inequality sign.<br>−3x ≤ −6 &nbsp;→&nbsp; x ≥ 2</div>'))


# ── Polynomials ────────────────────────────────────────────────────────────
def polynomials():
    def br(a, b, y):
        return path(f'M{a} {y} V{y+7} H{b} V{y}', c='#93c5fd', sw=2.5)
    ana = panel('Parts of a polynomial', 3, 176, 'The polynomial 3x squared minus 2x plus 5. Braces show the whole polynomial and one term. The coefficient negative 2 and the exponent 2 are marked.',
        path('M52 36 V28 H280 V36', c='#93c5fd', sw=2.5), M(86, 92, '3x²', 44), M(142, 92, '−', 38), M(186, 92, '2x', 44), M(230, 92, '+', 38), M(264, 92, '5', 44),
        br(54, 118, 102), br(130, 181, 102), T(81, 138, 'term', 14, anchor='start'), T(158, 138, 'coefficient −2', 14, anchor='start'),
        T(165, 168, 'the exponent 2 gives this term degree 2', 13),
        pin(1, 166, 14, 166, 28), pin(2, 64, 133, 82, 109), pin(3, 141, 133, 158, 109), pin(4, 26, 58, 106, 62))
    terms = [('4x²', 60, 2), ('− x', 150, 1), ('+ 7', 240, 0)]
    std = panel('Standard form and degree', 3, 176, 'The polynomial 4x squared minus x plus 7. Its terms have degrees 2, 1 and 0, from highest to lowest, so the polynomial has degree 2.',
        ''.join(M(x, 78, s, 38) + C(x, 122, 15, SKY if d == 2 else '#fff', BLUE if d == 2 else RULE, 2) + T(x, 127, d, 15, NAVY, w=800) for s, x, d in terms),
        A(80, 122, 130, 122, GREY, 2, size=8), A(170, 122, 220, 122, GREY, 2, size=8), T(165, 166, 'degrees: highest to lowest', 14),
        pin(5, 24, 98, 47, 115), pin(7, 300, 40, 258, 58))
    like = panel('Like terms', 3, 160, 'Three x squared and negative seven x squared are like terms and combine to negative four x squared. Three x squared and two x are not like terms.',
        R(16, 12, 298, 60, '#f0fdf4', '#bbf7d0'), M(165, 38, '3x² and −7x²', 20), T(165, 60, 'same variable, same power: 3x² − 7x² = −4x²', 13, '#166534'),
        R(16, 86, 298, 60, '#fef2f2', '#fecaca'), M(165, 112, '3x² and 2x', 20), T(165, 134, 'different powers: cannot combine', 13, RED), pin(6, 52, 34, 92, 34))
    x0, y0, w2, w1, h1, h3 = 108, 34, 100, 50, 44, 62
    area = panel('Area model: (x + 3)(2x − 1)', 3, 160, 'A two by two area model. Row x: 2x squared and negative x. Row 3: 6x and negative 3. The total is 2x squared plus 5x minus 3.',
        M(x0 + w2 / 2, 26, '2x', 18, BLUE), M(x0 + w2 + w1 / 2, 26, '−1', 18, BLUE), M(x0 - 18, y0 + 28, 'x', 18, BLUE), M(x0 - 18, y0 + h1 + 37, '+3', 18, BLUE),
        R(x0, y0, w2, h1, '#dbeafe', '#3b82f6', 1.5, 0), R(x0 + w2, y0, w1, h1, '#fee2e2', '#3b82f6', 1.5, 0), R(x0, y0 + h1, w2, h3, '#eff6ff', '#3b82f6', 1.5, 0), R(x0 + w2, y0 + h1, w1, h3, '#fef2f2', '#3b82f6', 1.5, 0),
        M(x0 + w2 / 2, y0 + 28, '2x²', 19), M(x0 + w2 + w1 / 2, y0 + 28, '−x', 19), M(x0 + w2 / 2, y0 + h1 + 37, '6x', 19), M(x0 + w2 + w1 / 2, y0 + h1 + 37, '−3', 19),
        M(165, 156, '2x² + 6x − x − 3 = 2x² + 5x − 3', 16))
    write('polynomials', 'Polynomials', [
        ('Polynomial', 'One or more terms joined by + or −.', '3x² − 2x + 5'),
        ('Term', 'A number, a variable, or their product.', '3x² is a term'),
        ('Coefficient', 'The number that multiplies the variable, with its sign.', 'in −2x, the coefficient is −2'),
        ('Degree of a term', 'The exponent on the variable.', '3x² has degree 2'),
        ('Degree of a polynomial', 'The highest degree among its terms.', '4x² − x + 7 has degree 2'),
        ('Like terms', 'Same variable raised to the same power.', '3x² and −7x²'),
        ('Standard form', 'Terms written from highest to lowest degree.', '4x² − x + 7'),
    ], [
        dict(name='Add polynomials', eq='(3x² + 2x) + (x² − 5x)' + sec('= 4x² − 3x'), move='→ remove brackets, collect like terms', eg='Only like terms combine.'),
        dict(name='Subtract polynomials', eq='(3x² + 2x) − (x² − 5x)' + sec('= 2x² + 7x'), move='→ change every sign in the second bracket', eg='−(−5x) becomes +5x.'),
        dict(name='Monomial × polynomial', eq='3x(2x − 4) = 6x² − 12x', move='→ multiply every term inside', eg='3x × 2x = 6x² and 3x × (−4) = −12x'),
        dict(name='Binomial × binomial', eq='(x + 3)(2x − 1) = 2x² + 5x − 3', move='→ four partial products', eg='Use the area model to keep track of all four.'),
        dict(name='Multiply powers', eq='x<sup>m</sup> × x<sup>n</sup> = x<sup>m+n</sup>', move='→ add the exponents', eg='x × x = x², not 2x'),
        dict(name='Standard form', eq='7 − x + 4x² → 4x² − x + 7', move='→ highest degree first', eg='Keep each sign with its term.'),
    ], [ana, std, like, area], 'Algebra',
        dek='A visual reference: the parts of a polynomial, the words you need, and the rules for adding, subtracting and multiplying.',
        big_mark='3x²', big_text='<strong>The big idea:</strong> a polynomial is a sum of terms. Only like terms can combine, and when you multiply, every term in one bracket multiplies every term in the other.',
        rules_title='The polynomial rules', rules_intro='Adding, subtracting and multiplying, one card each.')


# ── Circle geometry ────────────────────────────────────────────────────────
def circle():
    cx, cy, r = 165, 108, 84
    P = lambda d, k=1: on_circle(cx, cy, r * k, d)
    a, b, c, d, e, f, g = P(60), P(180), P(0), P(212), P(328), P(105), P(155)
    lab = lambda deg, s, k=1.13: M(P(deg, k)[0], P(deg, k)[1] + 5, s, 16)
    parts = panel('Parts of a circle', 3, 216, 'A circle with centre O, radius OA, diameter BC, chord DE below the centre, and the arc from F to G in orange.',
        C(cx, cy, r, PALE), arc(cx, cy, r, 105, 155, AMBER, 7), L(*b, *c, NAVY, 2.5), L(cx, cy, *a, GREEN, 3), L(*d, *e, PURPLE, 3), dot(cx, cy, 4.5),
        ''.join(dot(*q, 3.5) for q in (a, b, c, d, e, f, g)), lab(60, 'A'), lab(180, 'B', 1.14), lab(0, 'C', 1.14), lab(212, 'D'), lab(328, 'E'), lab(103, 'F'), lab(157, 'G', 1.14), M(cx - 14, cy - 8, 'O', 16),
        T(cx + 10, cy - 34, 'r', 16, GREEN, 'end', math_=True), T(cx - 46, cy + 18, 'd', 16, NAVY, math_=True),
        pin(1, 150, 138, cx, cy), pin(2, 250, 22, (cx + a[0]) / 2 + 6, (cy + a[1]) / 2 - 10), pin(3, 296, 78, 226, cy), pin(4, 240, 192, 190, d[1]), pin(5, 60, 24, *P(130)))
    a2, b2, p2 = P(215), P(325), P(90)
    ang = panel('Two angles on the same arc AB', 3, 216, 'Points A, B and P on a circle with centre O. Central angle AOB is 110 degrees. Inscribed angle APB, on the same arc, is 55 degrees.',
        C(cx, cy, r, PALE), arc(cx, cy, r, 215, 325, AMBER, 6), L(cx, cy, *a2, PURPLE, 3), L(cx, cy, *b2, PURPLE, 3), L(*p2, *a2, TEAL, 3), L(*p2, *b2, TEAL, 3),
        angle_arc((cx, cy), a2, b2, 20, PURPLE), angle_arc(p2, a2, b2, 26, TEAL), dot(cx, cy, 4.5), ''.join(dot(*q) for q in (a2, b2, p2)),
        T(cx, cy + 37, '110°', 14, PURPLE, w=800, halo=True), T(cx, p2[1] + 44, '55°', 14, TEAL, w=800, halo=True), lab(215, 'A'), lab(325, 'B'), M(cx, 18, 'P', 16), M(cx + 15, cy - 4, 'O', 16),
        T(cx, 212, 'arc AB', 13), pin(6, 44, 140, cx - 14, cy + 12), pin(7, 60, 40, cx - 13, p2[1] + 22))
    cx3, cy3, r3 = 130, 84, 62; t = (cx3, cy3 + r3); p = (270, t[1])
    tan = panel('Tangent and point of tangency', 3, 176, 'Line PT touches the circle at exactly one point, T. The radius OT meets the tangent at a right angle.',
        C(cx3, cy3, r3, PALE), L(40, t[1], 300, t[1], RED, 3.5), L(cx3, cy3, *t, GREEN, 3), square(t, (cx3, cy3), p, 12), dot(cx3, cy3, 4.5), dot(*t, 5, RED), dot(*p, 4), M(cx3, 76, 'O', 16), M(cx3, t[1] + 22, 'T', 16), M(270, t[1] + 22, 'P', 16),
        pin(8, 250, 108, 226, t[1]), pin(9, 72, 166, cx3 - 4, t[1] + 3))
    P4 = lambda d: on_circle(165, 108, 80, d); q = P4(120); l, rr = P4(180), P4(0)
    semi = panel('A diameter gives a right angle', 3, 176, 'Triangle with the diameter BC as one side and point P on the circle. The angle at P is 90 degrees.',
        path(f'M85 108 A80 80 0 0 1 245 108', PALE, BLUE, 2.5), L(*l, *rr, NAVY, 3), L(*l, *q, TEAL, 3), L(*rr, *q, TEAL, 3), square(q, l, rr, 12), dot(165, 108, 4.5), ''.join(dot(*z) for z in (l, rr, q)),
        M(165, 130, 'O', 16), M(72, 113, 'B', 16), M(258, 113, 'C', 16), M(q[0] - 10, q[1] - 6, 'P', 16), T(165, 160, 'central angle 180°, so ∠BPC = 90°', 14))

    def mc(ang_deg):
        return on_circle(110, 60, 46, ang_deg)
    am, bm = mc(150), mc(30); mid = (110, am[1])
    v1 = mini_svg(220, 116, 'Chord AB with midpoint M. OM meets the chord at a right angle.', C(110, 60, 46, PALE, sw=2), L(*am, *bm, INK), L(110, 60, *mid, PURPLE), square(mid, bm, (110, 60), 7), dot(110, 60), M(am[0] - 10, am[1], 'A', 14), M(bm[0] + 10, bm[1], 'B', 14), M(110, mid[1] - 6, 'M', 14), M(122, 72, 'O', 14),
        ''.join(L(x, mid[1] - 5, x, mid[1] + 5, RED, 2) for x in (90, 130)))
    pts = [mc(145), mc(35), mc(215), mc(325)]
    v2 = mini_svg(220, 116, 'Equal chords PQ and RS, each the same distance from O.', C(110, 60, 46, PALE, sw=2), L(*pts[0], *pts[1], INK), L(*pts[2], *pts[3], INK), L(110, 60, 110, pts[0][1], PURPLE, 2.2, '4 3'), L(110, 60, 110, pts[2][1], PURPLE, 2.2, '4 3'), dot(110, 60),
        square((110, pts[0][1]), pts[1], (110, 60), 6), square((110, pts[2][1]), pts[3], (110, 60), 6), M(pts[0][0] - 10, pts[0][1], 'P', 14), M(pts[1][0] + 10, pts[1][1], 'Q', 14), M(pts[2][0] - 10, pts[2][1] + 8, 'R', 14), M(pts[3][0] + 10, pts[3][1] + 8, 'S', 14), M(124, 65, 'O', 14))
    aa, bb, pp = mc(225), mc(315), mc(90)
    v3 = mini_svg(220, 122, 'Central angle 90 degrees and inscribed angle 45 degrees on the same arc AB.', C(110, 60, 46, PALE, sw=2), L(110, 60, *aa, PURPLE), L(110, 60, *bb, PURPLE), L(*pp, *aa, TEAL), L(*pp, *bb, TEAL), dot(110, 60),
        T(110, 88, '90°', 13, PURPLE, w=800), T(110, 50, '45°', 11, TEAL, w=800), M(110, 11, 'P', 13), M(aa[0] - 9, aa[1] + 9, 'A', 13), M(bb[0] + 9, bb[1] + 9, 'B', 13), M(124, 60, 'O', 13))
    tt = (80, 92)
    v4 = mini_svg(220, 116, 'Radius OT meets the tangent TP at a right angle, making right triangle OTP.', C(80, 48, 44, PALE, sw=2), L(20, 92, 200, 92, RED, 2.5), L(80, 48, *tt, GREEN), L(80, 48, 176, 92, GREY, 2, '4 3'), square(tt, (176, 92), (80, 48), 8), dot(80, 48), dot(*tt), dot(176, 92), M(80, 41, 'O', 14), M(80, 109, 'T', 14), M(176, 109, 'P', 14))
    write('circle-geometry', 'Circle Geometry', [
        ('Centre (O)', 'The point the same distance from every point on the circle.', 'O'),
        ('Radius (r)', 'Segment from the centre to any point on the circle.', 'OA'),
        ('Diameter (d)', 'A chord through the centre; the longest chord; d = 2r.', 'BC'),
        ('Chord', 'Segment with both endpoints on the circle.', 'DE (and BC)'),
        ('Arc', 'Part of the circle between two points.', 'arc FG'),
        ('Central angle', 'Angle with its vertex at the centre.', '∠AOB = 110°'),
        ('Inscribed angle', 'Angle with its vertex on the circle; its sides are chords.', '∠APB = 55°'),
        ('Tangent', 'A line that touches the circle at exactly one point.', 'line PT'),
        ('Point of tangency', 'The one point where a tangent touches the circle.', 'T'),
    ], [
        dict(name='Perpendicular from the centre bisects a chord', visual=v1, eq='OM ⊥ AB → AM = MB', move='→ the perpendicular cuts the chord in half', eg='AB = 16 → AM = 8'),
        dict(name='Equal chords are the same distance from the centre', visual=v2, eq='PQ = RS → equal distances from O', move='→ measure at right angles to the chord', eg='A longer chord is closer to the centre.'),
        dict(name='Inscribed angle theorem', visual=v3, eq='inscribed = ½ × central', move='→ when both stand on the same arc', eg='central 90° → inscribed 45°'),
        dict(name='Tangent–radius', visual=v4, eq='tangent ⊥ radius at T', move='→ 90° at the point of tangency', eg='OT² + TP² = OP²'),
    ], [parts, ang, tan, semi], 'Measurement &amp; Geometry',
        dek='A visual reference: the parts of a circle, the words you need, and the four properties that connect chords, angles and tangents.',
        big_mark='O', big_text='<strong>The big idea:</strong> a circle is full of right angles and half-angles. The perpendicular from the centre bisects a chord, a tangent meets a radius at 90°, and an inscribed angle is half the central angle on the same arc.',
        rules_title='The four circle properties', rules_intro='Each property has a small diagram so you can see the relationship, not just read it.')


# ── Measurement ────────────────────────────────────────────────────────────
def measurement():
    def cyl(x, top, bot, rx, ry, fill='#eff6ff'):
        return (path(f'M{x-rx} {top} V{bot} A{rx} {ry} 0 0 0 {x+rx} {bot} V{top}', fill, BLUE, 2.5) + path(f'M{x-rx} {bot} A{rx} {ry} 0 0 1 {x+rx} {bot}', c='#93c5fd', sw=1.8, dash='4 4'))
    cy_ = panel('Cylinder', 2, 186, 'A cylinder with radius r across the top and perpendicular height h down the axis. The outside is its surface area and the inside is its volume.',
        cyl(107, 40, 144, 54, 15), E(107, 40, 54, 15, SKY, BLUE, 2.5), dot(107, 40, 3), L(107, 40, 161, 40, RED, 2.5), M(136, 54, 'r', 16, RED), L(107, 40, 107, 144, GREEN, 2.2, '5 4'), M(118, 84, 'h', 16, GREEN),
        T(107, 180, 'V = πr²h', 15, INK, math_=True, w=700), pin(1, 22, 100, 53, 112), pin(2, 78, 112), pin(3, 190, 20, 150, 40), pin(4, 190, 112, 107, 112))
    cone = panel('Cone', 2, 186, 'A cone with radius r, perpendicular height h from the centre of the base to the top, and slant height l along the side.',
        path('M50 138 L107 20 L164 138 A57 15 0 0 1 50 138', '#eff6ff', BLUE, 2.5), path('M50 138 A57 15 0 0 1 164 138', c='#93c5fd', sw=1.8, dash='4 4'), L(107, 20, 107, 138, GREEN, 2.2, '5 4'), L(107, 138, 164, 138, RED, 2.5), L(107, 20, 164, 138, ORANGE, 3.5), square((107, 138), (164, 138), (107, 20), 9),
        M(96, 92, 'h', 16, GREEN), M(136, 132, 'r', 16, RED), M(150, 80, 'l', 17, ORANGE, italic=True), M(107, 180, 'l² = r² + h²', 15), pin(5, 188, 44, 136, 80))
    f = [(40, 60), (140, 60), (140, 140), (40, 140)]; dx, dy = 36, -28
    box = panel('Prism', 2, 186, 'A rectangular prism with its base, the bottom face, shaded, and height h.',
        poly([f[3], f[2], (f[2][0] + dx, f[2][1] + dy), (f[3][0] + dx, f[3][1] + dy)], '#bfdbfe', '#93c5fd', 1.5), L(f[3][0], f[3][1], f[3][0] + dx, f[3][1] + dy, '#93c5fd', 1.8, '4 4'), L(f[3][0] + dx, f[3][1] + dy, f[2][0] + dx, f[2][1] + dy, '#93c5fd', 1.8, '4 4'), L(f[0][0] + dx, f[0][1] + dy, f[3][0] + dx, f[3][1] + dy, '#93c5fd', 1.8, '4 4'),
        poly(f, 'none', BLUE), poly([f[0], f[1], (f[1][0] + dx, f[1][1] + dy), (f[0][0] + dx, f[0][1] + dy)], 'none', BLUE), poly([f[1], f[2], (f[2][0] + dx, f[2][1] + dy), (f[1][0] + dx, f[1][1] + dy)], 'none', BLUE),
        M(108, 131, 'B', 17, NAVY), M(190, 78, 'h', 16, GREEN), L(183, 34, 183, 110, GREEN, 2), M(107, 180, 'V = B × h', 15), pin(6, 22, 166, 66, 130))
    ap, bl, br_ = (148, 18), (60, 118), (196, 118)
    sx, sy = 44, -32; b2 = (br_[0] + sx, br_[1] + sy); b1 = (bl[0] + sx, bl[1] + sy); cen = ((bl[0] + b2[0]) / 2, (bl[1] + b2[1]) / 2); ap = (cen[0], 16); mid = ((bl[0] + br_[0]) / 2, 118)
    pyr = panel('Square-based pyramid', 3, 160, 'A square-based pyramid with base side s, perpendicular height h to the centre of the base, and slant height l to the middle of a base side. Half the base side, h and l make a right triangle.',
        poly([bl, br_, ap], '#eff6ff'), poly([br_, b2, ap], SKY), L(*bl, *b1, '#93c5fd', 1.8, '4 4'), L(*b1, *b2, '#93c5fd', 1.8, '4 4'), L(*b1, *ap, '#93c5fd', 1.8, '4 4'),
        L(*ap, *cen, GREEN, 2.2, '5 4'), L(*cen, *mid, RED, 2.5), L(*ap, *mid, ORANGE, 3), M(cen[0] + 11, 72, 'h', 16, GREEN), M(mid[0] - 2, 92, 'l', 17, ORANGE, italic=True, halo=True), M(cen[0] + 4, 114, 's/2', 14, RED, 'start', halo=True), M(128, 135, 's', 16),
        M(165, 156, 'l² = h² + (s/2)²', 15))
    comp = panel('Composite object', 3, 160, 'A cylinder with a hemisphere on top. The joined circle is inside, so it is not part of the surface area.',
        path('M80 70 A50 50 0 0 1 180 70', SKY, BLUE, 2.5), path('M80 70 V128 A50 13 0 0 0 180 128 V70', '#eff6ff', BLUE, 2.5), E(130, 70, 50, 13, '#fee2e2', RED, 1.8), path('M80 128 A50 13 0 0 1 180 128', c='#93c5fd', sw=1.8, dash='4 4'),
        T(196, 46, 'hemisphere', 14, anchor='start'), T(196, 108, 'cylinder', 14, anchor='start'), T(196, 72, 'joined circle:', 13, RED, 'start'), T(196, 87, 'do not count it in SA', 13, RED, 'start'), pin(7, 40, 40, 88, 48))
    write('measurement', 'Surface Area and Volume', [
        ('Surface area', 'The total area of the outside, in square units (cm²).', 'material needed to cover it'),
        ('Volume', 'The space inside, in cubic units (cm³).', 'how much it holds'),
        ('Radius (r)', 'Distance from the centre of a circle to its edge.', 'half the diameter'),
        ('Perpendicular height (h)', 'Height at 90° to the base; used for volume.', 'not the slant height'),
        ('Slant height (l)', 'Height measured along the sloping side; used for surface area.', 'cone or pyramid'),
        ('Base area (B)', 'Area of the base of a prism or cylinder.', 'prism, cylinder: V = B × h'),
        ('Composite object', 'A solid made by joining two or more solids.', 'cylinder + hemisphere'),
    ], [
        dict(name='Rectangular prism', eq='SA = 2(lw + lh + wh)' + sec('V = lwh'), move='→ six faces', eg='l = 4 cm, w = 3 cm, h = 2 cm → V = 24 cm³'),
        dict(name='Cylinder', eq='SA = 2πr² + 2πrh' + sec('V = πr²h'), move='→ two circles + one rolled-up rectangle', eg='r = 5 cm, h = 8 cm → V = 200π cm³'),
        dict(name='Square-based pyramid', eq='SA = s² + 2sl' + sec('V = ⅓s²h'), move='→ square base + four triangles', eg='s = 6 cm, h = 4 cm, l = 5 cm → SA = 96 cm², V = 48 cm³'),
        dict(name='Cone', eq='SA = πr² + πrl' + sec('V = ⅓πr²h'), move='→ circle base + curved side', eg='r = 3 cm, h = 4 cm, l = 5 cm → SA = 24π cm², V = 12π cm³'),
        dict(name='Sphere', eq='SA = 4πr²' + sec('V = (4/3)πr³'), move='→ one curved surface', eg='r = 3 cm → SA = 36π cm², V = 36π cm³'),
        dict(name='Slant height', eq='cone: l² = r² + h²' + sec('square pyramid: l² = (s/2)² + h²'), move='→ Pythagoras on the right triangle inside', eg='r = 3 cm, h = 4 cm → l = 5 cm'),
    ], [cy_, cone, box, pyr, comp], 'Measurement &amp; Geometry',
        dek='A visual reference: the outside and the inside of a solid, the heights the formulas need, and the formulas for five solids.',
        big_mark='V', big_text='<strong>The big idea:</strong> surface area is the outside (cm²); volume is the inside (cm³). Use the perpendicular height for volume. Use the slant height for the surface area of a cone or pyramid.',
        rules_title='Five solids and the slant height', rules_intro='Surface area and volume for each solid, then how to find a slant height.', count='6 cards',
        band=band_html('Height or slant height?', 'They are not interchangeable. The formula tells you which one it needs.',
            '<div class="band-eq"><strong>Volume</strong> uses the perpendicular height h. <strong>Surface area</strong> of a cone or pyramid uses l.<br>cone: l = √(r² + h²) &nbsp;·&nbsp; square pyramid: l = √((s/2)² + h²)</div>'))


# ── Similarity ─────────────────────────────────────────────────────────────
def similarity():
    def tri(x, y, u, ab=6, bc=8, ac=7):
        """B at (x, y), C to the right; A above, from the three side lengths."""
        ax = (ab * ab + bc * bc - ac * ac) / (2 * bc); ah = math.sqrt(ab * ab - ax * ax)
        return (x + ax * u, y - ah * u), (x, y), (x + bc * u, y)
    u = 13.5
    a, b, c = tri(30, 176, u); d, e, f = tri(200, 176, 2 * u)
    mid = lambda p, q: ((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)
    main = panel('Similar triangles: every side × 2', 4, 206, 'Triangle ABC with sides AB 6, BC 8, AC 7 and triangle DEF with sides DE 12, EF 16, DF 14. Angles B and E are marked equal.',
        poly([a, b, c], PALE), poly([d, e, f], SKY), angle_arc(b, a, c, 20), angle_arc(e, d, f, 20),
        M(a[0], a[1] - 7, 'A', 16), M(b[0] - 10, b[1] + 14, 'B', 16), M(c[0] + 8, c[1] + 14, 'C', 16), M(d[0], d[1] - 6, 'D', 16), M(e[0] - 10, e[1] + 14, 'E', 16), M(f[0] + 8, f[1] + 14, 'F', 16),
        M(mid(a, b)[0] - 13, mid(a, b)[1], '6', 17), M(mid(b, c)[0], 196, '8', 17), M(mid(a, c)[0] + 13, mid(a, c)[1], '7', 17), M(mid(d, e)[0] - 16, mid(d, e)[1], '12', 17), M(mid(e, f)[0], 196, '16', 17), M(mid(d, f)[0] + 15, mid(d, f)[1], '14', 17),
        A(132, 60, 186, 60, BLUE, 3), M(159, 50, '× 2', 17, BLUE), T(88, 20, '△ABC ~ △DEF', 15, INK, math_=True, w=700),
        pin(1, 30, 40), pin(3, 159, 84, 159, 62), pin(4, 340, 36, mid(d, f)[0] - 22, mid(d, f)[1] - 19), pin(5, 168, 146, e[0] + 19, e[1] - 8))
    t1 = tri(14, 108, 10); t2 = tri(118, 108, 10)
    cong = panel('Congruent: scale factor 1', 2, 206, 'Two identical triangles, each with sides 6, 8 and 7.', poly(t1, PALE), poly(t2, PALE), M(107, 84, '≅', 22, BLUE),
        ''.join(M(mid(p[0], p[1])[0] - 10, mid(p[0], p[1])[1], '6', 15) + M(mid(p[1], p[2])[0], 126, '8', 15) + M(mid(p[0], p[2])[0] + 10, mid(p[0], p[2])[1], '7', 15) for p in (t1, t2)), T(107, 162, 'same shape and', 14), T(107, 181, 'same size', 14), pin(2, 107, 24, 107, 62))
    prop = panel('Proportion', 2, 160, 'AB over DE equals BC over EF, so 6 over 12 equals 8 over 16.', M(107, 56, 'AB/DE = BC/EF', 20), A(107, 70, 107, 92, BLUE, 2.5), M(107, 118, '6/12 = 8/16', 20, BLUE), T(107, 148, 'both equal 1/2', 14), pin(6, 20, 24, 46, 42))
    k = 13; g = 140
    sun = panel('Indirect measurement', 4, 160, 'A person 1.5 m tall with a shadow of 0.9 m and a pole of height h with a shadow of 6 m. The sun makes the same angle for both, so the triangles are similar.',
        L(20, g, 426, g, GREY, 2), L(76, g, 76, g - 1.5 * k, INK, 4), L(76, g, 76 + .9 * k, g, AMBER, 4), L(76, g - 1.5 * k, 76 + .9 * k, g, ORANGE, 1.8, '4 3'),
        L(250, g, 250, g - 10 * k, INK, 5), L(250, g, 250 + 6 * k, g, AMBER, 5), L(250, g - 10 * k, 250 + 6 * k, g, ORANGE, 1.8, '5 4'),
        T(66, g - 8, '1.5 m', 14, anchor='end'), T(82, g + 17, '0.9 m', 14), M(238, 78, 'h', 18, anchor='end'), T(289, g + 17, '6 m', 14), T(312, 62, 'same sun angle', 14, ORANGE, 'start'), T(106, 88, 'person', 13), T(106, 104, 'and shadow', 13), T(312, 84, 'pole and shadow', 13, anchor='start'))
    write('similarity', 'Similarity and Scale', [
        ('Similar (~)', 'Same shape: corresponding angles equal, corresponding sides proportional.', '△ABC ~ △DEF'),
        ('Congruent (≅)', 'Same shape and same size; scale factor 1.', 'both triangles have sides 6, 8, 7'),
        ('Scale factor (k)', 'Image length divided by original length.', 'k = DE/AB = 12/6 = 2'),
        ('Corresponding sides', 'Sides in matching positions.', 'AC corresponds to DF'),
        ('Corresponding angles', 'Angles in matching positions.', '∠B corresponds to ∠E'),
        ('Proportion', 'An equation stating that two ratios are equal.', 'AB/DE = BC/EF'),
    ], [
        dict(name='Similar polygons', eq='angles equal + sides proportional', move='→ a polygon needs both', eg='A square and a long rectangle have equal angles but are not similar.'),
        dict(name='Triangle shortcuts', eq='AA &nbsp;·&nbsp; SSS &nbsp;·&nbsp; SAS', move='→ any one proves triangles similar', eg='AA: two pairs of equal angles. SSS, SAS: the sides are proportional.'),
        dict(name='Scale factor', eq='k = image length / original length', move='→ multiply every side by k', eg='image 12, original 6 → k = 2'),
        dict(name='Proportions', eq='AB/DE = BC/EF', move='→ match parts, then cross-multiply', eg='6/12 = 8/x → 6x = 96 → x = 16'),
        dict(name='Indirect measurement', eq='h/6 = 1.5/0.9', move='→ same sun angle, similar triangles', eg='h = 6 × 1.5 ÷ 0.9 = 10 m'),
        dict(name='Map scale 1 : 50 000', eq='real = map × 50 000', move='→ multiply, then convert units', eg='3.6 cm × 50 000 = 180 000 cm = 1.8 km'),
    ], [main, cong, prop, sun], 'Measurement &amp; Geometry',
        dek='A visual reference: two similar triangles, the words that compare their parts, and the rules for scaling and measuring indirectly.',
        big_mark='~', big_text='<strong>The big idea:</strong> similar figures have the same shape, and one scale factor connects every pair of sides. Match the corresponding parts, write a proportion, then solve.',
        rules_title='The similarity rules', rules_intro='The two conditions, the three triangle shortcuts, and the scale relationships.')


# ── Statistics ─────────────────────────────────────────────────────────────
def statistics():
    X = lambda v: 54 + 46 * v
    Y = lambda v: 262 - 2.25 * (v - 30)
    F = lambda v: 7.6 * v + 44.4
    data = [(1, 52), (1.5, 53), (2, 63), (2.5, 61), (3, 70), (3.5, 68), (4, 74), (4.5, 80), (5, 80), (5.5, 88), (6, 89)]
    sc = panel('Hours studied and test score', 4, 306, 'Scatter plot of test score against hours studied, 1 to 6 hours. The points rise along the line y equals 7.6x plus 44.4. One outlier is at (5, 56). The data range is shaded, and beyond 6 hours is extrapolation.',
        R(X(1), Y(130), X(6) - X(1), Y(30) - Y(130), '#eff6ff', '#eff6ff', 0, 0), R(X(6), Y(130), X(8) - X(6), Y(30) - Y(130), '#fef3c7', '#fef3c7', 0, 0),
        ''.join(L(X(0), Y(v), X(8), Y(v), '#dbe3ee', 1) + T(X(0) - 8, Y(v) + 5, v, 13, anchor='end') for v in (40, 60, 80, 100, 120)), ''.join(T(X(v), Y(30) + 18, v, 13) for v in range(0, 9)),
        A(X(0), Y(30), X(8.3), Y(30), INK, 2), A(X(0), Y(30), X(0), Y(132), INK, 2), T(X(4), 300, 'hours studied (x)', 13, INK, w=700), T(X(0) + 8, 24, 'score % (y)', 13, INK, 'start', 700, halo=True),
        L(X(1), Y(F(1)), X(6), Y(F(6)), BLUE, 3), L(X(6), Y(F(6)), X(8), Y(F(8)), BLUE, 3, '7 5'), ''.join(dot(X(a), Y(b), 4.5, NAVY) for a, b in data), dot(X(5), Y(56), 6, RED),
        T(X(3.6), Y(124), 'data range: 1 to 6 h', 13, BLUE, w=700), T(X(7), Y(124), 'beyond', 13, '#92400e', w=700),
        M(X(2.6), Y(108), 'y = 7.6x + 44.4', 16, BLUE),
        pin(1, X(.5), Y(66), X(1), Y(52)), pin(2, X(2.2), Y(88), X(3), Y(70)), pin(3, X(2.6), Y(42), X(3.5), Y(66)), pin(4, X(4.4), Y(103), X(5.2), Y(F(5.2))), pin(5, X(3.9), Y(52), X(4.5), Y(F(4.5))), pin(6, X(7.5), Y(78), X(7.3), Y(F(7.3))), pin(7, X(5.5), Y(47), X(5), Y(56)))
    use = panel('Using the line', 2, 306, 'Interpolation: at 4.5 hours the line predicts about 79 percent, inside the data. Extrapolation: at 10 hours it predicts about 120 percent, which is impossible.',
        R(8, 8, 198, 130, '#eff6ff', SKY), T(107, 32, 'Interpolation', 15, NAVY, w=800), T(107, 52, 'inside 1 to 6 hours', 13), M(107, 84, 'x = 4.5', 18), M(107, 108, 'y = 7.6(4.5) + 44.4', 15), M(107, 130, '≈ 78.6%', 17, GREEN),
        R(8, 152, 198, 146, '#fffbeb', '#fde68a'), T(107, 176, 'Extrapolation', 15, '#92400e', w=800), T(107, 196, 'beyond the data', 13), M(107, 226, 'x = 10', 18), M(107, 250, 'y = 7.6(10) + 44.4', 15), M(107, 272, '= 120.4%', 17, RED), T(107, 291, 'impossible score', 13, RED))

    def cor(pts, c, aria):
        return mini_svg(60, 48, aria, L(6, 3, 6, 42, GREY, 1.5), L(6, 42, 57, 42, GREY, 1.5), ''.join(dot(a, b, 2.6, c) for a, b in pts))
    xs = [11, 16, 21, 26, 31, 36, 41, 46, 52]
    sp = [38, 35, 32, 28, 25, 21, 18, 14, 10]; wk = [30, 39, 24, 36, 18, 31, 12, 24, 9]; no = [14, 34, 24, 9, 37, 18, 30, 11, 26]
    flip = lambda ys: [48 - y for y in ys]
    kinds = [('Strong positive', sp), ('Weak positive', wk), ('No correlation', no), ('Weak negative', flip(wk)), ('Strong negative', flip(sp))]
    vis = '<div class="mini" style="display:grid;grid-template-columns:repeat(5,1fr);gap:6px">' + ''.join(
        f'<div style="text-align:center">{cor(list(zip(xs, ys)), NAVY, name)}<div style="font-size:8.5pt;font-weight:700;color:#334155;line-height:1.2">{name}</div></div>' for name, ys in kinds) + '</div>'
    write('statistics', 'Statistics and Scatter Plots', [
        ('Bivariate data', 'Data with two variables measured on each subject.', '(1 hour, 52%)'),
        ('Scatter plot', 'Graph of bivariate data; each point is one subject.', '11 students, plus the outlier'),
        ('Correlation', 'How two variables tend to change together.', 'strong positive here'),
        ('Line of best fit', 'A straight line that follows the trend.', 'y = 7.6x + 44.4'),
        ('Interpolation', 'Predicting inside the data range; more reliable.', 'x = 4.5 hours'),
        ('Extrapolation', 'Predicting beyond the data range; less reliable.', 'x = 10 hours'),
        ('Outlier', 'A point far from the general pattern.', '(5 hours, 56%)'),
    ], [
        dict(name='Five correlation types', visual=vis, eq='direction (+ or −) and strength', move='→ strong = points close to a line', eg='Look at the trend, not at one point.', wide=True),
        dict(name='Line of best fit', eq='through the middle of the data', move='→ about as many points above as below', eg='It need not pass through the origin or any data point.'),
        dict(name='Find the equation', eq='m = (y₂ − y₁) / (x₂ − x₁)', move='→ two points on the line, then solve for b', eg='(1, 52) and (6, 90): m = 38/5 = 7.6, b = 44.4'),
        dict(name='Interpolation or extrapolation', eq='inside &nbsp;·&nbsp; beyond the data range', move='→ inside is more reliable', eg='A prediction past the data can be impossible: 120%.'),
        dict(name='Correlation ≠ causation', eq='a third variable can drive both', move='→ do not claim cause from a scatter plot', eg='Ice cream sales and drownings both rise in hot weather.'),
        dict(name='Outliers', eq='a point far from the pattern', move='→ check it before trusting the line', eg='One unusual pair can pull the line toward it.', wide=True),
    ], [sc, use], 'Statistics &amp; Probability',
        dek='A visual reference: a scatter plot, the words that describe its pattern, and the rules for drawing and using a line of best fit.',
        big_mark='↗', big_text='<strong>The big idea:</strong> a scatter plot shows a relationship; the line of best fit summarizes it. Predictions inside the data are more reliable than predictions beyond it.',
        rules_title='Reading a scatter plot', rules_intro='Correlation, the line of best fit, and the limits of a prediction.')


# ── Probability ────────────────────────────────────────────────────────────
def probability():
    cells = ''
    for i, (s, hit) in enumerate([('HH', 1), ('HT', 1), ('TH', 1), ('TT', 0)]):
        x, y = 48 + (i % 2) * 62, 14 + (i // 2) * 52
        cells += R(x, y, 62, 52, SKY if hit else '#fff', '#3b82f6', 1.5, 0) + M(x + 31, y + 33, s, 20)
    ss = panel('Sample space: two coins', 2, 168, 'The four outcomes HH, HT, TH and TT. The three with at least one head are shaded. TT is the complement.',
        cells, T(107, 138, 'at least one head: 3/4', 14, NAVY, w=700), T(107, 158, 'no heads (TT): 1/4', 14), pin(1, 22, 26, 48, 26), pin(2, 22, 92, 58, 92), pin(5, 194, 92, 164, 92))
    te = panel('Theory or trials?', 2, 168, 'Theoretical probability of an even number on a die is 3 over 6. Experimental probability from 14 heads in 20 flips is 14 over 20.',
        R(8, 8, 198, 72, PALE, SKY), T(118, 30, 'theoretical', 14, NAVY, w=800), M(107, 52, 'favourable / total', 16), T(107, 72, 'even on a die: 3/6 = 1/2', 13),
        R(8, 90, 198, 72, '#fffbeb', '#fde68a'), T(118, 112, 'experimental', 14, '#92400e', w=800), M(107, 134, 'successes / trials', 16), T(107, 154, '14 heads in 20: 14/20 = 0.7', 13), pin(3, 24, 25), pin(4, 24, 107))
    x = lambda v: 24 + 166 * v
    ps = panel('Probability scale', 2, 168, 'A scale from 0, impossible, through one half, even chance, to 1, certain.',
        L(x(0), 70, x(1), 70, INK, 3), ''.join(L(x(v), 62, x(v), 78, INK, 2) for v in (0, .5, 1)), M(x(0), 102, '0', 18), M(x(.5), 102, '1/2', 18), M(x(1), 102, '1', 18),
        T(14, 48, 'impossible', 13, anchor='start'), T(x(1) + 10, 48, 'certain', 13, anchor='end'), T(x(.5), 128, 'even chance', 13), T(107, 156, 'P is always from 0 to 1', 14))

    def bag(x, y, ghost=False):
        out = path(f'M{x-40} {y} H{x+40} L{x+33} {y+66} H{x-33} Z', '#f8fafc', GREY, 2)
        spots = [(-24, 14), (-8, 14), (8, 14), (24, 14), (-18, 33), (0, 33), (18, 33), (0, 52)]
        for i, (a, b) in enumerate(spots):
            if ghost and i == 2:
                out += f'<circle cx="{x+a}" cy="{y+b}" r="7" fill="none" stroke="{MUTE}" stroke-width="1.5" stroke-dasharray="3 2"/>'
            else:
                out += dot(x + a, y + b, 7, '#dc2626' if i < 3 else BLUE)
        return out
    ind = panel('Replace → independent', 3, 168, 'A bag with 3 red and 5 blue. After drawing red and putting it back, the bag still has 3 red and 5 blue. P of red then blue is 3 eighths times 5 eighths.',
        bag(64, 22), A(116, 56, 212, 56, GREY, 2.5), T(164, 44, 'draw red,', 13), T(164, 76, 'put it back', 13), bag(264, 22), T(64, 108, '3 red, 5 blue', 13), T(264, 108, '3 red, 5 blue', 13),
        M(165, 148, 'P(red, then blue) = 3/8 × 5/8 = 15/64', 16), pin(6, 164, 18))
    dep = panel('Do not replace → dependent', 3, 168, 'A bag with 3 red and 5 blue. After drawing red and keeping it, the bag has 2 red and 5 blue. P of red then red is 3 eighths times 2 sevenths.',
        bag(64, 22), A(116, 56, 212, 56, GREY, 2.5), T(164, 44, 'draw red,', 13), T(164, 76, 'keep it', 13), bag(264, 22, True), T(64, 108, '3 red, 5 blue', 13), T(264, 108, '2 red, 5 blue', 13),
        M(165, 148, 'P(red, then red) = 3/8 × 2/7 = 3/28', 16), pin(7, 164, 18))
    write('probability', 'Probability', [
        ('Sample space', 'All the possible outcomes.', '{HH, HT, TH, TT}'),
        ('Event', 'One or more outcomes of interest.', 'at least one head'),
        ('Theoretical probability', 'Calculated from equally likely outcomes.', 'P(even on a die) = 1/2'),
        ('Experimental probability', 'Calculated from actual trials.', '14 heads in 20 flips = 0.7'),
        ('Complementary event', 'All the outcomes that are not in event A.', 'P(not A) = 1 − P(A)'),
        ('Independent events', 'One outcome does not affect the other.', 'draws with replacement, two coins'),
        ('Dependent events', 'The first outcome changes the probability of the second.', 'draws without replacement'),
    ], [
        dict(name='Theoretical probability', eq='P(A) = favourable / total', move='→ count equally likely outcomes', eg='P(even on a die) = 3/6 = 1/2'),
        dict(name='Experimental probability', eq='P(A) = successes / trials', move='→ use the data you collected', eg='14 heads in 20 flips = 14/20 = 0.7'),
        dict(name='Complement', eq='P(not A) = 1 − P(A)', move='→ subtract from 1', eg='P(not a 6) = 1 − 1/6 = 5/6'),
        dict(name='Counting outcomes', eq='n₁ × n₂', move='→ multiply the choices at each step', eg='one coin and one die: 2 × 6 = 12 outcomes'),
        dict(name='Independent events', eq='P(A and B) = P(A) × P(B)', move='→ the second fraction does not change', eg='red, then blue, with replacement: 3/8 × 5/8 = 15/64'),
        dict(name='Dependent events', eq='P(A then B) = P(A) × P(B | A)', move='→ update the second fraction', eg='P(B | A) means “B, given that A happened”: 3/8 × 2/7 = 3/28'),
    ], [ss, te, ps, ind, dep], 'Statistics &amp; Probability',
        dek='A visual reference: sample spaces, the words for events, and the rules for independent and dependent probabilities.',
        big_mark='P(A)', big_text='<strong>The big idea:</strong> when outcomes are equally likely, probability is favourable outcomes over total outcomes. With replacement the draws are independent; without replacement the sample space changes.',
        rules_title='The probability rules', rules_intro='One card for each formula and the situation it describes.')


for build in (rational, roots, relations, equations, polynomials, circle, measurement, similarity, statistics, probability):
    build()
