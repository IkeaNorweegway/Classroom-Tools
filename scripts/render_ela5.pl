#!/usr/bin/env perl
# Render Grade 5 English Language Arts materials (markdown) to printable HTML.
#
# One source gives both copies: a source with `key: yes` renders the student
# page and its answer key (<stem>-answers-v1.html), because the answers sit in
# the source beside the blanks they fill. Perl runs on this machine.
#
# Sources:  worksheets/grade-5-ela/*/*.md          (student materials)
#           lesson-plans/grade-5-ela/*/*.md        (teacher guides)
#           Home practice sheets (…/home/) are NOT rendered here: use
#           scripts/render_home_practice.pl with `course: ela5`.
# Output:   public/materials/grade-5-ela/<stem>.html (+ <stem minus -vN>-answers-vN.html)
#
# Run from the repo root:
#   perl scripts/render_ela5.pl                  # every source above
#   perl scripts/render_ela5.pl path/to/file.md  # just these
#
# ── Source format ─────────────────────────────────────────────────────────
# Front matter (--- … ---):  (add compact: yes for a tight one- or two-page handout)
#   title, subtitle, unit ("Tall Tales"), kind (notes | reader | notebook |
#   wordwork | fluency | exits | coldread | rubric | teacherguide | map),
#   edition (A | B | C; C uses the easy-read layout), key (yes | no),
#   name (yes | no: the name/date line; default yes except reader,
#   rubric, teacherguide).
#
# Inline: **bold**, *italic*, [[answer]] is a blank (filled in the key),
#   ___ is a blank with no answer, ☐ prints as a tick box.
#
# Lines:
#   ## / ### / ####  headings          ---page---   page break when printed
#   (lines N)   N answer lines          (write N)    N wide drafting lines
#   (box N)     a sketch/plan box N lines tall
#   => text     answer shown only in the key (student copy drops it)
#   - item / 1. item   lists           | a | b |    tables (first row = head;
#                                       an empty cell or (box) = writing space)
#
# Blocks, fenced with `::: kind [arg]` … `:::`:
#   passage Title | byline   reading text; blank-line paragraphs are numbered
#   script Title             reader's theatre: NAME: line; (stage direction)
#   poem Title | byline      a poem: line breaks kept, blank lines = numbered
#                            stanzas, two leading spaces = an indented line
#   strategy Title           mnemonic box: lines "**P** Pick my idea"
#   example Title            worked example / think-aloud box
#   model Title              mentor-text excerpt box
#   myth                     error pattern: WRONG: / WHY: / RIGHT: lines
#   frame                    sentence starters (a cognitive scaffold to fade)
#   wordbank                 one term per line, shown as chips
#   words                    word cards: term | meaning | example | non-example
#                            ([[x]] in any cell = blank in student copy)
#   talk                     talk moves box
#   check                    self-check: one "I can…" per line, with Yes / Not yet
#   teacher Label            key-only box (always shown in a teacher guide)
#   note Label               plain note box
#   support                  easy-read support strip (right column on screen)
#   pair                     two columns: main | support, split by a ||| line
#   card Title               boxed card with a cut line (exit tickets)
#   lesson N | Title | codes teacher-guide lesson card; LABEL: text lines
#   graph                    progress grid: "x: a, b, c" and "y: 160, 140, …"
#   visual name              a built visual: inlines worksheets/grade-5-ela/_visuals/<name>.html
#                            (e.g. alberta-regions-map, from scripts/build_ela5_alberta_map.pl)
#   fade                     teacher-facing note on how a scaffold fades
#                            (key and teacher guide only)
#
# layout: pills (front matter) — airy Grade 5 notes: one US letter page per
#   ---page--- section. Each section is its ## heading and goal, then a main
#   column and a side rail (art, tip, myth), then try across the bottom.
#   Blanks are handwriting-size; answers over 14 characters get a full line
#   when they end the text. Blocks (they cannot nest):
#     goal CODES      "I can…" banner; codes small
#     pills N         N-column cards (1, 2, 3), one per line:
#                     icon | title | body | more…   or   icon | text
#                     icon = a file in _visuals/art/<name>.svg, else a badge
#     art name        picture _visuals/art/<name>.svg + caption lines (rail)
#     tip Label       callout (rail)
#     myth            WRONG: / RIGHT: lines, "Watch out!" (rail)
#     try             "Your turn" (bottom); in the key the => answer takes
#                     the place of the (lines N). START: text is a
#                     "Sentence starter" box (Edition B)
#   model, frame, ### and paragraphs go in the main column.
#
# Lines starting %% are never printed. They are hints for
# scripts/make_ela5_edition_b.pl, which writes the Edition B (scaffolded)
# source from an Edition A source:  %% frame: <sentence starter>  and
# %% words: a, b, c  (a word box).
use strict;
use warnings;
use utf8;
use open qw(:std :encoding(UTF-8));
use Cwd qw(abs_path);
use File::Basename qw(dirname basename);
use File::Spec;
use File::Glob qw(:bsd_glob);

my $ROOT = dirname(dirname(abs_path($0)));
my $OUT  = File::Spec->catdir($ROOT, 'public', 'materials', 'grade-5-ela');

my $COURSE = 'Grade 5 English Language Arts';
my ($ACC, $ACC_DARK, $ACC_SOFT, $ACC_MID) = ('#b4235a', '#901c48', '#fbeaf0', '#e9a7bf');

# Phone layout rule, shared with apply_material_ux.py
sub phone_css {
    open my $fh, '<:raw', dirname(abs_path(__FILE__)) . '/apply_material_ux.py' or die "apply_material_ux.py: $!";
    local $/; my $py = <$fh>; close $fh; $py =~ /PHONE = """(.*?)"""/s or die "no PHONE rule
";
    (my $css = $1) =~ s/\r//g; return $css;
}

sub slurp { my ($p) = @_; open my $fh, '<', $p or die "$p: $!"; local $/; my $s = <$fh>; close $fh; return $s; }
# Student notes written this run. At the end, add_key_links.pl links each one
# to its answer key (written in the same run).
my @NOTES_WRITTEN;
END { local $?; system($^X, "$ROOT/scripts/add_key_links.pl", @NOTES_WRITTEN) if @NOTES_WRITTEN; }
sub spit  { my ($p, $s) = @_; push @NOTES_WRITTEN, $p if basename($p) =~ /notes/ && basename($p) !~ /-answers|teacher/; $s = section_ids($s) if basename($p) =~ /notes/; open my $fh, '>', $p or die "$p: $!"; print $fh $s; close $fh; }
# Section ids on notes headings, so other pages can link to one section
# (file.html#s3). Same rules as scripts/add_section_ids.py; keep them in step.
sub section_ids {
    my ($html) = @_;
    my %used = map { $_ => 1 } $html =~ /\sid="([^"]+)"/g;
    $html =~ s{<h2(\s[^>]*)?>(.*?)</h2>}{
        my ($attrs, $inner) = ($1 // '', $2);
        my $t = $inner =~ s/<[^>]+>//gr;
        $t =~ s/&nbsp;|\x{00a0}/ /g; $t =~ s/^\s+|\s+$//g;
        my $id = $t =~ /^(?:Section|Concept|Part)\s+(\d+)\b/i ? "s$1"
               : $t =~ /^Unit[ée]?\s+(\d+)\b/i ? "u$1"
               : $t =~ /^(\d+)\s*·/ ? "s$1"
               : $t =~ /^(?:Pre-Knowledge Check|Before we start)/i ? 'pre-check'
               : $t =~ /^(?:Unit Synthesis|Synthèse|Unit Check|Unit Wrap-Up|Put it all together)/i ? 'synthesis'
               : $t =~ /^(?:Vocabulary|Words to know|New Words in This Unit)\s*$/i ? 'vocab'
               : undef;
        ($attrs =~ /\sid=/ || !defined $id || $used{$id}++) ? "<h2$attrs>$inner</h2>" : qq{<h2 id="$id"$attrs>$inner</h2>};
    }gse;
    return $html;
}

sub esc {
    my ($s) = @_;
    $s =~ s/&(?![#a-zA-Z0-9]+;)/&amp;/g;
    $s =~ s/</&lt;/g; $s =~ s/>/&gt;/g;
    return $s;
}
sub unq { my ($s) = @_; $s =~ s/^"(.*)"$/$1/; return $s; }

sub front {
    my ($text) = @_;
    $text =~ s/\r\n/\n/g;
    $text =~ s/^---\n(.*?)\n---\n//s or die "missing front matter\n";
    my %m;
    for (split /\n/, $1) { $m{$1} = unq($2) if /^(\w+):\s*(.*?)\s*$/; }
    return (\%m, $text);
}

my $PILLS = 0;   # set per file by front matter "layout: pills"

# A handwriting-size blank (pills layout). $x undef: a ___ blank with no answer.
sub pill_blank {
    my ($x, $key, $end) = @_;
    my $long = defined $x && length($x) > 14;
    my $cls = 'pw' . ($long ? ($end ? ' pw-long pw-end' : ' pw-long') : '');
    return qq{<span class="$cls">} . ($key && defined $x ? '<span class="ak">' . esc($x) . '</span>' : '&nbsp;') . '</span>';
}

# Inline markdown. $key: 1 renders [[x]] as the answer, 0 as a blank.
sub inline {
    my ($s, $key) = @_;
    my @a;
    $s =~ s/\[\[(.+?)\]\]/push @a, $1; "\x{1}" . $#a . "\x{2}"/ge;
    $s = esc($s);
    $s =~ s{("\s*_{3,}\s*\.?")}{<span class="nw">$1</span>}g if $PILLS;   # quote marks stay with their blank
    $s =~ s/`([^`]+)`/<code>$1<\/code>/g;
    $s =~ s/\*\*(.+?)\*\*/<strong>$1<\/strong>/g;
    $s =~ s/(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])/<em>$1<\/em>/g;
    $s =~ s/_{3,}/$PILLS ? pill_blank(undef, $key, 0) : '<span class="b b-md">&nbsp;<\/span>'/ge;
    $s =~ s/☐/<span class="tick" aria-hidden="true"><\/span>/g;
    if ($PILLS) {
        # Punctuation that touches a short blank stays on its line.
        $s =~ s{\x{1}(\d+)\x{2}([.,;:!?]?)(?=((?:</\w+>)*\s*$)?)}{
            my ($x, $p, $end) = ($a[$1], $2, defined $3);
            my $b = pill_blank($x, $key, $end && $p eq '');
            $p ne '' && length($x) <= 14 ? qq{<span class="nw">$b$p</span>} : $b . $p
        }ge;
    }
    $s =~ s{\x{1}(\d+)\x{2}}{
        my $x = $a[$1];
        $key ? '<span class="ak">' . esc($x) . '</span>'
             : '<span class="b ' . (length($x) > 18 ? 'b-xl' : length($x) > 10 ? 'b-lg' : 'b-md') . '">&nbsp;</span>'
    }ge;
    return $s;
}

sub lines_html { my ($n, $cls) = @_; return '<div class="lines">' . join('', map { qq{<div class="$cls"></div>} } 1 .. $n) . '</div>'; }

# Split a body into blocks: ::: fences become [kind, arg, [lines]].
sub blocks_of {
    my (@lines) = @_;
    my @out;
    while (@lines) {
        my $l = shift @lines;
        if ($l =~ /^:::\s*(\w+)\s*(.*?)\s*$/) {
            my ($kind, $arg) = ($1, $2); my @in;
            while (@lines) { my $x = shift @lines; last if $x =~ /^:::\s*$/; push @in, $x; }
            push @out, [$kind, $arg, \@in];
        } else { push @out, $l; }
    }
    return @out;
}

sub table_html {
    my ($rows, $key) = @_;
    my @r = grep { $_ !~ /^\|\s*:?-{2,}/ } @$rows;
    my $html = $r[0] =~ /^\|\s*Text\s*\|/ ? '<table class="t t-read">' : '<table class="t">';
    my $first = 1;
    for my $row (@r) {
        my $x = $row; $x =~ s/^\|//; $x =~ s/\|\s*$//;
        my @cells = map { my $c = $_; $c =~ s/^\s+|\s+$//g; $c } split /\|/, $x, -1;
        if ($first && !grep { /\S/ } @cells) { $first = 0; $html .= '<tbody>'; next; }
        if ($first) { $html .= '<thead><tr>' . join('', map { '<th>' . inline($_, $key) . '</th>' } @cells) . '</tr></thead><tbody>'; $first = 0; next; }
        $html .= '<tr>' . join('', map {
            my $c = $_;
            if ($c eq '' || $c eq '(box)') { '<td class="wcell"></td>' }
            elsif (!$key && $c =~ /^\[\[[^\]]+\]\]$/ && length($c) > 16) { '<td class="wcell"></td>' }
            elsif ($c =~ /^\(box (\d+)\)$/) { '<td class="wcell" style="height:' . (12 * $1) . 'mm"></td>' }
            else { '<td>' . inline($c, $key) . '</td>' }
        } @cells) . '</tr>';
    }
    return $html . '</tbody></table>';
}

# Paragraphs, lists, tables, headings, special lines.
sub prose {
    my ($lines, $key) = @_;
    my (@out, @para, @items, $lk, @rows);
    my $flush = sub {
        if (@para) { push @out, '<p>' . inline(join(' ', @para), $key) . '</p>'; @para = (); }
        if (@items) { my $tag = $lk eq 'ol' ? 'ol' : 'ul'; push @out, "<$tag>" . join('', map { '<li>' . inline($_, $key) . '</li>' } @items) . "</$tag>"; @items = (); }
        if (@rows) { push @out, table_html([@rows], $key); @rows = (); }
    };
    for my $l (@$lines) {
        if ($l =~ /^\s*$/) { $flush->(); next; }
        if ($l =~ /^\|/) { if (@para || @items) { my @keep = @rows; @rows = (); $flush->(); @rows = @keep; } push @rows, $l; next; }
        if (@rows) { $flush->(); }
        if ($l =~ /^(#{2,4})\s+(.*)$/) { $flush->(); my $n = length $1; push @out, "<h$n>" . inline($2, $key) . "</h$n>"; next; }
        if ($l =~ /^---page---\s*$/) { $flush->(); push @out, '<div class="pb"></div>'; next; }
        if ($l =~ /^\(lines (\d+)\)\s*$/) { $flush->(); push @out, lines_html($1, 'ln'); next; }
        if ($l =~ /^\(write (\d+)\)\s*$/) { $flush->(); push @out, lines_html($1, 'wl'); next; }
        if ($l =~ /^\(box (\d+)\)\s*$/) { $flush->(); push @out, '<div class="sk" style="height:' . (12 * $1) . 'mm"></div>'; next; }
        if ($l =~ /^=>\s*(.*)$/) { $flush->(); push @out, '<p class="ans"><span class="ans-l">Answer</span> ' . inline($1, 1) . '</p>' if $key; next; }
        if ($l =~ /^\s*[-*]\s+(.*)$/) { if (@para || ($lk // '') ne 'ul') { $flush->(); } $lk = 'ul'; push @items, $1; next; }
        if ($l =~ /^\s*\d+[.)]\s+(.*)$/) { if (@para || ($lk // '') ne 'ol') { $flush->(); } $lk = 'ol'; push @items, $1; next; }
        if (@items) { $flush->(); }
        push @para, $l;
    }
    $flush->();
    return join "\n", @out;
}

sub box { my ($cls, $label, $inner) = @_; return qq{<div class="box $cls">} . ($label ne '' ? qq{<div class="lbl">$label</div>} : '') . $inner . '</div>'; }

sub art_svg {
    my ($name) = @_;
    return undef unless $name =~ /^[\w-]+$/;
    my $p = File::Spec->catfile($ROOT, 'worksheets', 'grade-5-ela', '_visuals', 'art', "$name.svg");
    return undef unless -f $p;
    my $h = slurp($p); $h =~ s/^<\?xml.*?\?>\s*//s; $h =~ s/\s+$//;
    return $h;
}

# Blocks that only exist in the pills layout (and myth, restyled there).
sub pills_block {
    my ($kind, $arg, $in, $key, $m) = @_;
    my @l = grep { /\S/ } @$in;
    if ($kind eq 'goal') {
        return '<div class="goal"><div class="goal-t">' . join(' ', map { inline($_, $key) } @l) . '</div>'
            . ($arg ne '' ? '<div class="codes">' . esc($arg) . '</div>' : '') . '</div>';
    }
    if ($kind eq 'pills') {
        my $n = $arg =~ /^([123])$/ ? $1 : 1;
        my $cards = join '', map {
            my ($icon, @f) = map { my $x = $_; $x =~ s/^\s+|\s+$//g; $x } split /\|/, $_;
            my $svg = art_svg("$icon-icon") // art_svg($icon);
            my $ic = defined $svg ? qq{<span class="ic">$svg</span>} : '<span class="badge">' . esc($icon) . '</span>';
            my $title = @f > 1 ? '<div class="pt">' . inline(shift @f, $key) . '</div>' : '';
            qq{<div class="pill} . ($title eq '' ? ' bare' : '') . qq{">$ic$title<div class="pbody">} . join('', map { '<div>' . inline($_, $key) . '</div>' } @f) . '</div></div>'
        } @l;
        return qq{<div class="pills c$n">$cards</div>};
    }
    if ($kind eq 'art') {
        my $svg = art_svg($arg) // die "no art/$arg.svg\n";
        return qq{<figure class="art">$svg<figcaption>} . join(' ', map { inline($_, $key) } @l) . '</figcaption></figure>';
    }
    if ($kind eq 'tip') {
        return '<div class="tip"><div class="rl"><span class="ic">' . art_svg('bulb') . '</span>' . inline($arg ne '' ? $arg : 'Tip', $key) . '</div>' . prose($in, $key) . '</div>';
    }
    if ($kind eq 'myth') {
        my $rows = join '', map {
            /^(WRONG|RIGHT):\s*(.*)$/ ? '<p class="my-' . lc($1) . '"><span class="mark">' . ($1 eq 'WRONG' ? '✗' : '✓') . '</span><span>' . inline($2, $key) . '</span></p>' : ''
        } @l;
        return qq{<div class="oops"><div class="rl">Watch out!</div>$rows</div>};
    }
    if ($kind eq 'try') {
        # In the key the answer sits in the space the writing lines took.
        my (@q, @a, @s, $n);
        for (@$in) {
            if (/^\(lines (\d+)\)\s*$/ && $key) { $n = $1; next; }
            if (/^=>\s*(.*)$/) { push @a, $1 if $key; next; }
            if (/^START:\s*(.*)$/) { push @s, $1; next; }
            push @q, $_;
        }
        # The starter box sits between the question and the writing space.
        my $starter = '';
        if (@s) {
            my $i = 0; $i++ while $i < @q && $q[$i] !~ /^\((?:lines|box)/;
            my @space = splice @q, $i;
            $starter = '<div class="starter"><span class="st-l">Sentence starter</span>' . join('', map { '<p>' . inline($_, $key) . '</p>' } @s) . '</div>'
                . prose([@space], $key);
        }
        my $ans = @a ? '<div class="tryans" style="min-height:' . (12 * ($n // 1)) . 'mm">' . join('', map { '<p class="ans"><span class="ans-l">Answer</span> ' . inline($_, 1) . '</p>' } @a) . '</div>' : '';
        return '<div class="try"><div class="try-h"><span class="ic">' . art_svg('pencil') . '</span>Your turn</div>' . prose([@q], $key) . $starter . $ans . '</div>';
    }
    return undef;
}

# One ---page--- section: heading and goal, main column + side rail, try.
sub pills_body {
    my ($key, $m, @lines) = @_;
    my @pages = ([]);
    for (@lines) { if (/^---page---\s*$/) { push @pages, []; } else { push @{ $pages[-1] }, $_; } }
    my @out;
    for my $pg (@pages) {
        my (@head, @main, @rail, @try, @buf);
        my $flush = sub { if (grep { /\S/ } @buf) { push @main, prose([@buf], $key); } @buf = (); };
        for my $b (blocks_of(@$pg)) {
            if (ref $b) {
                $flush->();
                my $k = $b->[0];
                my $h = render_block(@$b, $key, $m);
                if    ($k eq 'goal') { push @head, $h; }
                elsif ($k =~ /^(art|tip|myth)$/) { push @rail, $h; }
                elsif ($k eq 'try') { push @try, $h; }
                else { push @main, $h; }
            }
            elsif ($b =~ /^##\s/) { push @head, prose([$b], $key); }
            else { push @buf, $b; }
        }
        $flush->();
        push @out, qq{<section class="sec">\n} . join("\n", @head)
            . qq{\n<div class="cols"><div class="main">\n} . join("\n", @main)
            . qq{\n</div><aside class="rail">\n} . join("\n", @rail)
            . qq{\n</aside></div>\n} . join("\n", @try) . "\n</section>";
    }
    return join "\n", @out;
}

sub render_block {
    my ($kind, $arg, $in, $key, $m) = @_;
    if ($PILLS) { my $h = pills_block($kind, $arg, $in, $key, $m); return $h if defined $h; }
    my $tg = ($m->{kind} // '') eq 'teacherguide';
    if ($kind eq 'passage') {
        my ($title, $by) = map { my $x = $_ // ''; $x =~ s/^\s+|\s+$//g; $x } split /\|/, $arg, 2;
        my (@paras, @cur);
        for (@$in) { if (/^\s*$/) { push @paras, join(' ', @cur) if @cur; @cur = (); } else { push @cur, $_; } }
        push @paras, join(' ', @cur) if @cur;
        my $n = 0;
        # ### lines are subheadings and > lines are sidebars; neither is numbered.
        my $body = join '', map {
            /^###\s+(.*)$/ ? '<h4 class="psub">' . inline($1, $key) . '</h4>'
            : /^>\s*(.*)$/ ? '<aside class="side">' . inline($1, $key) . '</aside>'
            : do { $n++; qq{<p><span class="pn">$n</span>} . inline($_, $key) . '</p>' }
        } @paras;
        return '<article class="passage"><h3 class="ptitle">' . inline($title, $key) . '</h3>' . ($by ne '' ? '<div class="pby">' . inline($by, $key) . '</div>' : '') . $body . '</article>';
    }
    if ($kind eq 'poem') {
        # Line breaks kept; blank lines separate stanzas, which are numbered.
        # A line starting with two spaces is indented.
        my ($title, $by) = map { my $x = $_ // ''; $x =~ s/^\s+|\s+$//g; $x } split /\|/, $arg, 2;
        my (@st, @cur);
        for (@$in) { if (/^\s*$/) { push @st, [@cur] if @cur; @cur = (); } else { push @cur, $_; } }
        push @st, [@cur] if @cur;
        my $n = 0;
        my $body = join '', map {
            $n++;
            '<div class="stanza"><span class="sn">' . $n . '</span>' . join('', map {
                my $l = $_; my $ind = $l =~ s/^\s{2,}//;
                '<div class="pl' . ($ind ? ' ind' : '') . '">' . inline($l, $key) . '</div>'
            } @$_) . '</div>'
        } @st;
        return '<article class="poem"><h3 class="ptitle">' . inline($title, $key) . '</h3>' . ($by ne '' ? '<div class="pby">' . inline($by, $key) . '</div>' : '') . $body . '</article>';
    }
    if ($kind eq 'script') {
        my $body = '';
        for (@$in) {
            next if /^\s*$/;
            if (/^\((.*)\)\s*$/) { $body .= '<p class="sd">' . inline($1, $key) . '</p>'; next; }
            if (/^([A-ZÀ-Þ][A-ZÀ-Þ0-9 .'’-]*?):\s*(.*)$/) { $body .= '<p class="sl"><span class="sp">' . esc($1) . '</span>' . inline($2, $key) . '</p>'; next; }
            $body .= '<p>' . inline($_, $key) . '</p>';
        }
        return '<article class="script"><h3 class="ptitle">' . inline($arg, $key) . '</h3>' . $body . '</article>';
    }
    if ($kind eq 'strategy') {
        my $rows = join '', map {
            /^\*\*(.+?)\*\*\s*(.*)$/ ? '<div class="mn"><span class="mk">' . esc($1) . '</span><span>' . inline($2, $key) . '</span></div>' : ($_ =~ /\S/ ? '<p>' . inline($_, $key) . '</p>' : '')
        } @$in;
        return box('b-strategy', inline($arg, $key), $rows);
    }
    if ($kind eq 'myth') {
        my %lab = (WRONG => 'Watch out', WHY => 'Why it happens', RIGHT => 'Instead');
        my $rows = join '', map { /^(WRONG|WHY|RIGHT):\s*(.*)$/ ? qq{<p class="my-\L$1\E"><span class="ml">$lab{$1}</span> } . inline($2, $key) . '</p>' : '' } @$in;
        return box('b-myth', '', $rows);
    }
    if ($kind eq 'wordbank') {
        return '<div class="wb"><span class="wb-l">Word box</span>' . join('', map { '<span class="chip">' . inline($_, $key) . '</span>' } grep { /\S/ } @$in) . '</div>';
    }
    if ($kind eq 'words') {
        my $cards = '';
        for (grep { /\S/ } @$in) {
            my ($t, $mean, $ex, $non) = map { my $x = $_ // ''; $x =~ s/^\s+|\s+$//g; $x } split /\|/, $_;
            $cards .= '<div class="wcard"><div class="wt">' . inline($t, $key) . '</div>'
                . '<div class="wr"><span>Means</span>' . ($mean eq '' ? '<span class="wline"></span>' : inline($mean, $key)) . '</div>'
                . '<div class="wr"><span>Example</span>' . ($ex eq '' ? '<span class="wline"></span>' : inline($ex, $key)) . '</div>'
                . '<div class="wr"><span>Not an example</span>' . ($non eq '' ? '<span class="wline"></span>' : inline($non, $key)) . '</div></div>';
        }
        return qq{<div class="wcards">$cards</div>};
    }
    if ($kind eq 'check') {
        my $rows = join '', map { '<tr><td>' . inline($_, $key) . '</td><td class="yn"><span class="tick"></span> Yes</td><td class="yn"><span class="tick"></span> Not yet</td></tr>' } grep { /\S/ } @$in;
        return box('b-check', $arg ne '' ? inline($arg, $key) : 'Check yourself', qq{<table class="ck">$rows</table>});
    }
    if ($kind eq 'teacher' || $kind eq 'fade') {
        return '' unless $key || $tg;
        my $label = $kind eq 'fade' ? 'How this support fades' : ($arg ne '' ? inline($arg, 1) : 'For the teacher');
        return box('b-teacher', $label, prose($in, 1));
    }
    if ($kind eq 'pair') {
        my (@l, @r, $side);
        for (@$in) { if (/^\|\|\|\s*$/) { $side = 1; next; } $side ? push(@r, $_) : push(@l, $_); }
        return '<div class="pair"><div class="pmain">' . inner($key, $m, @l) . '</div><aside class="psup">' . inner($key, $m, @r) . '</aside></div>';
    }
    if ($kind eq 'support') { return '<aside class="psup solo">' . inner($key, $m, @$in) . '</aside>'; }
    if ($kind eq 'card') {
        return '<section class="card"><div class="card-h">' . inline($arg, $key) . '</div>' . inner($key, $m, @$in) . '</section>';
    }
    if ($kind eq 'lesson') {
        my ($n, $title, $codes) = map { my $x = $_ // ''; $x =~ s/^\s+|\s+$//g; $x } split /\|/, $arg, 3;
        my $body = '';
        my @buf;
        my $flush = sub { if (@buf) { $body .= prose([@buf], 1); @buf = (); } };
        for (@$in) {
            if (/^([A-Z][A-Z &]+):\s*(.*)$/) { $flush->(); $body .= '<p class="ll"><span class="lk">' . esc(ucfirst lc $1) . '</span>' . inline($2, 1) . '</p>'; next; }
            push @buf, $_;
        }
        $flush->();
        return '<section class="lesson"><div class="lesson-h"><span class="lnum">' . esc($n) . '</span><span class="ltitle">' . inline($title, 1) . '</span>' . ($codes ne '' ? '<span class="lcodes">' . esc($codes) . '</span>' : '') . '</div>' . $body . '</section>';
    }
    if ($kind eq 'visual') {
        my $p = File::Spec->catfile($ROOT, 'worksheets', 'grade-5-ela', '_visuals', "$arg.html");
        my $h = slurp($p); $h =~ s/^<!--.*?-->\n//s;
        return $h;
    }
    if ($kind eq 'flow') {
        # A labelled diagram as boxes and arrows: one "Label | small note" per line.
        my @steps = grep { /\S/ } @$in;
        my $h = '<div class="flow">' . join('<span class="arrow" aria-hidden="true">→</span>', map {
            my ($lab, $sub) = map { my $x = $_ // ''; $x =~ s/^\s+|\s+$//g; $x } split /\|/, $_, 2;
            '<div class="fstep"><div class="flab">' . inline($lab, $key) . '</div>' . ($sub ne '' ? '<div class="fsub">' . inline($sub, $key) . '</div>' : '') . '</div>'
        } @steps) . '</div>';
        return '<figure class="fig">' . $h . ($arg ne '' ? '<figcaption>' . inline($arg, $key) . '</figcaption>' : '') . '</figure>';
    }
    if ($kind eq 'graph') {
        my (@x, @y);
        for (@$in) { @x = split /\s*,\s*/, $1 if /^x:\s*(.*)$/; @y = split /\s*,\s*/, $1 if /^y:\s*(.*)$/; }
        my $h = '<table class="graph"><tbody>';
        for my $yv (@y) { $h .= '<tr><th>' . esc($yv) . '</th>' . join('', map { '<td></td>' } @x) . '</tr>'; }
        $h .= '<tr class="gx"><th></th>' . join('', map { '<th>' . esc($_) . '</th>' } @x) . '</tr></tbody></table>';
        return box('b-graph', inline($arg, $key), $h);
    }
    my %cls = (example => 'b-example', model => 'b-model', frame => 'b-frame', talk => 'b-talk', note => 'b-note');
    my %def = (example => 'Watch me', model => 'From the mentor text', frame => 'Sentence starters', talk => 'Talk moves', note => '');
    my $c = $cls{$kind} // 'b-note';
    return box($c, $arg ne '' ? inline($arg, $key) : ($def{$kind} // ''), inner($key, $m, @$in));
}

sub inner {
    my ($key, $m, @lines) = @_;
    my (@out, @buf);
    for my $b (blocks_of(@lines)) {
        if (ref $b) { push @out, prose([@buf], $key) if @buf; @buf = (); push @out, render_block(@$b, $key, $m); }
        else { push @buf, $b; }
    }
    push @out, prose([@buf], $key) if @buf;
    return join "\n", @out;
}

my $CSS = <<'CSS';
  @font-face { font-family: 'Atkinson Hyperlegible Next'; font-style: normal; font-weight: 200 800; font-display: swap; src: url('../../fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2') format('woff2-variations'); }
  @font-face { font-family: 'Atkinson Hyperlegible Next'; font-style: italic; font-weight: 200 800; font-display: swap; src: url('../../fonts/atkinson-hyperlegible-next-latin-wght-italic.woff2') format('woff2-variations'); }
  @font-face { font-family: 'Fraunces'; font-style: normal; font-weight: 100 900; font-display: swap; src: url('../../fonts/fraunces-latin-wght-normal.woff2') format('woff2-variations'); }
  :root {
    --acc: {{ACC}}; --acc-dark: {{ACC_DARK}}; --acc-soft: {{ACC_SOFT}}; --acc-mid: {{ACC_MID}};
    --ink: #1f1d1a; --ink2: #3f3b35; --muted: #6b665d; --rule: #c9c4b9; --paper: #faf9f6; --line: #b8b2a7;
    --font-body: 'Atkinson Hyperlegible Next', system-ui, -apple-system, 'Segoe UI', sans-serif;
    --font-display: 'Fraunces', Georgia, 'Times New Roman', serif;
  }
  *, *::before, *::after { box-sizing: border-box; }
  html { -webkit-text-size-adjust: 100%; }
  body { margin: 0; background: #efece5; color: var(--ink); font-family: var(--font-body); font-size: 11.5pt; line-height: 1.55; font-kerning: normal; }
  .page { max-width: 820px; margin: 0 auto; background: #fff; padding: 34px 44px 56px; }
  @media (max-width: 640px) { .page { padding: 20px 16px 40px; } }
  h1, h2, h3, h4 { font-family: var(--font-display); color: var(--ink); line-height: 1.2; text-wrap: balance; }
  h1 { font-size: 23pt; font-weight: 650; margin: 2px 0 2px; }
  h2 { font-size: 15pt; font-weight: 650; margin: 26px 0 8px; padding-bottom: 4px; border-bottom: 2.5px solid var(--acc-mid); color: var(--acc-dark); break-after: avoid; }
  h3 { font-size: 12.5pt; font-weight: 650; margin: 16px 0 6px; break-after: avoid; }
  h4 { font-family: var(--font-body); font-size: 10.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--muted); margin: 14px 0 4px; }
  p { margin: 0 0 8px; text-wrap: pretty; }
  ul, ol { margin: 4px 0 10px 24px; padding: 0; }
  li { margin-bottom: 4px; }
  .hdr { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; border-left: 6px solid var(--acc); background: var(--acc-soft); padding: 12px 18px; border-radius: 0 10px 10px 0; margin-bottom: 14px; }
  .hdr .course { font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .09em; color: var(--acc-dark); }
  .hdr .sub { color: var(--ink2); font-size: 10.5pt; }
  .ed { font-size: 8.5pt; color: var(--muted); white-space: nowrap; border: 1px solid var(--rule); border-radius: 999px; padding: 2px 9px; background: #fff; }
  .keyband { background: #ecfdf3; border: 1.5px solid #86c79e; color: #14532d; border-radius: 8px; padding: 7px 12px; font-weight: 700; font-size: 10pt; margin-bottom: 12px; }
  .namerow { display: flex; gap: 22px; font-size: 10.5pt; color: var(--muted); margin: 4px 0 16px; }
  .namerow span { display: flex; flex: 1; gap: 8px; align-items: baseline; }
  .namerow span::after { content: ''; flex: 1; border-bottom: 1.5px solid var(--ink2); }
  .namerow span.short { flex: 0 0 34%; }
  .b { display: inline-block; border-bottom: 1.6px solid var(--ink2); vertical-align: -2px; height: 1.5em; }
  .b-md { width: 92px; } .b-lg { width: 150px; } .b-xl { width: 230px; }
  .ak { color: #166534; font-weight: 700; border-bottom: 2px solid #86c79e; padding: 0 3px; }
  .ans { background: #f0fbf4; border-left: 4px solid #4ea56c; padding: 5px 10px; border-radius: 0 6px 6px 0; font-size: 10.5pt; }
  .ans-l { font-size: 8pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: #166534; margin-right: 4px; }
  .tick { display: inline-block; width: .95em; height: .95em; border: 1.5px solid var(--ink2); border-radius: 3px; vertical-align: -2px; margin-right: 2px; }
  .lines { margin: 4px 0 12px; }
  .ln { height: 12mm; border-bottom: 1.2px solid var(--line); }
  .wl { height: 13mm; border-bottom: 1.2px solid var(--line); }
  .sk { border: 1.5px dashed var(--line); border-radius: 8px; margin: 6px 0 12px; }
  .pb { break-after: page; height: 0; }
  table.t { width: 100%; border-collapse: collapse; margin: 6px 0 14px; font-size: 10.5pt; break-inside: auto; }
  table.t th { background: var(--acc-soft); color: var(--acc-dark); text-align: left; font-weight: 700; padding: 6px 8px; border: 1px solid var(--rule); }
  table.t td { padding: 6px 8px; border: 1px solid var(--rule); vertical-align: top; }
  table.t td.wcell { height: 26mm; min-width: 170px; --rule-gap: 12mm;
    background-image: repeating-linear-gradient(to bottom, transparent 0, transparent calc(var(--rule-gap) - 1px), var(--line) calc(var(--rule-gap) - 1px), var(--line) var(--rule-gap));
    background-position: 0 0; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  table.t td .b-md { width: 52px; } table.t td .b-lg { width: 96px; } table.t td .b-xl { width: 150px; }
  table.t tr { break-inside: avoid; }
  table.t-read td { font-family: Georgia, 'Times New Roman', serif; font-size: 12.5pt; line-height: 1.6; }
  code { font-family: Consolas, 'Courier New', monospace; font-size: .9em; background: #f4f2ed; border-radius: 4px; padding: 0 4px; }
  .box { border-radius: 10px; padding: 10px 14px; margin: 10px 0 14px; break-inside: avoid; border: 1.5px solid var(--rule); background: var(--paper); }
  .box .lbl { font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; margin-bottom: 5px; color: var(--muted); }
  .box > :last-child { margin-bottom: 0; }
  .b-strategy { border: 2px solid var(--acc); background: var(--acc-soft); }
  .b-strategy .lbl { color: var(--acc-dark); }
  .mn { display: flex; gap: 12px; align-items: baseline; padding: 3px 0; }
  .mk { font-family: var(--font-display); font-weight: 800; font-size: 15pt; color: var(--acc-dark); min-width: 2.6em; }
  .b-example { border-color: #9cb8d9; background: #f2f6fb; } .b-example .lbl { color: #2f5d8a; }
  .b-model { border-left: 5px solid var(--acc); border-radius: 0 10px 10px 0; background: #fff; font-family: Georgia, 'Times New Roman', serif; font-size: 11.5pt; }
  .b-model .lbl { font-family: var(--font-body); }
  .b-frame { border-style: dashed; border-color: #b9a46a; background: #fffbef; } .b-frame .lbl { color: #7a5f12; }
  .b-talk { border-color: #8fbfb5; background: #f1f8f6; } .b-talk .lbl { color: #24675a; }
  .b-note { background: #fff; }
  .b-check { border-color: #93c5a4; background: #f3faf5; } .b-check .lbl { color: #22663a; }
  .b-teacher { border-color: #e2b354; background: #fffaeb; } .b-teacher .lbl { color: #8a5a00; }
  .b-graph { background: #fff; }
  .b-myth { border-color: #e7a5a5; background: #fff6f5; }
  .b-myth p { margin-bottom: 4px; }
  .ml { font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; margin-right: 6px; }
  .my-wrong .ml { color: #a12d2d; } .my-why .ml { color: #8a5a00; } .my-right .ml { color: #22663a; }
  table.ck { width: 100%; border-collapse: collapse; font-size: 10.5pt; }
  table.ck td { padding: 4px 4px; border-bottom: 1px dotted var(--rule); }
  table.ck td.yn { width: 76px; white-space: nowrap; color: var(--ink2); }
  .wb { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; margin: 8px 0 12px; padding: 8px 10px; border: 1.5px dashed var(--line); border-radius: 10px; }
  .wb-l { font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .07em; color: var(--muted); margin-right: 4px; }
  .chip { background: var(--acc-soft); border: 1px solid var(--acc-mid); border-radius: 999px; padding: 1px 10px; font-size: 10.5pt; }
  .wcards { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin: 8px 0 14px; }
  @media (max-width: 640px) { .wcards { grid-template-columns: 1fr; } }
  .wcard { border: 1.5px solid var(--rule); border-radius: 10px; padding: 8px 12px; break-inside: avoid; }
  .wt { font-family: var(--font-display); font-weight: 700; font-size: 13pt; color: var(--acc-dark); margin-bottom: 4px; }
  .wr { display: flex; gap: 8px; font-size: 10.5pt; padding: 3px 0; align-items: baseline; }
  .wr > span:first-child { flex: 0 0 92px; font-size: 8.5pt; font-weight: 700; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
  .wline { flex: 1; border-bottom: 1.2px solid var(--line); min-height: 11mm; }
  .passage, .script { font-family: Georgia, 'Times New Roman', serif; font-size: 12.5pt; line-height: 1.75; margin: 10px 0 20px; }
  .ptitle { font-family: var(--font-display); font-size: 16pt; margin: 6px 0 2px; color: var(--acc-dark); }
  .pby { font-family: var(--font-body); font-size: 9.5pt; color: var(--muted); margin-bottom: 10px; }
  .passage p { position: relative; padding-left: 34px; margin-bottom: 10px; }
  .pn { position: absolute; left: 0; top: .2em; font-family: var(--font-body); font-size: 8.5pt; font-weight: 700; color: var(--acc-dark); background: var(--acc-soft); border-radius: 4px; padding: 0 5px; line-height: 1.6; }
  .poem { font-family: Georgia, 'Times New Roman', serif; font-size: 13pt; line-height: 1.7; margin: 10px 0 22px; break-inside: avoid; }
  .stanza { position: relative; padding-left: 34px; margin-bottom: 14px; }
  .sn { position: absolute; left: 0; top: .25em; font-family: var(--font-body); font-size: 8.5pt; font-weight: 700; color: var(--acc-dark); background: var(--acc-soft); border-radius: 4px; padding: 0 5px; line-height: 1.6; }
  .pl.ind { padding-left: 1.6em; }
  body.ed-c .poem { font-size: 14.5pt; line-height: 2; }
  .psub { font-family: var(--font-display); font-size: 13pt; font-weight: 700; color: var(--ink); margin: 14px 0 6px; text-transform: none; letter-spacing: 0; }
  .side { font-family: var(--font-body); font-size: 10.5pt; line-height: 1.5; border: 1.5px solid var(--acc-mid); background: var(--acc-soft); border-radius: 10px; padding: 8px 12px; margin: 8px 0 12px; break-inside: avoid; }
  .fig { margin: 10px 0 16px; break-inside: avoid; }
  .flow { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  .fstep { border: 1.5px solid var(--acc); border-radius: 10px; padding: 6px 10px; background: #fff; text-align: center; min-width: 86px; }
  .flab { font-weight: 700; font-size: 10.5pt; color: var(--acc-dark); }
  .fsub { font-size: 9pt; color: var(--ink2); }
  .arrow { font-size: 16pt; color: var(--acc); font-weight: 700; }
  .fig figcaption { font-size: 9.5pt; color: var(--muted); font-style: italic; margin-top: 6px; }
  .script p { margin-bottom: 6px; }
  .script .sl { padding-left: 120px; text-indent: -120px; }
  .script .sp { display: inline-block; width: 120px; text-indent: 0; font-family: var(--font-body); font-weight: 700; font-size: 10pt; letter-spacing: .04em; color: var(--acc-dark); }
  .script .sd { font-style: italic; color: var(--muted); padding-left: 120px; }
  @media (max-width: 640px) { .script .sl { padding-left: 0; text-indent: 0; } .script .sp { display: block; width: auto; } .script .sd { padding-left: 0; } }
  .pair { display: grid; grid-template-columns: 7fr 3fr; gap: 16px; margin: 6px 0 12px; align-items: start; }
  @media (max-width: 640px) { .pair { grid-template-columns: 1fr; } }
  .psup { border: 1.5px solid var(--acc-mid); background: var(--acc-soft); border-radius: 10px; padding: 10px 12px; font-size: 10.5pt; }
  .psup.solo { margin: 8px 0 12px; }
  .psup p { margin-bottom: 6px; }
  .card { border: 2px dashed var(--line); border-radius: 12px; padding: 12px 16px 6px; margin: 0 0 18px; break-inside: avoid; }
  .card-h { font-family: var(--font-display); font-weight: 700; font-size: 13pt; color: var(--acc-dark); margin-bottom: 6px; }
  .lesson { border: 1.5px solid var(--rule); border-radius: 10px; padding: 10px 14px; margin: 10px 0 14px; break-inside: avoid; }
  .lesson-h { display: flex; gap: 10px; align-items: baseline; flex-wrap: wrap; border-bottom: 1px solid var(--rule); padding-bottom: 6px; margin-bottom: 8px; }
  .lnum { font-family: var(--font-display); font-weight: 800; color: #fff; background: var(--acc); border-radius: 6px; padding: 0 8px; font-size: 11pt; }
  .ltitle { font-weight: 700; font-size: 12pt; flex: 1; }
  .lcodes { font-size: 8.5pt; color: var(--muted); font-weight: 700; letter-spacing: .04em; }
  .ll { display: flex; gap: 10px; margin-bottom: 5px; font-size: 10.5pt; }
  .lk { flex: 0 0 74px; font-size: 8pt; font-weight: 700; text-transform: uppercase; letter-spacing: .06em; color: var(--acc-dark); padding-top: 3px; }
  table.graph { border-collapse: collapse; margin: 4px 0; font-size: 9pt; }
  table.graph th { color: var(--muted); font-weight: 700; padding: 0 6px; text-align: right; }
  table.graph td { width: 46px; height: 9mm; border: 1px solid var(--rule); }
  table.graph tr.gx th { text-align: center; padding-top: 4px; }
  .foot { margin-top: 30px; padding-top: 8px; border-top: 1px solid var(--rule); font-size: 8.5pt; color: var(--muted); display: flex; justify-content: space-between; gap: 12px; }
  /* compact: yes — a one-page handout */
  body.compact { font-size: 10pt; line-height: 1.45; }
  body.compact .page { padding: 18px 26px 20px; }
  body.compact .hdr { padding: 8px 14px; margin-bottom: 8px; }
  body.compact h1 { font-size: 17pt; }
  body.compact h2 { font-size: 11pt; margin: 10px 0 4px; padding-bottom: 2px; }
  body.compact p { margin-bottom: 4px; }
  body.compact ul { margin: 2px 0 4px 18px; } body.compact li { margin-bottom: 1px; }
  body.compact table.t { font-size: 9.2pt; margin: 4px 0 6px; }
  body.compact table.t th, body.compact table.t td { padding: 3px 5px; }
  body.compact .box { padding: 6px 10px; margin: 6px 0; }
  body.compact .foot { margin-top: 8px; padding-top: 4px; }
  @media print { body.compact { font-size: 9.5pt; line-height: 1.4; } body.compact table.t { font-size: 9pt; } }
  body.ed-c { font-size: 13.5pt; line-height: 2; }
  body.ed-c p, body.ed-c li { margin-bottom: 12px; }
  body.ed-c .passage { font-size: 14pt; line-height: 2.1; }
  body.ed-c .ln { height: 15mm; } body.ed-c .wl { height: 16mm; } body.ed-c table.t td.wcell { height: 32mm; --rule-gap: 15mm; }
  body.ed-c h2 { margin-top: 34px; }
  body.ed-c table.t { font-size: 12.5pt; } body.ed-c .psup { font-size: 12pt; }
  body.ed-c .box { padding: 12px 16px; }
  @page { size: letter; margin: 13mm 12mm 14mm; }
  @media print {
    body { background: #fff; }
    .page { max-width: none; padding: 0; }
    a { color: inherit; text-decoration: none; }
    .box, .card, .lesson, .wcard { break-inside: avoid; }
  }
CSS

# Added after $CSS only for layout: pills.
my $PILLS_CSS = <<'CSS';
  body.pills { font-size: 13pt; line-height: 1.45; }
  body.pills .page { max-width: 860px; }
  body.pills .hdr { background: none; padding: 0 0 0 14px; margin-bottom: 10px; border-radius: 0; }
  body.pills h1 { font-size: 20pt; }
  body.pills .namerow { margin: 0 0 6px; }
  body.pills .keyband { padding: 4px 10px; margin-bottom: 6px; font-size: 9.5pt; }
  body.pills h2 { font-size: 19pt; border: 0; margin: 8px 0 6px; padding: 0; }
  .sec ~ .sec { margin-top: 44px; border-top: 1px solid var(--rule); padding-top: 24px; }
  .goal { display: flex; justify-content: space-between; align-items: baseline; gap: 12px; background: var(--acc-soft); border-radius: 999px; padding: 6px 18px; margin: 0 0 12px; }
  .goal-t { font-weight: 700; color: var(--acc-dark); }
  .codes { font-size: 8pt; color: var(--muted); white-space: nowrap; }
  .cols { display: grid; grid-template-columns: minmax(0, 7fr) minmax(0, 3fr); gap: 22px; align-items: start; }
  .main > :first-child, .rail > :first-child { margin-top: 0; }
  body.pills .main h3 { font-size: 13.5pt; margin: 12px 0 6px; color: var(--acc-dark); }
  .pills { display: grid; gap: 8px; margin: 6px 0 10px; }
  .pills.c1 { grid-template-columns: minmax(0, 1fr); }
  .pills.c2 { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  .pills.c3 { grid-template-columns: repeat(3, minmax(0, 1fr)); }
  .pill { border: 1.5px solid #ddd7cc; border-radius: 18px; padding: 8px 12px; break-inside: avoid; }
  .pill .ic svg { display: block; width: 34px; height: 34px; }
  .badge { display: inline-flex; align-items: center; justify-content: center; min-width: 30px; height: 30px; padding: 0 8px; border-radius: 999px; background: var(--acc-soft); color: var(--acc-dark); font-weight: 800; font-size: 11.5pt; }
  .pt { font-weight: 750; line-height: 1.25; }
  .pbody > div + div { margin-top: 2px; }
  .c2 .pill { display: grid; grid-template-columns: auto minmax(0, 1fr); column-gap: 9px; row-gap: 4px; align-items: center; align-content: start; }
  .c2 .pill .pbody { grid-column: 1 / -1; }
  .c3 .pill { text-align: center; padding: 8px 8px; }
  .c3 .pill .ic svg { margin: 0 auto 2px; }
  .c1 .pill { display: grid; grid-template-columns: 52px minmax(0, 1fr); column-gap: 10px; align-items: center; }
  .c1 .pill > .ic, .c1 .pill > .badge { grid-column: 1; grid-row: 1 / span 2; justify-self: center; }
  .c1 .pill > .pt, .c1 .pill > .pbody { grid-column: 2; }
  .c1 .pill.bare { padding-top: 5px; padding-bottom: 5px; }
  .c1 .pill.bare > .ic, .c1 .pill.bare > .badge { grid-row: 1; }
  /* Writing blanks: Grade 5 handwriting. */
  .pw { display: inline-block; width: 52mm; max-width: 100%; height: 11mm; border-bottom: 1.6px solid var(--ink2); vertical-align: bottom; text-align: center; line-height: 1; padding-top: 5.5mm; white-space: nowrap; font-style: normal; }
  .pw .ak { border: 0; line-height: 1; }
  .nw { white-space: nowrap; }
  .nw .pw { max-width: calc(100% - .5em); }
  .pw-long { width: 68mm; }
  .pw-long.pw-end { display: block; width: 100%; }
  .pill .pw-long { display: block; width: 100%; white-space: normal; }
  .pill .pw-long .ak { line-height: 1.1; }
  .b-frame .pw { width: 55mm; }
  .b-frame p .pw:only-of-type { width: 90mm; }
  body.pills .box { margin: 8px 0 10px; }
  body.pills .b-model { background: none; border-color: var(--acc-mid); border-width: 0 0 0 4px; border-radius: 0; font-size: 12.5pt; }
  body.pills .b-frame { border-radius: 18px; }
  body.pills .b-frame p { margin-bottom: 2px; }
  /* Side rail: callouts, outside the main text. */
  .rail { display: flex; flex-direction: column; gap: 14px; font-size: 11.5pt; line-height: 1.4; }
  .rail p { margin: 0 0 6px; }
  .rail p:last-child { margin-bottom: 0; }
  .art { margin: 0; text-align: center; break-inside: avoid; }
  .art svg { display: block; width: 100%; height: auto; }
  .art figcaption { font-size: 9.5pt; color: var(--muted); margin-top: 3px; }
  .tip, .oops { border-radius: 14px; padding: 9px 12px; break-inside: avoid; }
  .tip { background: #eef5fc; border-left: 5px solid #5b8fc4; }
  .oops { background: #fff3ea; border: 2px dashed #d9773a; }
  .rl { display: flex; align-items: center; gap: 6px; font-weight: 800; margin-bottom: 5px; }
  .tip .rl { color: #2f5d8a; }
  .tip .rl svg { display: block; width: 26px; height: 26px; }
  .oops .rl { color: #a8461a; font-size: 13pt; }
  .oops p { display: flex; gap: 7px; }
  .mark { font-weight: 800; }
  .oops .my-wrong .mark { color: #a12d2d; } .oops .my-right .mark { color: #22663a; }
  .try { margin-top: 14px; border-top: 2px solid var(--acc-mid); padding-top: 8px; break-inside: avoid; }
  .try-h { display: flex; align-items: center; gap: 8px; font-family: var(--font-display); font-weight: 700; font-size: 14.5pt; color: var(--acc-dark); margin-bottom: 4px; }
  .try-h svg { display: block; width: 30px; height: 30px; }
  .try p { margin-bottom: 2px; }
  .try .lines { margin: 0; }
  body.pills .ans { font-size: 12pt; margin-top: 6px; }
  .starter { border: 1.5px dashed #b9a46a; background: #fffbef; border-radius: 14px; padding: 2px 12px 6px; margin: 4px 0; }
  .st-l { display: block; font-size: 9pt; font-weight: 800; color: #7a5f12; }
  .starter .pw { width: 55mm; }
  body.pills .foot { margin-top: 24px; justify-content: flex-end; border: 0; }
  @media screen and (max-width: 640px) {
    .cols, .pills.c2, .pills.c3 { grid-template-columns: minmax(0, 1fr); }
    .goal { border-radius: 16px; flex-wrap: wrap; }
    .art svg { max-width: 260px; margin: 0 auto; }
  }
  @page { size: letter; margin: 11mm 12mm; }
  @media print {
    body.pills { font-size: 12.5pt; line-height: 1.35; }
    body.pills .hdr { margin-bottom: 6px; }
    body.pills .hdr .sub { line-height: 1.25; }
    body.pills h1 { font-size: 18pt; }
    body.pills .namerow { margin-bottom: 0; }
    body.pills h2 { margin: 6px 0 5px; }
    .goal { margin-bottom: 9px; padding-top: 4px; padding-bottom: 4px; }
    .pills { gap: 7px; margin: 5px 0 8px; }
    .pill { padding: 5px 11px 6px; }
    .c2 .pill { row-gap: 1px; }
    .pill .ic svg { width: 28px; height: 28px; }
    .badge { height: 26px; min-width: 26px; }
    body.pills .main h3 { margin: 8px 0 4px; }
    body.pills .box { margin: 6px 0 8px; padding-top: 7px; padding-bottom: 7px; }
    .try { margin-top: 10px; padding-top: 6px; }
    .c1 .pill.bare { padding-top: 3px; padding-bottom: 3px; }
    .c1 .pill.bare .ic svg { width: 23px; height: 23px; }
    body.pills .page { max-width: none; padding: 0; }
    .sec ~ .sec { break-before: page; margin-top: 0; border-top: 0; padding-top: 0; }
    body.pills .foot { margin-top: 4px; padding-top: 0; }
    /* Edition B: word box and starters must still fit one page a section. */
    body.pills.ed-b { font-size: 12pt; line-height: 1.28; }
    body.pills.ed-b .wb { margin: 0 0 6px; padding: 3px 8px; gap: 4px; }
    body.pills.ed-b .chip { font-size: 10pt; padding: 0 8px; }
    body.pills.ed-b .goal { margin-bottom: 6px; }
    body.pills.ed-b .pills { gap: 5px; margin: 3px 0 5px; }
    body.pills.ed-b .pill { padding: 3px 10px 4px; }
    body.pills.ed-b .pill .ic svg { width: 24px; height: 24px; }
    body.pills.ed-b .pw { height: 9.5mm; padding-top: 4.5mm; }
    body.pills.ed-b .main h3 { margin: 4px 0 2px; }
    body.pills.ed-b .box { margin: 4px 0 5px; padding-top: 4px; padding-bottom: 4px; }
    body.pills.ed-b .rail { gap: 9px; font-size: 11pt; line-height: 1.3; }
    body.pills.ed-b .try { margin-top: 6px; padding-top: 4px; }
    body.pills.ed-b .try-h { margin-bottom: 1px; }
    body.pills.ed-b .try-h svg { width: 24px; height: 24px; }
    body.pills.ed-b .try .ln { height: 10.5mm; }
    body.pills.ed-b .starter { margin: 2px 0; padding-bottom: 3px; }
    /* Edition C: larger type, generous spacing. */
    body.pills.ed-c { font-size: 14pt; line-height: 1.5; }
    body.pills.ed-c .rail { font-size: 13pt; }
    body.pills.ed-c .ln { height: 13mm; }
    * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
  }
  @media screen { body.pills.ed-c { font-size: 14.5pt; line-height: 1.6; } body.pills.ed-c .rail { font-size: 13pt; } }
CSS

my %KIND_LABEL = (
    notes => 'Anchor notes', reader => 'Unit reader', notebook => "Reader's & Writer's Notebook",
    wordwork => 'Word work', fluency => 'Fluency pack', exits => 'Exit tickets',
    coldread => 'Cold read', rubric => 'Writing rubric', teacherguide => 'Teacher guide', map => 'Region map',
);

sub page_html {
    my ($m, $body, $key, $stem) = @_;
    my $css = $CSS . ($PILLS ? $PILLS_CSS : '');
    $css =~ s/\{\{ACC\}\}/$ACC/g; $css =~ s/\{\{ACC_DARK\}\}/$ACC_DARK/g; $css =~ s/\{\{ACC_SOFT\}\}/$ACC_SOFT/g; $css =~ s/\{\{ACC_MID\}\}/$ACC_MID/g;
    my $kind = $m->{kind} // 'notebook';
    my $ed = uc($m->{edition} // 'A');
    my $unit = $m->{unit} // '';
    my $title = $m->{title} // $stem;
    my $doc_title = $title . ($key ? ' — Answer Key' : '');
    my $name_default = ($kind =~ /^(reader|rubric|teacherguide|map)$/) ? 'no' : 'yes';
    my $show_name = !$key && (($m->{name} // $name_default) eq 'yes');
    my $edtag = $kind eq 'teacherguide' ? 'For the teacher' : $kind eq 'map' ? 'All editions' : "Edition $ed";
    my $html = qq{<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>} . esc($doc_title) . qq{ · $COURSE</title>\n<style>\n$css</style>\n} . phone_css() . qq{</head>\n<body class="ed-\L$ed\E} . (($m->{compact} // '') eq 'yes' ? ' compact' : '') . ($PILLS ? ' pills' : '') . qq{">\n<div class="page">\n};
    $html .= '<header class="hdr"><div><div class="course">' . esc("$COURSE · $unit · " . ($KIND_LABEL{$kind} // '')) . '</div><h1>' . inline($title, 1) . '</h1>'
        . (($m->{subtitle} // '') ne '' ? '<div class="sub">' . inline($m->{subtitle}, 1) . '</div>' : '')
        . '</div><span class="ed">' . esc($edtag) . "</span></header>\n";
    $html .= qq{<div class="keyband">Answer key. Model answers show one strong response; accept others that are supported by the text.</div>\n} if $key;
    $html .= qq{<div class="namerow"><span>Name</span><span class="short">Date</span></div>\n} if $show_name;
    $html .= $body;
    $html .= qq{\n<footer class="foot">} . ($PILLS ? '' : '<span>' . esc("$COURSE · $unit") . '</span>') . '<span>' . esc($stem . ($key ? ' (key)' : '')) . qq{</span></footer>\n</div>\n</body>\n</html>\n};
    return $html;
}

sub render_file {
    my ($path) = @_;
    my ($m, $text) = front(slurp($path));
    my $stem = basename($path); $stem =~ s/\.md$//;
    my @lines = grep { !/^%%/ } split /\n/, $text;   # %% lines are Edition B hints
    $PILLS = ($m->{layout} // '') eq 'pills';
    for my $key (0, ($m->{key} // 'no') eq 'yes' ? (1) : ()) {
        my $body = $PILLS ? pills_body($key, $m, @lines) : inner($key, $m, @lines);
        my $out_stem = $stem;
        if ($key) { $out_stem =~ s/-v(\d+)$/-answers-v$1/ or $out_stem .= '-answers'; }
        my $out = File::Spec->catfile($OUT, "$out_stem.html");
        spit($out, page_html($m, $body, $key, $out_stem));
        print "wrote public/materials/grade-5-ela/$out_stem.html\n";
    }
}

my @files = @ARGV;
unless (@files) {
    @files = (bsd_glob("$ROOT/worksheets/grade-5-ela/*/*.md"), bsd_glob("$ROOT/lesson-plans/grade-5-ela/*/*.md"));
}
for my $f (@files) {
    my $p = File::Spec->rel2abs($f);
    next if basename($p) =~ /^_|-home-/;
    eval { render_file($p); 1 } or warn "skipped $f: $@";
}
