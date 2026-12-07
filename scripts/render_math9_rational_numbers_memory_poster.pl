#!/usr/bin/perl
# Rational Numbers -- "quick recall" memory poster (not a teaching tool).
# Heavy visual/icon treatment, minimal prose, but fully worked examples kept
# intact so the process is still visible. 17x22in canvas tiled across four
# 8.5x11in printable pages (2 cols x 2 rows), taped together.
use strict;
use warnings;
use utf8;
binmode(STDOUT, ':utf8');

my $out_html = "/d/Classroom tools/worksheets/math-9/number/rational-numbers/math9-rational-numbers-poster-v1.html";

my $accent = '#1d4ed8'; my $accent_light = '#eff6ff'; my $accent_mid = '#3b82f6'; my $accent_dark = '#1e3a8a';

my @CARDS = (
  {
    icon => '&#127829;', # pizza
    phrase => 'SAME SIZE<br>PIECES FIRST',
    example => q{
      <p class="ex-line">&minus;3/4 + 5/6</p>
      <p class="ex-arrow">&darr; LCD = 12</p>
      <p class="ex-line">&minus;9/12 + 10/12</p>
      <p class="ex-arrow">&darr;</p>
      <p class="ex-result">1/12</p>
    },
  },
  {
    icon => '&#10006;', # multiply X
    phrase => 'STRAIGHT<br>ACROSS',
    example => q{
      <p class="ex-line">(&minus;3/4) &middot; (2/5)</p>
      <p class="ex-arrow">&darr;</p>
      <p class="ex-line">&minus;6/20</p>
      <p class="ex-arrow">&darr;</p>
      <p class="ex-result">&minus;3/10</p>
    },
  },
  {
    icon => '&#128260;', # flip arrows
    phrase => 'FLIP,<br>THEN MULTIPLY',
    example => q{
      <p class="ex-line">(3/4) &divide; (2/5)</p>
      <p class="ex-arrow">&darr; flip the 2nd fraction</p>
      <p class="ex-line">(3/4) &middot; (5/2)</p>
      <p class="ex-arrow">&darr;</p>
      <p class="ex-result">15/8</p>
    },
  },
  {
    icon => '&plusmn;',
    phrase => 'SAME SIGNS<br>= POSITIVE',
    example => q{
      <p class="ex-line">(&minus;) &middot; (&minus;) = <strong>(+)</strong></p>
      <p class="ex-line">(&minus;) &middot; (+) = <strong>(&minus;)</strong></p>
      <p class="ex-arrow">&darr; example</p>
      <p class="ex-result">(&minus;2/3)&sup2; = 4/9</p>
    },
  },
);

my $cards_html = '';
for my $c (@CARDS) {
  $cards_html .= qq{
      <div class="mnemonic-card">
        <div class="mnemonic-icon">$c->{icon}</div>
        <div class="mnemonic-body">
          <div class="mnemonic-phrase">$c->{phrase}</div>
          <div class="mnemonic-example">$c->{example}</div>
        </div>
      </div>};
}

my $watch_card = qq{
      <div class="mnemonic-card watch-card">
        <div class="mnemonic-icon">&#9888;</div>
        <div class="mnemonic-body">
          <div class="mnemonic-phrase">BIGGER,<br>NOT SMALLER</div>
          <div class="mnemonic-example">
            <p class="ex-line">1 &divide; 1/2</p>
            <p class="ex-arrow">&darr; dividing by less than 1</p>
            <p class="ex-result">2</p>
          </div>
        </div>
      </div>};

my $canvas = qq{
    <div class="poster-canvas">
      <div class="header-band">
        <div class="course-label">Grade 9 Mathematics &middot; Number</div>
        <h1>Rational Numbers</h1>
        <div class="poster-subtitle">QUICK-RECALL POSTER</div>
        <div class="header-rule"></div>
      </div>

      $cards_html
      $watch_card
    </div>
};

my @TILES = (
  { left => '0in',    top => '0in'   },
  { left => '-8.5in', top => '0in'   },
  { left => '0in',    top => '-11in' },
  { left => '-8.5in', top => '-11in' },
);

my $tiles = '';
my $n = 0;
for my $t (@TILES) {
  $n++;
  $tiles .= qq{
<div class="tile">
  <div class="canvas-shift" style="left:$t->{left}; top:$t->{top};">
    $canvas
  </div>
  <div class="assembly-label">Tile $n of 4<br>Rational Numbers quick-recall poster &mdash; tape to matching edges</div>
  <div class="align-mark mark-tl"></div>
  <div class="align-mark mark-tr"></div>
  <div class="align-mark mark-bl"></div>
  <div class="align-mark mark-br"></div>
</div>};
}

my $html = qq{<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Rational Numbers &mdash; Quick-Recall Poster | Grade 9 Mathematics</title>
<style>
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  :root {
    --accent: $accent; --accent-light: $accent_light;
    --accent-mid: $accent_mid; --accent-dark: $accent_dark;
  }
  html { font-family: 'Segoe UI', system-ui, sans-serif; color: #1e293b; }
  body { background: #fff; }

  \@page { size: 8.5in 11in; margin: 0; }

  .tile {
    width: 8.5in; height: 11in; position: relative; overflow: hidden;
    background: #fff; page-break-after: always;
  }
  .tile:last-child { page-break-after: auto; }

  .canvas-shift { position: absolute; width: 17in; height: 22in; }
  .poster-canvas { width: 17in; height: 22in; padding: 0.6in 0.75in; position: relative; }

  .header-band { margin-bottom: 0.4in; text-align: center; }
  .course-label {
    font-size: 17pt; font-weight: 700; letter-spacing: 0.06em; text-transform: uppercase;
    color: var(--accent); margin-bottom: 0.1in;
  }
  h1 { font-size: 108pt; font-weight: 900; line-height: 1; color: #0f172a; }
  .poster-subtitle {
    font-size: 24pt; font-weight: 800; letter-spacing: 0.3em; color: var(--accent-dark);
    margin-top: 0.2in;
  }
  .header-rule { height: 12px; background: var(--accent); margin: 0.3in auto 0; border-radius: 6px; width: 60%; }

  .mnemonic-card {
    display: flex; align-items: center; gap: 0.5in;
    background: var(--accent-light); border: 5px solid var(--accent-mid); border-radius: 28px;
    padding: 0.5in 0.65in; margin-bottom: 0.4in;
  }
  .mnemonic-icon { flex: 0 0 auto; width: 2.5in; font-size: 155pt; text-align: center; line-height: 1; }
  .mnemonic-body { flex: 1; display: flex; align-items: center; justify-content: space-between; gap: 0.5in; }
  .mnemonic-phrase {
    font-size: 56pt; font-weight: 900; line-height: 1.05; color: var(--accent-dark);
    text-transform: uppercase; flex: 0 0 auto; width: 5.1in;
  }
  .mnemonic-example { font-family: 'Cambria Math', Georgia, serif; text-align: right; flex: 1; }
  .mnemonic-example .ex-line { font-size: 33pt; color: #0f172a; }
  .mnemonic-example .ex-arrow { font-size: 18pt; color: #64748b; margin: 0.04in 0; }
  .mnemonic-example .ex-result { font-size: 46pt; font-weight: 900; color: var(--accent-dark); }
  .mnemonic-example strong { color: var(--accent-dark); }

  .watch-card {
    background: #fee2e2; border-color: #f87171; margin-top: 0.15in; margin-bottom: 0;
  }
  .watch-card .mnemonic-phrase { color: #7f1d1d; }
  .watch-card .mnemonic-example .ex-line { color: #7f1d1d; }
  .watch-card .mnemonic-example .ex-arrow { color: #b91c1c; }
  .watch-card .mnemonic-example .ex-result { color: #7f1d1d; }

  .assembly-label {
    position: absolute; top: 0.08in; left: 0.08in; font-size: 8pt; color: #cbd5e1; line-height: 1.3; width: 2.6in;
  }
  .align-mark { position: absolute; width: 0.3in; height: 0.3in; }
  .align-mark::before, .align-mark::after { content: ''; position: absolute; background: #e2e8f0; }
  .align-mark::before { width: 100%; height: 1px; top: 50%; left: 0; }
  .align-mark::after { width: 1px; height: 100%; left: 50%; top: 0; }
  .mark-tl { top: -0.15in; left: -0.15in; }
  .mark-tr { top: -0.15in; right: -0.15in; }
  .mark-bl { bottom: -0.15in; left: -0.15in; }
  .mark-br { bottom: -0.15in; right: -0.15in; }

  \@media print {
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
</style>
</head>
<body>
$tiles
</body>
</html>
};

open(my $fh, '>:encoding(UTF-8)', $out_html) or die "Cannot write $out_html: $!";
print $fh $html;
close($fh);
print "wrote $out_html\n";
