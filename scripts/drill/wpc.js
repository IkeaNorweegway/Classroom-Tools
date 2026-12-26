/* ===== PART C KIT (Math 9 word problems: test-style situations in linked parts) =====
   One situation, then 3 or 4 linked parts, like Part C of a Math 9 unit test: each part uses a different rule, and
   the last part (most scenarios) asks the student to judge a claim ("Is Owen right?") by picking the best of
   three answers: the complete one, the claim's own misconception, and one more (no reason, or another misconception).
   Each part is one item in the round; a round of 10 is whole scenarios (3 + 3 + 4 in some order).
   The scenarios are written for this page: they match the level of the unit tests but never copy a test item
   (the tests are not public). Every number is made up.
   A typed part: { code, ask, form (answer boxes), val {box: number}, show {box: text}, errs [[{box: value}, cue, step]],
     fcue {box: cue when only that box is wrong}, steps [[label, working]], pic (a wp.js picture), disp (the answer, for '?') }
   A choice part: { code, ask, a (the best answer), errs [[text, cue, step]], steps, pic, disp } */
const WPC = (() => {
  const { rnd, pick, shuffle } = Q;
  const { R, F, pw, N } = MODEL;
  const B = s => '<b>' + s + '</b>';
  const NAMES = ['Ava', 'Liam', 'Noah', 'Maya', 'Ethan', 'Zoe', 'Owen', 'Priya', 'Jayden', 'Hana', 'Lucas', 'Amara', 'Kai', 'Sofia', 'Mateo', 'Leah'];
  const two = () => { const a = pick(NAMES); let b; do b = pick(NAMES); while (b === a); return [a, b]; };
  const D = x => '$' + F(x);
  const base = b => ({ h: '<span class="pcb">' + b + '</span>' });
  const unit = s => ({ h: '<span class="u">' + s + '</span>' });
  const powForm = b => [base(b), { k: 'e', sup: true, label: 'exponent' }, '=', { k: 'v', label: 'value', wide: true }];
  const sciForm = u => [{ k: 'c', label: 'number', narrow: true }, '× 10', { k: 'e', sup: true, label: 'exponent' }].concat(u ? [unit(u)] : []);
  const linForm = (y, x) => [y + ' =', { k: 'm', label: 'rate', narrow: true }, x + ' +', { k: 'b', label: 'start value', narrow: true }];
  const POWCUE = { e: 'Check the exponent', v: 'Exponent right: evaluate again' };
  const LINCUE = { m: 'Check the rate (slope)', b: 'Check the start value' };

  /* ============ PE · Powers and exponents: reusable parts ============ */
  // k more steps of × b from bᵐ (product of powers)
  const peMore = (b, m, k, ask, every) => {
    const e = m + k, v = Math.pow(b, e);
    return { code: 'PE3', ask, form: powForm(b), val: { e, v }, fcue: POWCUE, disp: pw(b, e) + ' = ' + N(v), cue: 'Multiply powers: add the exponents',
      errs: [[{ e: m * k }, 'Multiplying powers: add exponents', 0], [{ e: m }, 'Count the ' + k + ' more steps', 0], [{ v: Math.pow(b, m) * k }, 'Each step is × ' + b, 0], [{ e: k }, 'Start from ' + pw(b, m), 0]],
      steps: [[k + ' more · ' + b, pw(b, m) + ' · ' + pw(b, k) + ' = ' + pw(b, e)], ['evaluate', pw(b, e) + ' = ' + N(v)]],
      pic: { k: 'chain', start: pw(b, m), op: '· ' + b, n: k, end: '?', every } };
  };
  // bⁿ compared with bᵐ: how many times as many (quotient of powers)
  const peTimes = (b, m, n, ask) => {
    const e = n - m, v = Math.pow(b, e);
    return { code: 'PE4', ask, form: powForm(b), val: { e, v }, fcue: POWCUE, disp: pw(b, e) + ' = ' + N(v), cue: 'Divide powers: subtract the exponents',
      errs: [[{ e: n / m }, 'Subtract exponents, don’t divide', 0], [{ e: n + m }, 'Dividing: subtract exponents', 0], [{ v: Math.pow(b, n) - Math.pow(b, m) }, 'Times as many: divide', 0]],
      steps: [['divide', pw(b, n) + ' ÷ ' + pw(b, m) + ' = ' + pw(b, e)], ['evaluate', pw(b, e) + ' = ' + N(v)]],
      pic: { k: 'chain', start: pw(b, m), op: '· ' + b, n: e, end: pw(b, n), cnt: '?', cntd: e + ' · (·' + b + ') = ' + pw(b, e) } };
  };
  // b⁰ = 1, not 0 (a claim): who says it means none were there
  const peZero = (b, m, who, ask, one, none) => ({
    code: 'PE2', ask, disp: pw(b, 0) + ' = 1',
    a: 'No. ' + pw(b, 0) + ' = 1: dividing ' + N(Math.pow(b, m)) + ' by ' + b + ', ' + m + ' times, ends at ' + one + '.',
    errs: [['Yes. A zero exponent makes the power 0, so ' + none + '.', 'A zero exponent gives 1', 1],
      ['No. ' + pw(b, 0) + ' = ' + b + ', because the base stays the same.', b + '⁰ = 1, not ' + b, 1],
      ['No, ' + who + ' is wrong.', 'Right, but give the reason', 0]],
    steps: [['count back', N(Math.pow(b, m)) + ' → … → ' + b + ' → 1   (÷ ' + b + ' each time)'], ['zero exponent', pw(b, 0) + ' = 1, not 0']],
    pic: { k: 'chain', start: pw(b, m), op: '÷ ' + b, n: m, end: '?' }
  });
  // b⁻ʲ typed: 1 over bʲ
  const peNeg = (b, j, ask, u) => {
    const d = Math.pow(b, j);
    return { code: 'PE7', ask, form: [{ k: 'v', label: 'value', wide: true }].concat(u ? [unit(u)] : []), val: { v: 1 / d }, show: { v: '1/' + d }, tol: { v: .002 },
      disp: '1/' + d + (u ? ' ' + u : ''), cue: 'Negative exponent: 1 over the power',
      errs: [[{ v: -d }, 'Negative exponent: a reciprocal', 0], [{ v: -b * j }, pw(b, -j) + ' isn’t ' + b + ' × (−' + j + ')', 0], [{ v: d }, 'Now flip it: 1 over', 0], [{ v: -1 / d }, 'A reciprocal stays positive', 0]],
      steps: [['reciprocal', pw(b, -j) + ' = 1/' + pw(b, j)], ['evaluate', '1/' + pw(b, j) + ' = 1/' + d]],
      pic: { k: 'chain', start: pw(b, 0) + ' = 1', op: '÷ ' + b, n: j, end: '?' } };
  };
  // b⁻ʲ of a count: a fraction, so the pattern stops making sense (a claim)
  const peSense = (b, j, ask, thing) => {
    const d = Math.pow(b, j);
    return { code: 'PE7', ask, disp: '1/' + d,
      a: '1/' + d + ' of a ' + thing + '. No: you can’t have part of a ' + thing + ', so the pattern stops here.',
      errs: [['−' + d + ' ' + thing + 's. No: a count can’t be negative.', pw(b, -j) + ' = 1/' + pw(b, j) + ', not negative', 0],
        ['1/' + d + ' of a ' + thing + '. Yes: it fits the pattern, so it makes sense.', 'Can you count part of one?', 1],
        ['0 ' + thing + 's. Yes: before ' + pw(b, 0) + ' there were none.', pw(b, -j) + ' is 1/' + pw(b, j) + ', not 0', 0]],
      steps: [['reciprocal', pw(b, -j) + ' = 1/' + pw(b, j) + ' = 1/' + d], ['makes sense?', 'part of a ' + thing + ': no']],
      pic: { k: 'chain', start: pw(b, 0) + ' = 1', op: '÷ ' + b, n: j, end: '?' } };
  };

  /* ============ PE · scenarios ============ */
  function peBeetle() {
    const m = rnd(5, 7), k = rnd(2, 4), n = m + rnd(3, 5), j = rnd(1, 3), who = pick(NAMES);
    return {
      stem: 'Pine beetles in a forest near Hinton double every month. In June there are ' + B(pw(2, m)) + ' beetles.',
      parts: [
        peMore(2, m, k, 'How many beetles will there be ' + k + ' months later? Write it as a power of 2, then evaluate.', '1 month'),
        peTimes(2, m, n, 'A second stand has ' + B(pw(2, n)) + ' beetles in June. How many times as many beetles is that? Write it as a power of 2.'),
        peZero(2, m, who, m + ' months before June, there were ' + B(pw(2, 0)) + ' beetles. ' + who + ' says that means none. Is ' + who + ' right?', '1 beetle', 'there were none'),
        peSense(2, j, (j === 1 ? 'A month' : j + ' months') + ' before that, the pattern gives ' + B(pw(2, -j)) + ' beetles. Does that make sense?', 'beetle')
      ]
    };
  }
  function peYeast() {
    const m = rnd(4, 6), h = rnd(1, 2), k = 3 * h, e = m + k, v = Math.pow(2, e), n = m + rnd(3, 6);
    const more = { code: 'PE3', ask: 'How many cells will it have at ' + (1 + h) + ':00 p.m.? Write it as a power of 2, then evaluate.', form: powForm(2), val: { e, v }, fcue: POWCUE,
      disp: pw(2, e) + ' = ' + N(v), cue: 'Count the 20-minute steps first',
      errs: [[{ e: m + h }, 'Count the 20-minute steps', 0], [{ e: m * k }, 'Multiplying powers: add exponents', 1], [{ v: Math.pow(2, m) * k }, 'Doubling is × 2 each step', 1]],
      steps: [['20-min steps', h * 60 + ' ÷ 20 = ' + k], ['multiply', pw(2, m) + ' · ' + pw(2, k) + ' = ' + pw(2, e)], ['evaluate', pw(2, e) + ' = ' + N(v)]],
      pic: { k: 'chain', start: pw(2, m), op: '· 2', n: k, end: '?', every: '20 min', cnt: '?', cntd: h * 60 + ' ÷ 20 = ' + k + ' steps' } };
    const back = { code: 'PE2', ask: 'How many minutes before 1:00 p.m. did the first sample have ' + B(pw(2, 0) + ' = 1') + ' cell?', form: [{ k: 'v', label: 'minutes', wide: true }, unit('min')],
      val: { v: 20 * m }, disp: 20 * m + ' min', cue: 'Count the doublings back to 2⁰',
      errs: [[{ v: m }, 'Each doubling takes 20 minutes', 1], [{ v: 20 }, 'Count back all ' + m + ' doublings', 0], [{ v: 20 * (m - 1) }, m + ' steps back to ' + pw(2, 0), 0]],
      steps: [['doublings back', pw(2, m) + ' → ' + pw(2, 0) + ': ' + m + ' steps of ÷ 2'], ['time', m + ' · 20 = ' + 20 * m + ' min']],
      pic: { k: 'chain', start: pw(2, m), op: '÷ 2', n: m, end: pw(2, 0) + ' = 1', every: '20 min', cnt: '?', cntd: m + ' · 20 min' } };
    return {
      stem: 'Yeast cells in bread dough double every ' + B('20 minutes') + '. At 1:00 p.m. a sample has ' + B(pw(2, m)) + ' cells.',
      parts: [more, peTimes(2, m, n, 'At 1:00 p.m. a second sample has ' + B(pw(2, n)) + ' cells. How many times as many cells is that? Write it as a power of 2.'), back]
    };
  }
  function peRumour() {
    const m = rnd(2, 3), k = rnd(2, 3), j = rnd(1, 2), who = pick(NAMES);
    const at = mins => { const T = 19 * 60 + mins, h = Math.floor(T / 60) % 12 || 12; return h + ':' + String(T % 60).padStart(2, '0') + ' p.m.'; };
    const zero = Object.assign(peZero(4, m, who, 'At ' + at(-10 * m) + ', the pattern gives ' + B(pw(4, 0)) + ' players. ' + who + ' says ' + pw(4, 0) + ' = 4, because the base stays the same. Is ' + who + ' right?', '1 player', 'nobody had heard it'), {});
    // this claim is the 'base stays' misconception: put the matching wrong answer first, and the '= 0' one second
    zero.errs = [['Yes. A zero exponent leaves the base as it is.', 'A zero exponent gives 1', 1],
      ['No. ' + pw(4, 0) + ' = 0, because there are no 4s.', 'Count back: it ends at 1', 0],
      ['No, ' + pw(4, 0) + ' is not 4.', 'Right, but give the reason', 0]];
    return {
      stem: 'A rumour spreads in an online game. Every ' + B('10 minutes') + ', ' + B('4 times') + ' as many players have heard it. At 7:00 p.m., ' + B(pw(4, m)) + ' players have heard it.',
      parts: [
        peMore(4, m, k, 'How many players will have heard it at ' + at(10 * k) + '? Write it as a power of 4, then evaluate.', '10 min'),
        zero,
        peNeg(4, j, 'The pattern gives ' + B(pw(4, -j)) + ' players ' + (j === 1 ? '10' : '20') + ' minutes before that. Evaluate ' + pw(4, -j) + '.')
      ]
    };
  }
  function peMap() {
    const a = rnd(3, 5), c = a + rnd(1, 2), who = pick(NAMES), e1 = 2 * a, e2 = 2 * (c - a), e3 = 3 * a;
    const sq = { k: 'rects', rs: [{ x: 0, y: 0, w: 1, h: 1, c: 'Y', t: '?', tw: pw(2, a) + ' tiles', lh: pw(2, a) + ' tiles', q: true }] };
    return {
      stem: 'A square game map is ' + B(pw(2, a)) + ' tiles wide and ' + B(pw(2, a)) + ' tiles long.',
      parts: [
        { code: 'PE5', ask: 'How many tiles cover the map? Write it as a power of 2, then evaluate.', form: powForm(2), val: { e: e1, v: Math.pow(2, e1) }, fcue: POWCUE,
          disp: pw(2, e1) + ' = ' + N(Math.pow(2, e1)), cue: 'Area = side²: multiply exponents',
          errs: [[{ e: a + 2 }, 'Power of a power: multiply', 0], [{ e: a }, 'Area: width × length', 0], [{ v: 2 * Math.pow(2, a) }, 'Squared isn’t × 2', 1]],
          steps: [['area = side²', '(' + pw(2, a) + ')² = ' + pw(2, e1) + '   (' + a + ' · 2)'], ['evaluate', pw(2, e1) + ' = ' + N(Math.pow(2, e1))]], pic: sq },
        { code: 'PE4', ask: 'A bigger square map is ' + B(pw(2, c)) + ' tiles wide. How many times as many tiles does it have? Write it as a power of 2.', form: powForm(2),
          val: { e: e2, v: Math.pow(2, e2) }, fcue: POWCUE, disp: pw(2, e2) + ' = ' + N(Math.pow(2, e2)), cue: 'Both areas, then divide',
          errs: [[{ e: c - a }, 'Compare areas, not widths', 0], [{ e: 2 * c + 2 * a }, 'Dividing: subtract exponents', 1], [{ e: c / a }, 'Subtract exponents, don’t divide', 1]],
          steps: [['bigger area', '(' + pw(2, c) + ')² = ' + pw(2, 2 * c)], ['divide', pw(2, 2 * c) + ' ÷ ' + pw(2, e1) + ' = ' + pw(2, e2)], ['evaluate', pw(2, e2) + ' = ' + N(Math.pow(2, e2))]],
          pic: { k: 'rects', rs: [{ x: 0, y: 0, w: 1, h: 1, c: 'L', t: pw(2, e1), tw: pw(2, a), lh: pw(2, a) }, { x: 1.4, y: -(Math.pow(2, c - a) - 1), w: Math.pow(2, c - a), h: Math.pow(2, c - a), c: 'Y', t: '?', tw: pw(2, c), q: true }] } },
        { code: 'PE5', ask: 'A cube-shaped 3-D level is ' + B(pw(2, a)) + ' blocks along each edge. How many blocks fill it? Write it as a power of 2.', form: powForm(2),
          val: { e: e3, v: Math.pow(2, e3) }, fcue: POWCUE, disp: pw(2, e3) + ' = ' + N(Math.pow(2, e3)), cue: 'Volume: (edge)³',
          errs: [[{ e: a + 3 }, 'Power of a power: multiply', 0], [{ e: 2 * a }, 'A cube: three edges, ³', 0], [{ v: 3 * Math.pow(2, a) }, 'Cubed isn’t × 3', 1]],
          steps: [['volume = edge³', '(' + pw(2, a) + ')³ = ' + pw(2, e3) + '   (' + a + ' · 3)'], ['evaluate', pw(2, e3) + ' = ' + N(Math.pow(2, e3))]],
          pic: { k: 'cube', edge: pw(2, a) + ' blocks' } },
        { code: 'PE5', ask: who + ' says (' + pw(2, a) + ')³ = ' + pw(2, a + 3) + ', because you add the exponents. Is ' + who + ' right?', disp: pw(2, e3),
          a: 'No. (' + pw(2, a) + ')³ = ' + pw(2, a) + ' · ' + pw(2, a) + ' · ' + pw(2, a) + ', so add ' + a + ' three times: ' + pw(2, e3) + '.',
          errs: [['Yes. A power of a power adds the exponents.', 'Power of a power: multiply', 1], ['No. It is ' + pw(6, a) + ', because 2 · 3 = 6.', 'The base stays 2', 0], ['No, it should be bigger.', 'Right, but show why', 0]],
          steps: [['write it out', pw(2, a) + ' · ' + pw(2, a) + ' · ' + pw(2, a)], ['power of a power', a + ' · 3 = ' + e3 + ', so ' + pw(2, e3) + ', not ' + pw(2, a + 3)]],
          pic: { k: 'cube', edge: pw(2, a) + ' blocks' } }
      ]
    };
  }
  function peTank() {
    const a = rnd(2, 4), c = a * a * a, who = pick(NAMES);
    const cube = { k: 'cube', edge: a + ' × 10² cm' };
    return {
      stem: 'A cube-shaped water tank is ' + B(a + ' × 10² cm') + ' along each edge.',
      parts: [
        { code: 'PE6', ask: 'What is the volume of the tank in cm³? Write it as a number × a power of 10.', form: sciForm('cm³'), val: { c, e: 6 }, fcue: { c: 'Check the number: cube it', e: 'Check the power of 10' },
          disp: c + ' × 10⁶ cm³', cue: 'Cube every factor in the brackets',
          errs: [[{ c: a, e: 6 }, 'Cube the ' + a + ' too', 0], [{ c: 3 * a }, a + '³ = ' + a + '·' + a + '·' + a, 0], [{ e: 5 }, 'Power of a power: multiply', 1], [{ e: 8 }, 'Power of a power: multiply', 1]],
          steps: [['cube each factor', '(' + a + ' × 10²)³ = ' + a + '³ × (10²)³'], ['simplify', c + ' × 10⁶ cm³']], pic: cube },
        { code: 'PE4', ask: 'One litre is ' + B('10³ cm³') + '. How many litres does the tank hold? Write it as a number × a power of 10.', form: sciForm('L'), val: { c, e: 3 }, fcue: { c: 'Keep the ' + c, e: 'Check the power of 10' },
          disp: c + ' × 10³ L', cue: 'Divide by 10³: subtract exponents',
          errs: [[{ e: 2 }, 'Subtract exponents, don’t divide', 0], [{ e: 9 }, 'Dividing: subtract exponents', 0], [{ e: 18 }, 'Dividing: subtract exponents', 0]],
          steps: [['÷ 10³', c + ' × 10⁶ ÷ 10³'], ['subtract exponents', c + ' × 10³ L = ' + N(c * 1000) + ' L']], pic: cube },
        { code: 'PE6', ask: who + ' says the volume is ' + B(a + ' × 10⁶ cm³') + ', because only the 10² gets cubed. Is ' + who + ' right?', disp: c + ' × 10⁶ cm³',
          a: 'No. The power is on the whole bracket: ' + a + '³ × (10²)³ = ' + c + ' × 10⁶ cm³.',
          errs: [['Yes. The ' + a + ' is not part of the power.', 'Cube every factor in the brackets', 0], ['No. It is ' + a + ' × 10⁵, because 2 + 3 = 5.', 'Power of a power: multiply', 1],
            ['No, ' + who + ' is wrong.', 'Right, but give the reason', 0]],
          steps: [['cube each factor', a + '³ × (10²)³'], ['simplify', c + ' × 10⁶, not ' + a + ' × 10⁶']], pic: cube }
      ]
    };
  }
  function peTracer() {
    const m = rnd(4, 6), k = rnd(2, 3), j = rnd(1, 3), who = pick(NAMES), e = m - k, d = Math.pow(2, j);
    return {
      stem: 'A science lab has ' + B(pw(2, m) + ' mg') + ' of a radioactive tracer on day 0. The amount halves every day.',
      parts: [
        { code: 'PE4', ask: 'How many milligrams are left after ' + k + ' days? Write it as a power of 2, then evaluate.', form: powForm(2).concat([unit('mg')]), val: { e, v: Math.pow(2, e) }, fcue: POWCUE,
          disp: pw(2, e) + ' = ' + N(Math.pow(2, e)) + ' mg', cue: 'Halving: subtract the exponents',
          errs: [[{ e: m + k }, 'Halving makes it smaller', 0], [{ e: m / k }, 'Subtract exponents, don’t divide', 0], [{ v: Math.pow(2, m) - 2 * k }, 'Halve each day, don’t subtract', 0]],
          steps: [['÷ 2 each day', pw(2, m) + ' ÷ ' + pw(2, k) + ' = ' + pw(2, e)], ['evaluate', pw(2, e) + ' = ' + N(Math.pow(2, e)) + ' mg']],
          pic: { k: 'chain', start: pw(2, m) + ' mg', op: '÷ 2', n: k, end: '?', every: '1 day' } },
        peZero(2, m, who, 'On day ' + m + ', the pattern gives ' + B(pw(2, 0) + ' mg') + '. ' + who + ' says that means the tracer is all gone. Is ' + who + ' right?', '1 mg', 'none is left'),
        peNeg(2, j, 'On day ' + (m + j) + ', the pattern gives ' + B(pw(2, -j) + ' mg') + '. Evaluate ' + pw(2, -j) + '.', 'mg'),
        { code: 'PE7', ask: 'Does ' + B(pw(2, -j) + ' mg') + ' make sense for the tracer?', disp: '1/' + d + ' mg',
          a: 'Yes. ' + pw(2, -j) + ' = 1/' + d + ', and 1/' + d + ' mg is a real, tiny amount.',
          errs: [['No. A negative exponent means less than zero.', pw(2, -j) + ' is 1/' + d + ': positive', 0], ['No. You can’t have part of a milligram.', 'Mass can be a fraction', 1],
            ['Yes, because it fits the pattern.', 'Right, but say what ' + pw(2, -j) + ' is', 0]],
          steps: [['reciprocal', pw(2, -j) + ' = 1/' + d], ['makes sense?', '1/' + d + ' mg: a tiny amount, yes']],
          pic: { k: 'chain', start: pw(2, 0) + ' = 1 mg', op: '÷ 2', n: j, end: '?', every: '1 day' } }
      ]
    };
  }

  /* ============ LR · Linear relations: reusable parts ============ */
  // an equation y = mx + b from words
  const lrEq = (y, x, m, b, ask, why, pic, code) => ({
    code: code || 'LR3', ask, form: linForm(y, x), val: { m, b }, fcue: LINCUE, disp: y + ' = ' + F(m) + x + ' + ' + F(b), cue: 'Rate × ' + x + ', plus the start',
    errs: [[{ m: b, b: m }, 'The rate goes with ' + x, 0], [{ m: -m }, m < 0 ? 'Going down: a negative rate' : 'Going up: a positive rate', 0], [{ b: 0 }, 'Add the start value', 1]],
    steps: [['rate (slope)', why[0] + ' → m = ' + F(m)], ['start (b)', why[1] + ' → b = ' + F(b)]], pic
  });
  // when two lines meet: (b1 − b2) ÷ (m2 − m1)
  const lrMeet = (x, m1, b1, m2, b2, ask, u, pic) => {
    const v = (b2 - b1) / (m1 - m2), y = m1 * v + b1, gap = Math.abs(b2 - b1), rg = Math.abs(m1 - m2), add = m1 * m2 < 0;
    return { code: 'LR3', ask, form: [{ k: 'v', label: 'answer', wide: true }, unit(u)], val: { v }, disp: F(v) + ' ' + u, cue: 'Set the two equal and solve',
      errs: [[{ v: gap }, 'Divide by the rate gap', 1], [{ v: add ? gap / Math.abs(Math.abs(m1) - Math.abs(m2)) : gap / (Math.abs(m1) + Math.abs(m2)) }, add ? 'One rises, one falls: add rates' : 'Rate gap: subtract the rates', 1], [{ v: y }, 'That’s the amount: when?', 1]],
      steps: [['set equal', lin(m1, x, b1) + ' = ' + lin(m2, x, b2)], ['solve', F(rg) + x + ' = ' + F(gap) + ', so ' + x + ' = ' + F(v) + ' ' + u]], pic };
  };
  const lin = (m, x, b) => F(m) + x + (b ? (b < 0 ? ' − ' : ' + ') + F(Math.abs(b)) : '');
  const ln = (m, b, x1, t, c) => ({ m, b, x0: 0, x1, c, t });

  /* ============ LR · scenarios ============ */
  function lrCanoe() {
    const m1 = pick([20, 25, 30]), g = pick([5, 10]), m2 = m1 - g, hx = rnd(3, 6), b2 = g * hx, H = pick([2, 3, 7, 8].filter(h => h !== hx)), T = hx + rnd(2, 3), who = pick(NAMES);
    const cA = m1 * T, cB = m2 * T + b2, X = T + 1, L = [ln(m2, b2, X, 'B', 'Y'), ln(m1, 0, X, 'A', 'L')];
    return {
      stem: 'Two Canmore shops rent canoes. ' + B('Shop A') + ' charges ' + B('$' + m1 + ' an hour') + '. ' + B('Shop B') + ' charges a ' + B('$' + b2 + ' fee') + ' plus ' + B('$' + m2 + ' an hour') + '.',
      parts: [
        lrEq('C', 'h', m2, b2, 'Write an equation for the cost, C, of renting from Shop B for h hours.', ['$' + m2 + ' each hour', '$' + b2 + ' at 0 hours'],
          { k: 'graph', xl: 'hours', yl: 'cost ($)', lines: L, pts: [{ x: 0, y: b2, t: 'fee $' + b2, c: 'Y', pos: 'r', s: 1 }], rr: { a: [1, b2 + m2], b: [3, b2 + 3 * m2], run: '2 h', rise: '$' + 2 * m2, s0: 0, s1: 0 } }),
        { code: 'LR1', ask: 'What does Shop B charge for ' + H + ' hours?', form: [unit('$'), { k: 'v', label: 'cost', wide: true }], val: { v: m2 * H + b2 }, disp: D(m2 * H + b2), cue: 'Substitute h = ' + H,
          errs: [[{ v: m2 * H }, 'Add the $' + b2 + ' fee', 1], [{ v: (m2 + b2) * H }, 'Only the rate is × hours', 0], [{ v: m1 * H }, 'That’s Shop A’s price', 0]],
          steps: [['substitute h', 'C = ' + m2 + '(' + H + ') + ' + b2], ['cost', D(m2 * H) + ' + ' + D(b2) + ' = ' + D(m2 * H + b2)]],
          pic: { k: 'graph', xl: 'hours', yl: 'cost ($)', lines: L, pts: [{ x: H, y: m2 * H + b2, q: true, pos: 'l' }], read: { x: H, s: 0 } } },
        lrMeet('h', m1, 0, m2, b2, 'After how many hours do the two shops cost the same?', 'h',
          { k: 'graph', xl: 'hours', yl: 'cost ($)', lines: L, pts: [{ x: hx, y: m1 * hx, q: true, pos: 'l', d: hx + ' h, ' + D(m1 * hx) }] }),
        { code: 'LR2', ask: 'For a ' + T + '-hour trip, ' + who + ' says Shop A is cheaper, because it has no fee. Is ' + who + ' right?', disp: 'B: ' + D(cB),
          a: 'No. A costs ' + D(cA) + ' and B costs ' + D(cB) + '. After ' + hx + ' h, B’s lower rate wins.',
          errs: [['Yes. A shop with no fee is always cheaper.', 'Compare both costs at ' + T + ' h', 0], ['No. B is cheaper because its fee is bigger.', 'B’s lower rate is the reason', 1],
            ['Yes. A’s line starts lower, so it stays lower.', 'The lines cross at ' + hx + ' h', 1]],
          steps: [['costs at ' + T + ' h', 'A: ' + D(cA) + '; B: ' + D(cB)], ['compare', 'B is ' + D(cA - cB) + ' cheaper: lines crossed at ' + hx + ' h']],
          pic: { k: 'graph', xl: 'hours', yl: 'cost ($)', lines: L, pts: [{ x: T, y: cA, t: 'A ' + D(cA), c: 'L', pos: 'l', s: 0 }, { x: T, y: cB, t: 'B ' + D(cB), c: 'Y', pos: 'r', s: 0 }] } }
      ]
    };
  }
  function lrCandle() {
    for (;;) {
      const rA = rnd(3, 4), rB = rA - rnd(1, 2), tx = rnd(3, 5), yx = pick([4, 6, 8, 10]), HB = rB * tx + yx, HA = HB + (rA - rB) * tx, tA = HA / rA, tB = HB / rB;
      if (tB <= tA + .5) continue;
      const T = rnd(1, tx + 1), hB = HB - rB * T, who = pick(NAMES), L = [ln(-rA, HA, tA, 'A', 'L'), ln(-rB, HB, tB, 'B', 'Y')];
      if (hB <= 0 || T === tx) continue;
      return {
        stem: 'Two candles are lit at the same time. ' + B('Candle A') + ' is ' + B(HA + ' cm') + ' tall and burns ' + B(rA + ' cm an hour') + '. ' + B('Candle B') + ' is ' + B(HB + ' cm') + ' tall and burns ' + B(rB + ' cm an hour') + '.',
        parts: [
          lrEq('h', 't', -rA, HA, 'Write an equation for the height, h, of Candle A after t hours.', ['−' + rA + ' cm each hour', HA + ' cm at 0 hours'],
            { k: 'graph', xl: 'hours', yl: 'height (cm)', lines: L, pts: [{ x: 0, y: HA, t: HA + ' cm', c: 'L', pos: 'r', s: 1 }], rr: { a: [1, HA - rA], b: [3, HA - 3 * rA], run: '2 h', rise: '−' + 2 * rA + ' cm', s0: 0, s1: 0 } }),
          { code: 'LR3', ask: 'How tall is Candle B after ' + T + (T === 1 ? ' hour?' : ' hours?'), form: [{ k: 'v', label: 'height', wide: true }, unit('cm')], val: { v: hB }, disp: hB + ' cm', cue: 'Substitute t = ' + T,
            errs: [[{ v: HB + rB * T }, 'Burning makes it shorter', 0], [{ v: rB * T }, 'That’s how much burned', 1], [{ v: HA - rA * T }, 'That’s Candle A', 0]],
            steps: [['substitute t', 'h = ' + HB + ' − ' + rB + '(' + T + ')'], ['height', HB + ' − ' + rB * T + ' = ' + hB + ' cm']],
            pic: { k: 'graph', xl: 'hours', yl: 'height (cm)', lines: [L[1], L[0]], pts: [{ x: T, y: hB, q: true, pos: 'r' }], read: { x: T, s: 0 } } },
          lrMeet('t', -rA, HA, -rB, HB, 'After how many hours are the two candles the same height?', 'h',
            { k: 'graph', xl: 'hours', yl: 'height (cm)', lines: L, pts: [{ x: tx, y: yx, q: true, pos: 'a', d: tx + ' h, ' + yx + ' cm' }] }),
          { code: 'LR2', ask: who + ' says Candle A will burn longer, because it starts taller. Is ' + who + ' right?', disp: 'B lasts longer',
            a: 'No. A burns out after ' + F(R(tA, 1)) + ' h and B after ' + F(R(tB, 1)) + ' h: A burns faster.',
            errs: [['Yes. The taller candle always lasts longer.', 'Find when each reaches 0 cm', 0], ['Yes. A’s line starts higher on the graph.', 'The lines cross at ' + tx + ' h', 1],
              ['No. B lasts longer because it burns faster.', 'Faster burning ends sooner', 1]],
            steps: [['h = 0', 'A: ' + HA + ' ÷ ' + rA + ' = ' + F(R(tA, 1)) + ' h; B: ' + HB + ' ÷ ' + rB + ' = ' + F(R(tB, 1)) + ' h'], ['compare', 'B lasts longer: A’s rate is steeper']],
            pic: { k: 'graph', xl: 'hours', yl: 'height (cm)', lines: L, pts: [{ x: tA, y: 0, t: F(R(tA, 1)) + ' h', c: 'L', pos: 'a', s: 0 }, { x: tB, y: 0, t: F(R(tB, 1)) + ' h', c: 'Y', pos: 'a', s: 0 }] } }
        ]
      };
    }
  }
  function lrSaving() {
    const r2 = pick([20, 25, 30]), S2 = pick([20, 30, 40, 50]), g = pick([5, 10]), r1 = r2 - g, wx = pick([4, 5, 6, 8]), S1 = S2 + g * wx, [n1, n2] = two(), ys = [0, 2, 4].map(w => S2 + r2 * w);
    const X = wx + 3, L = [ln(r1, S1, X, n1, 'L'), ln(r2, S2, X, n2, 'Y')];
    const tbl = { k: 'table', xh: 'week', yh: n2 + ' ($)', cols: [{ x: 0, y: ys[0] }, { x: 2, y: ys[1] }, { x: 4, y: ys[2] }], dx: [{ i: 0, t: '+2' }, { i: 1, t: '+2' }], dy: [{ i: 0, t: '+' + 2 * r2 }, { i: 1, t: '+' + 2 * r2 }] };
    return {
      stem: B(n1) + ' has ' + B('$' + S1) + ' and saves ' + B('$' + r1 + ' a week') + '. ' + B(n2) + '’s savings: week 0, ' + B('$' + ys[0]) + '; week 2, ' + B('$' + ys[1]) + '; week 4, ' + B('$' + ys[2]) + '.',
      parts: [
        { code: 'LR2', ask: 'How much does ' + n2 + ' save each week?', form: [unit('$'), { k: 'v', label: 'per week', wide: true }], val: { v: r2 }, disp: '$' + r2 + ' a week', cue: '$ change ÷ weeks change',
          errs: [[{ v: ys[1] / 2 }, 'Subtract the start first', 0], [{ v: 2 * r2 }, 'That’s 2 weeks: ÷ 2', 1], [{ v: ys[2] / 4 }, 'Subtract the start first', 0]],
          steps: [['change', ys[1] + ' − ' + ys[0] + ' = $' + 2 * r2 + ' in 2 weeks'], ['per week', 2 * r2 + ' ÷ 2 = $' + r2]], pic: tbl },
        lrEq('S', 'w', r2, S2, 'Write an equation for ' + n2 + '’s savings, S, after w weeks.', ['$' + r2 + ' each week', '$' + S2 + ' at week 0'],
          { k: 'graph', xl: 'weeks', yl: 'savings ($)', lines: [L[1]], pts: [{ x: 0, y: S2, t: '$' + S2, c: 'Y', pos: 'r', s: 1 }], rr: { a: [1, S2 + r2], b: [3, S2 + 3 * r2], run: '2 wk', rise: '$' + 2 * r2, s0: 0, s1: 0 } }),
        lrMeet('w', r1, S1, r2, S2, 'After how many weeks will they have the same amount?', 'weeks',
          { k: 'graph', xl: 'weeks', yl: 'savings ($)', lines: L, pts: [{ x: wx, y: S1 + r1 * wx, q: true, pos: 'l', d: 'week ' + wx + ', $' + (S1 + r1 * wx) }] }),
        { code: 'LR2', ask: n1 + ' says, “I will always have more, because I started with more.” Is ' + n1 + ' right?', disp: n2 + ' passes at week ' + wx,
          a: 'No. ' + n2 + ' saves $' + g + ' more each week, so ' + n2 + ' catches up at week ' + wx + ' and then has more.',
          errs: [['Yes. A bigger start always stays ahead.', n2 + ' saves $' + g + ' more weekly', 0], ['Yes. ' + n1 + '’s line starts higher.', 'The lines cross at week ' + wx, 1],
            ['No. ' + n2 + ' started with more.', 'Check the two starts again', 0]],
          steps: [['rates', n1 + ': $' + r1 + '/wk; ' + n2 + ': $' + r2 + '/wk'], ['catch up', '$' + (S1 - S2) + ' gap ÷ $' + g + ' = ' + wx + ' weeks']],
          pic: { k: 'graph', xl: 'weeks', yl: 'savings ($)', lines: L, pts: [{ x: wx, y: S1 + r1 * wx, t: 'week ' + wx, c: 'G', pos: 'l', s: 1 }] } }
      ]
    };
  }
  function lrPay() {
    const r1 = pick([16, 18, 20]), g = pick([2, 4, 5]), r2 = r1 - g, hx = pick([4, 5, 6, 8]), F0 = g * hx, [n1, n2] = two(), X = hx + 3, L = [ln(r1, 0, X, n1, 'L'), ln(r2, F0, X, n2, 'Y')];
    return {
      stem: B(n1) + ' earns ' + B('$' + r1 + ' an hour') + '. ' + B(n2) + ' earns ' + B('$' + F0 + ' a shift') + ' plus ' + B('$' + r2 + ' an hour') + '.',
      parts: [
        { code: 'LR4', ask: 'Which pay is a partial variation?', disp: n2,
          a: n2 + '’s. ' + n2 + ' earns $' + F0 + ' even for 0 hours, so the line does not start at 0.',
          errs: [[n1 + '’s. Its pay goes up the same amount every hour.', 'Partial: not 0 at 0 hours', 0], ['Both. Both pay lines are straight.', 'Direct variation starts at 0', 0]],
          steps: [['at 0 hours', n1 + ': $0; ' + n2 + ': $' + F0], ['partial', n2 + '’s pay (it starts at $' + F0 + ')']],
          pic: { k: 'graph', xl: 'hours', yl: 'pay ($)', lines: L, pts: [{ x: 0, y: 0, t: '$0', c: 'L', pos: 'r', s: 0 }, { x: 0, y: F0, t: '$' + F0, c: 'Y', pos: 'r', s: 0 }] } },
        lrEq('P', 'h', r2, F0, 'Write an equation for ' + n2 + '’s pay, P, for h hours.', ['$' + r2 + ' each hour', '$' + F0 + ' at 0 hours'],
          { k: 'graph', xl: 'hours', yl: 'pay ($)', lines: [L[1]], pts: [{ x: 0, y: F0, t: '$' + F0, c: 'Y', pos: 'r', s: 1 }], rr: { a: [1, F0 + r2], b: [3, F0 + 3 * r2], run: '2 h', rise: '$' + 2 * r2, s0: 0, s1: 0 } }),
        lrMeet('h', r1, 0, r2, F0, 'For how many hours do the two earn the same pay?', 'h',
          { k: 'graph', xl: 'hours', yl: 'pay ($)', lines: L, pts: [{ x: hx, y: r1 * hx, q: true, pos: 'l', d: hx + ' h, $' + r1 * hx }] })
      ]
    };
  }
  function lrTank() {
    const rA = pick([10, 15, 20]), rB = pick([10, 20, 25, 30]), tx = rnd(3, 6), VB = pick([20, 40, 50, 60]), VA = VB + (rA + rB) * tx, who = pick(NAMES), X = tx + 3;
    const L = [ln(-rA, VA, Math.min(X, VA / rA), 'A', 'L'), ln(rB, VB, X, 'B', 'Y')];
    return {
      stem: B('Tank A') + ' holds ' + B(VA + ' L') + ' and drains at ' + B(rA + ' L a minute') + '. ' + B('Tank B') + ' holds ' + B(VB + ' L') + ' and fills at ' + B(rB + ' L a minute') + '.',
      parts: [
        lrEq('V', 't', -rA, VA, 'Write an equation for the volume, V, in Tank A after t minutes.', ['−' + rA + ' L each minute', VA + ' L at 0 minutes'],
          { k: 'graph', xl: 'minutes', yl: 'volume (L)', lines: [L[0]], pts: [{ x: 0, y: VA, t: VA + ' L', c: 'L', pos: 'r', s: 1 }], rr: { a: [1, VA - rA], b: [3, VA - 3 * rA], run: '2 min', rise: '−' + 2 * rA + ' L', s0: 0, s1: 0 } }),
        lrMeet('t', -rA, VA, rB, VB, 'After how many minutes do the tanks hold the same volume?', 'min',
          { k: 'graph', xl: 'minutes', yl: 'volume (L)', lines: L, pts: [{ x: tx, y: VB + rB * tx, q: true, pos: 'a', d: tx + ' min, ' + (VB + rB * tx) + ' L' }] }),
        { code: 'LR4', ask: who + ' says Tank B shows a direct variation, because its graph is a straight line. Is ' + who + ' right?', disp: 'partial',
          a: 'No. Tank B starts with ' + VB + ' L, not 0 L, so it is a partial variation.',
          errs: [['Yes. Every straight line is a direct variation.', 'Direct variation starts at 0', 0], ['Yes. Tank B gains ' + rB + ' L every minute.', 'A steady rate isn’t enough', 0],
            ['No. Tank B’s line goes up, not down.', 'Direction isn’t the test', 0]],
          steps: [['at 0 minutes', 'Tank B holds ' + VB + ' L, not 0'], ['partial', 'V = ' + rB + 't + ' + VB + ': partial variation']],
          pic: { k: 'graph', xl: 'minutes', yl: 'volume (L)', lines: [L[1]], pts: [{ x: 0, y: VB, t: VB + ' L at 0 min', c: 'Y', pos: 'r', s: 0 }] } }
      ]
    };
  }
  function lrTiles() {
    const d = rnd(3, 6), b = rnd(1, 5), f1 = d + b, Nf = rnd(20, 40), M = rnd(12, 30), T = d * M + b, who = pick(NAMES);
    const tbl = (extra, ghost) => ({ k: 'table', xh: 'figure', yh: 'tiles', cols: [{ x: 0, y: b, ghost: true, s: ghost }, { x: 1, y: f1 }, { x: 2, y: f1 + d }, { x: 3, y: f1 + 2 * d }].concat(extra || []),
      dy: [{ i: 0, t: '+' + d, s: ghost }, { i: 1, t: '+' + d }, { i: 2, t: '+' + d }] });
    return {
      stem: 'A tile pattern: Figure 1 has ' + B(f1) + ' tiles, Figure 2 has ' + B(f1 + d) + ' tiles, and Figure 3 has ' + B(f1 + 2 * d) + ' tiles.',
      parts: [
        { code: 'LR1', ask: 'Write an equation for the number of tiles, t, in Figure n.', form: linForm('t', 'n'), val: { m: d, b }, fcue: LINCUE, disp: 't = ' + d + 'n + ' + b, cue: 'Change per figure, then Figure 0',
          errs: [[{ m: f1, b: 0 }, 'Not n copies of Figure 1', 0], [{ b: f1 }, 'Work back to Figure 0', 1], [{ m: b, b: d }, 'The change goes with n', 0], [{ b: 0 }, 'Add the constant', 1]],
          steps: [['change', '+' + d + ' tiles each figure → m = ' + d], ['Figure 0', f1 + ' − ' + d + ' = ' + b + ' → b = ' + b]], pic: tbl([], 1) },
        { code: 'LR1', ask: 'How many tiles are in Figure ' + Nf + '?', form: [{ k: 'v', label: 'tiles', wide: true }, unit('tiles')], val: { v: d * Nf + b }, disp: N(d * Nf + b) + ' tiles', cue: 'Substitute n = ' + Nf,
          errs: [[{ v: d * Nf }, 'Add the constant', 1], [{ v: f1 * Nf }, 'Not ' + Nf + ' copies of Figure 1', 0], [{ v: f1 + d * Nf }, 'Figure 1 already has ' + f1, 0]],
          steps: [['substitute n', 't = ' + d + '(' + Nf + ') + ' + b], ['tiles', d * Nf + ' + ' + b + ' = ' + (d * Nf + b)]], pic: tbl([{ x: Nf, q: true }], 0) },
        { code: 'LR3', ask: 'Which figure uses ' + B(T + ' tiles') + '?', form: ['Figure', { k: 'v', label: 'figure number', wide: true }], val: { v: M }, disp: 'Figure ' + M, cue: 'Set the rule equal to ' + T,
          errs: [[{ v: T / d }, 'Take off the constant first', 0], [{ v: (T + b) / d }, 'Subtract the constant, don’t add', 0], [{ v: T - b }, 'Now divide by ' + d, 1]],
          steps: [['set equal', d + 'n + ' + b + ' = ' + T], ['solve', d + 'n = ' + (T - b) + ', so n = ' + M]], pic: Object.assign(tbl([{ x: 'n', y: T }], 0), { foot: '?' }) },
        { code: 'LR4', ask: who + ' says the number of tiles varies directly with the figure number, because it goes up by ' + d + ' each time. Is ' + who + ' right?', disp: 'partial',
          a: 'No. Figure 0 would have ' + b + ' tiles, not 0, so it is a partial variation.',
          errs: [['Yes. Going up by the same amount means direct variation.', 'Direct variation: Figure 0 is 0', 0], ['No. The pattern isn’t linear.', 'Same jump each time: linear', 0],
            ['Yes. Figure 2 has twice as many tiles as Figure 1.', 'Check: ' + (f1 + d) + ' vs 2 × ' + f1, 0]],
          steps: [['Figure 0', f1 + ' − ' + d + ' = ' + b + ' tiles, not 0'], ['partial', 't = ' + d + 'n + ' + b]], pic: tbl([], 0) }
      ]
    };
  }

  const SCEN = { pe: [peBeetle, peYeast, peRumour, peMap, peTank, peTracer], lr: [lrCanoe, lrCandle, lrSaving, lrPay, lrTank, lrTiles] };

  /* ============ building a scenario's parts ============ */
  const num = x => { if (typeof x === 'number') return x; if (x == null || x === '') return NaN; const p = typeof x === 'string' ? Q.parse(x) : x; return p == null ? NaN : Q.val(p); };
  const near = (g, a, t) => Math.abs(g - a) <= (t || 1e-6) + 1e-9 * Math.abs(a);
  const txt = x => String(R(x, 6));
  function build(topic, f) {
    const sc = f(), n = sc.parts.length;
    const items = sc.parts.map((p, j) => {
      const it = { t: f.name, topic, part: j, of: n, lvl: 3, code: p.code, stem: sc.stem, ask: p.ask, pre: '', unit: '', ans: p.disp || '', cue: p.cue || 'Read this part again',
        steps: p.steps.map(([l, m]) => ({ l, m })), pic: p.pic };
      if (p.a) {
        // three options: the best answer, the claim's own misconception (always first in errs), and one other at random
        const es = p.errs.length > 2 ? [p.errs[0], pick(p.errs.slice(1))] : p.errs;
        it.errs = es.map(([t, cue, s]) => ({ t, cue, s }));
        it.opts = shuffle([{ v: 'a', t: p.a }].concat(it.errs.map((e, k) => ({ v: 'e' + k, t: e.t }))));
      } else {
        const tol = p.tol || {}, ks = Object.keys(p.val), same = (f1, f2) => Object.keys(f1).every(k => near(f1[k], f2[k], tol[k]));
        it.form = p.form; it.val = p.val; it.tol = tol; it.fcue = p.fcue || {};
        it.show = {}; ks.forEach(k => { it.show[k] = (p.show && p.show[k]) || txt(p.val[k]); });
        const kept = [];
        p.errs.forEach(([f2, cue, s]) => {
          const full = Object.assign({}, p.val, f2);
          if (!Object.values(f2).every(v => isFinite(v)) || same(full, p.val) || kept.some(e => same(Object.assign({}, p.val, e.f), full))) return;
          kept.push({ f: f2, cue, s });
        });
        it.errs = kept;
        const w = kept[0] ? Object.assign({}, p.val, kept[0].f) : null, wr = {};
        ks.forEach(k => { wr[k] = w ? txt(w[k]) : txt(p.val[k] * 1.5 + 7.3); });
        Object.defineProperty(it, 'wrong', { value: wr, enumerable: false });
      }
      return it;
    });
    items.forEach(it => Object.defineProperty(it, 'all', { value: items, enumerable: false, configurable: true }));
    return items;
  }
  // Part a of a scenario that fits what is left of the round (rem): scenarios have 3 or 4 parts, so never leave 1, 2 or 5.
  const fill = r => r === 0 || (r >= 3 && r !== 5);
  function start(topic, rem) {
    for (let i = 0; i < 40; i++) { const its = build(topic, pick(SCEN[topic])); if (its.length <= rem && fill(rem - its.length)) return its; }
    const its = build(topic, pick(SCEN[topic])).slice(0, Math.max(1, rem));
    its.forEach(it => { it.of = its.length; Object.defineProperty(it, 'all', { value: its, configurable: true }); });
    return its;
  }

  // A typed part: every box right, or the first named mistake that matches, or which box is off.
  function check(it, r) {
    if (it.opts) {
      if (r.v === 'a') return { ok: true };
      const k = /^e(\d+)$/.test(r.v || '') ? +r.v.slice(1) : -1, e = it.errs[k];
      return e ? { code: 'e' + k, cue: e.cue, s: e.s } : { code: 'other', cue: 'Pick one answer', s: -1 };
    }
    const ks = Object.keys(it.val), g = {}; ks.forEach(k => { g[k] = num(r[k]); });
    if (ks.some(k => !isFinite(g[k]))) return { code: 'other', cue: 'Fill in every box', s: -1 };
    const ok = k => near(g[k], it.val[k], it.tol[k]);
    if (ks.every(ok)) return { ok: true };
    for (let i = 0; i < it.errs.length; i++) if (Object.keys(it.errs[i].f).every(k => near(g[k], it.errs[i].f[k], it.tol[k]))) return { code: 'e' + i, cue: it.errs[i].cue, s: it.errs[i].s };
    if (ks.every(k => near(-g[k], it.val[k], it.tol[k])) && ks.some(k => it.val[k])) return { code: 'sign', cue: 'Check the sign', s: it.steps.length - 1 };
    const bad = ks.filter(k => !ok(k));
    if (bad.length < ks.length && it.fcue[bad[0]]) return { code: 'box', cue: it.fcue[bad[0]], s: -1 };
    return { code: 'other', cue: it.cue, s: -1 };
  }

  /* ---------- the Part C tab: one tab over every unit that has scenarios; students pick the units ----------
     o: { id, code, name, units: [{id (topic), code, name}], link, notes, sep }. The shell's unit picker (TAB.units)
     opens when the tab is clicked; the pick is remembered on this device. Picked units take turns, a whole scenario each. */
  const RUN = {};
  function tab(o) {
    const KEY = 'math9-word-problems-partc-units', ids = o.units.map(u => u.id);
    let picks = ids.slice(), deck = [];
    try { const v = JSON.parse(localStorage.getItem(KEY) || 'null'); if (Array.isArray(v) && v.some(x => ids.includes(x))) picks = ids.filter(x => v.includes(x)); } catch (e) { /* no storage */ }
    const nextUnit = () => { if (!deck.length) deck = shuffle(picks.slice()); return deck.shift(); };
    return {
      id: o.id, code: o.code, name: o.name, sec: 1, notes: o.notes, sep: o.sep, q: () => '', typeOf: it => it.t, link: o.link, pin: true,
      kind: it => it.opts ? 'choice' : 'slots',
      units: { list: o.units, title: 'Part C practice', get: () => picks.slice(),
        set(v) { picks = ids.filter(x => v.includes(x)); deck = []; try { if (typeof DEBUG === 'undefined' || !DEBUG) localStorage.setItem(KEY, JSON.stringify(picks)); } catch (e) { /* no storage */ } },
        lines: ['Test-style questions: one situation, 3 or 4 linked parts.', 'Pick the units you are studying.', 'Most end with a claim: is it right, and why?'] },
      // n: the item's place in the round. The next part of the scenario in progress, or part a of a new one that fits.
      gen(n) { const R0 = RUN[o.id]; if (n && R0 && R0.next < R0.parts.length) return R0.parts[R0.next]; return start(nextUnit(), n == null ? 10 : 10 - n)[0]; },
      prompt(it) {
        RUN[o.id] = { parts: it.all, next: it.part + 1 };
        const L = 'abcd'[it.part];
        return '<div class="lvl pc">Part C · ' + it.topic.toUpperCase() + ' · part ' + L + ' of ' + it.of + '</div><div class="story">' + it.stem + ' <span class="ask">(' + L + ') ' + it.ask + '</span></div>';
      },
      slots: it => it.form, choices: it => it.opts.map(c => ({ v: c.v, label: c.t, aria: c.t })),
      check: (it, r) => check(it, r), answer: it => it.opts ? { v: 'a' } : Object.assign({}, it.show), draw: WP.draw
    };
  }
  return { SCEN, build, start, check, tab, RUN, fill };
})();
/* ===== PART C KIT END ===== */
