#!/usr/bin/env python3
"""workspace-audit: report structure drift and bloat in the Classroom Tools repo.

Read-only. It never moves, renames, or deletes anything. Standard library only.

    python3 .claude/skills/workspace-audit/scripts/audit.py             (capped lists)
    python3 .claude/skills/workspace-audit/scripts/audit.py --detail    (every finding)
    python3 .claude/skills/workspace-audit/scripts/audit.py --max 25    (cap each list at 25)

Exit 0 = no drift. Exit 1 = drift findings present. Bloat and info never fail the run.
The repo root is the repo this script lives in, so it works in any checkout or worktree.
"""
import argparse
import collections
import datetime
import hashlib
import os
import re
import subprocess
import sys

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', '..', '..'))
os.chdir(ROOT)

# ================================================================ CONFIG ====
# Edit this block when the rules in CLAUDE.md change, or to accept a known exception.

TYPE_ROOTS = ['worksheets', 'tests-quizzes', 'notes-packages', 'lesson-plans']
MATERIAL_ROOTS = TYPE_ROOTS + ['prompts', 'steam', 'public/materials']
CONTEXT_ROOTS = TYPE_ROOTS + ['prompts', 'research', 'templates', 'scripts', 'steam']

# Subject folder -> filename prefix
PREFIX_MAP = {
    'grade-6-science': 'sci6', 'grade-7-science': 'sci7',
    'grade-7-social': 'soc7', 'grade-8-social': 'soc8', 'grade-9-social': 'soc9',
    'math-7': 'math7', 'math-8': 'math8', 'math-9': 'math9',
    'grade-5-ela': 'ela5', 'esports': 'esports',
    'phys-ed-56': 'pew56', 'phys-ed-79': 'pew79',
    'cefl-7': 'cefl7', 'cefl-8': 'cefl8', 'cefl-9': 'cefl9',
}

# Subject folder -> folder name under _courses/ when they differ
COURSE_ALIAS = {'cefl-7': 'cefl', 'cefl-8': 'cefl', 'cefl-9': 'cefl'}

# Files allowed at the repo root
ROOT_FILES = [
    'CLAUDE.md', 'README.md', '_status.md', '_status-archive.md', '_meta-context.md',
    '_site-context.md', '_games-context.md', '_sims-context.md', '_routing.md', '_pedagogy-reference.md',
    '_build-at-home.md', 'AGENTS.md', '.gitignore', '.gitattributes',
    'astro.config.mjs', 'netlify.toml', 'package.json', 'package-lock.json',
    'tailwind.config.mjs', 'tsconfig.json',
]

# Files read at the start of every conversation, with line budgets
ALWAYS_READ = {'CLAUDE.md': 175, '_status.md': 130, '_meta-context.md': 260}
ALWAYS_READ_BYTES = 40000      # combined budget for the three files above
CONTEXT_MAX_LINES = 500        # any other context file
LARGE_FILE_BYTES = 2 * 1024 * 1024
STATUS_STALE_DAYS = 14

# Accepted exceptions: tracked files allowed to be over LARGE_FILE_BYTES
LARGE_FILE_ALLOW = ['public/materials/cefl/town2/cefl-town-game-v2.wasm']

# Docs whose backticked paths are checked. _status-archive.md is history, so it is skipped.
REF_DOCS_ROOT = ['CLAUDE.md', '_status.md', '_meta-context.md', '_site-context.md', '_pedagogy-reference.md']

# Extra base folders tried when resolving a backticked path (games context writes paths relative to these)
REF_BASES = ['', 'public', 'src', 'godot/story-engine', 'public/materials', 'public/materials/cefl']

# Names that are exempt from the -v[N] naming rule
NAME_ALLOW = ['evidence-design-principles.md']

SCRIPT_EXT = ['.py', '.pl', '.gs', '.sh', '.ps1']
# Renders that stay beside their source: posters are print-only, and tests and question banks
# must not be deployed to the student-facing site.
RENDER_STAYS_PATTERN = r'-poster-|-test-v\d|-question-bank-'
TEXT_EXT = ['.md', '.html', '.tex', '.txt', '.json', '.css', '.svg']
IMAGE_EXT = ['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp']
BYPRODUCT_EXT = ['.aux', '.log', '.out', '.gz', '.toc', '.fls', '.fdb_latexmk']
SKIP_DIRS = ['.git', 'node_modules', 'dist', '.astro']
SKIP_PREFIXES = ['.claude/worktrees/']

# Folders holding diagram fragments, not materials
NONMATERIAL_DIRNAMES = ['_visuals']
# Code for games and practice pages: exempt from the naming rule
CODE_EXT = ['.js', '.css']
CODE_PATHS = ['public/materials/cefl/town/', 'public/materials/cefl/town2/',
              'public/materials/prereq-practice/', 'templates/slides-template/']

# ========================================================== END OF CONFIG ====

findings = []


def add(level, code, path, note=''):
    findings.append((level, code, path, note))


def git(*args):
    r = subprocess.run(['git', '-c', 'core.quotepath=off', *args], capture_output=True, text=True,
                       encoding='utf-8', errors='replace')
    return [l for l in r.stdout.split('\n') if l]


def leaf(p):
    return p.split('/')[-1]


def ext(p):
    return os.path.splitext(p)[1].lower()


def under(p, roots):
    return any(p.startswith(r + '/') for r in roots)


def skipped(p):
    return any(p.startswith(s) for s in SKIP_PREFIXES)


def nonmaterial(p):
    return any(s in NONMATERIAL_DIRNAMES for s in p.split('/')[:-1])


def is_code(p):
    if p.startswith('public/materials/') and ext(p) in CODE_EXT:
        return True
    return any(p.startswith(c) for c in CODE_PATHS)


def read_text(p):
    try:
        with open(p, encoding='utf-8', errors='replace', newline='') as fh:
            return fh.read()
    except OSError:
        return ''


def file_hash(p):
    try:
        with open(p, 'rb') as fh:
            b = fh.read()
        if ext(p) in TEXT_EXT:
            b = b.replace(b'\r\n', b'\n')
        return hashlib.sha256(b).hexdigest()
    except OSError:
        return 'unreadable:' + p


def count_lines(p):
    return len(read_text(p).split('\n'))


def exempt(p):
    l = leaf(p)
    return (l.startswith('_') or re.search(r'-context\.[a-z]+$', l) is not None
            or re.search(r'-template\.[a-z]+$', l) is not None or l in NAME_ALLOW)


# ------------------------------------------------------------- inventory ----

tracked = [f for f in git('ls-files') if not skipped(f)]
untracked = [f for f in git('ls-files', '--others', '--exclude-standard') if not skipped(f)]
ignored = [f for f in git('ls-files', '--others', '--ignored', '--exclude-standard') if not skipped(f)]
tracked_present = [f for f in tracked if os.path.isfile(f)]   # a deletion in progress is not a finding
files = sorted(set(tracked_present) | set(f for f in untracked if os.path.isfile(f)))
materials = [f for f in files if under(f, MATERIAL_ROOTS) and not nonmaterial(f)]

disk_dirs = []
disk_names = set()
for top in os.listdir(ROOT):
    if top in SKIP_DIRS:
        continue
    disk_names.add(top)
    if os.path.isdir(top) and not os.path.islink(top):
        disk_dirs.append(top)
        for dp, dn, fn in os.walk(top):
            dn[:] = [d for d in dn if d != 'node_modules' and not skipped(os.path.join(dp, d).replace(os.sep, '/') + '/')]
            for d in dn:
                disk_names.add(d)
                disk_dirs.append(os.path.join(dp, d).replace(os.sep, '/'))
            disk_names.update(fn)

# ---------------------------------------------------------- naming drift ----

NAME_PATTERN = re.compile(r'^[a-z0-9]+(-[a-z0-9]+)*-v\d+\.[a-z0-9]+$')
for f in materials:
    l, e = leaf(f), ext(f)
    if e in SCRIPT_EXT:
        add('DRIFT', 'SCRIPT_IN_MATERIALS', f, 'scripts belong in scripts/')
        continue
    if exempt(f) or e in IMAGE_EXT or is_code(f):
        continue
    if not NAME_PATTERN.match(l):
        add('DRIFT', 'NAME_PATTERN', f, 'expected [subject]-[unit]-[type]-v[N].ext, lowercase, version last')
        continue
    seg = f.split('/')
    expected = None
    steam_home = False
    if seg[0] == 'steam' and len(seg) > 2 and re.match(r'^grade-\d$', seg[1]):
        if len(seg) > 3 and seg[2] == 'home':
            steam_home = True   # parent pages are steam-grade-N-home-...-v1 on purpose
            if not l.startswith('steam-' + seg[1] + '-home-'):
                add('DRIFT', 'PREFIX_MISMATCH', f, "folder expects prefix 'steam-" + seg[1] + "-home-'")
        else:
            expected = 'steam' + seg[1][-1]
    elif seg[0] == 'public' and len(seg) > 3 and seg[2].lower() in PREFIX_MAP:
        expected = PREFIX_MAP[seg[2].lower()]
    elif seg[0] in TYPE_ROOTS and len(seg) > 2 and seg[1].lower() in PREFIX_MAP:
        expected = PREFIX_MAP[seg[1].lower()]
    if expected and not steam_home and l.split('-')[0] != expected:
        add('DRIFT', 'PREFIX_MISMATCH', f, "folder expects prefix '" + expected + "-'")

for f in files:
    if f.startswith('research/') and not exempt(f) and not re.match(r'^[a-z0-9]+(-[a-z0-9]+)*-research\.md$', leaf(f)):
        add('DRIFT', 'NAME_PATTERN', f, 'expected [topic]-research.md')
for f in files:
    if f.startswith('templates/') and not exempt(f) and not is_code(f):
        add('DRIFT', 'NAME_PATTERN', f, 'expected [type]-template.md')

bad_dirs = set()
for f in files:
    if under(f, CONTEXT_ROOTS + ['_courses', 'public']):
        seg = f.split('/')
        for i in range(len(seg) - 1):
            if re.search('[A-Z ]', seg[i]):
                bad_dirs.add('/'.join(seg[:i + 1]))
for d in sorted(bad_dirs):
    add('DRIFT', 'DIR_CASE', d + '/', 'folder names are lowercase-with-hyphens')

# ------------------------------------------------------- placement drift ----

for f in materials:
    seg = f.split('/')
    if seg[0] in TYPE_ROOTS and len(seg) < 4 and not exempt(f) and ext(f) not in SCRIPT_EXT:
        add('DRIFT', 'NO_UNIT_FOLDER', f, 'expected [type]/[subject]/[unit]/filename')
    if f.startswith('public/materials/') and ext(f) in ('.md', '.tex'):
        add('DRIFT', 'SOURCE_IN_PUBLIC', f, 'public/materials/ holds renders only')

public_names = {leaf(f).lower() for f in materials if f.startswith('public/materials/')}
renders = [f for f in materials
           if not f.startswith('public/') and ext(f) in ('.html', '.pdf')
           and not re.search(RENDER_STAYS_PATTERN, leaf(f)) and not exempt(f)]
groups = collections.defaultdict(list)
for f in renders:
    groups['/'.join(f.split('/')[:2])].append(f)
for k in sorted(groups):
    g = groups[k]
    in_public = sum(1 for x in g if leaf(x).lower() in public_names)
    add('DRIFT', 'RENDER_BESIDE_SOURCE', k + '/',
        '%d HTML/PDF renders beside sources; %d also exist in public/materials, %d do not' % (len(g), in_public, len(g) - in_public))

ignored_set = set(ignored)
for e in sorted(os.listdir(ROOT)):
    if e in SKIP_DIRS or os.path.isdir(e) or e in ROOT_FILES or e in ignored_set:
        continue
    add('DRIFT', 'ROOT_STRAY', e, 'not a root-level file; move into a type folder or _courses/')

# --------------------------------------------------------- stale context ----

for r in CONTEXT_ROOTS:
    if os.path.isdir(r) and not os.path.exists(r + '/_context.md'):
        add('DRIFT', 'MISSING_CONTEXT', r + '/', 'no _context.md')
course_names = []
if os.path.isdir('_courses'):
    for c in sorted(os.listdir('_courses')):
        cp = os.path.join('_courses', c)
        if not os.path.isdir(cp):
            continue
        course_names.append(c.lower())
        if not os.listdir(cp):
            continue   # reported as EMPTY_DIR
        if not os.path.exists(os.path.join(cp, '_context.md')):
            add('DRIFT', 'MISSING_CONTEXT', '_courses/' + c + '/', 'no _context.md')
subjects = set()
for f in materials:
    seg = f.split('/')
    if seg[0] in TYPE_ROOTS and len(seg) >= 3:
        subjects.add(seg[1])
for s in sorted(subjects):
    course = COURSE_ALIAS.get(s.lower(), s.lower())
    if course not in course_names:
        add('DRIFT', 'MISSING_CONTEXT', '_courses/' + course + '/', 'subject has materials but no course context')

ref_docs = [d for d in REF_DOCS_ROOT if d in files]
ref_docs += [f for f in files
             if (leaf(f) == '_context.md' or leaf(f).endswith('-context.md'))
             and not f.startswith('public/') and not f.startswith('.claude/')]
ref_docs = sorted(set(ref_docs))

REF_EXT = re.compile(r'\.(md|html|pdf|tex|py|pl|gs|astro|mjs|json|ts|toml|yml|css|svg|png|docx)$')
SKIP_CHARS = re.compile(r'[\[\]\*<>{}|$=,;()\s\\~:]')
PLACEHOLDER = re.compile(r'(^|/)[^/]*\bN\b[^/]*(/|$)')


def ignored_and_absent(c):
    first = c.split('/')[0]
    if os.path.exists(first):
        return False
    r = subprocess.run(['git', 'check-ignore', '-q', first + '/'], capture_output=True)
    if r.returncode == 0:
        return True
    r = subprocess.run(['git', 'check-ignore', '-q', first], capture_output=True)
    return r.returncode == 0


for doc in ref_docs:
    text = read_text(doc)
    if not text:
        continue
    doc_dir = os.path.dirname(doc)
    seen = set()
    for m in re.finditer(r'`([^`\r\n]+)`', text):
        c = m.group(1).strip()
        if c in seen:
            continue
        seen.add(c)
        if SKIP_CHARS.search(c):
            continue
        if c.startswith('/') or '..' in c:
            continue
        if c.startswith('.') and '/' not in c:
            continue
        if not (c.endswith('/') or REF_EXT.search(c)):
            continue
        if '/' in c and PLACEHOLDER.search(c):
            continue
        found = any(os.path.exists(os.path.join(b, c)) for b in [doc_dir] + REF_BASES)
        if not found and '/' not in c and c in disk_names:
            found = True
        if not found and '/' in c and ignored_and_absent(c):
            continue
        if not found:
            line = text.count('\n', 0, m.start()) + 1
            # A full path is a claim about where something lives. A bare filename is usually a
            # planned material or a naming example, so it is reported as info only.
            if '/' in c:
                add('DRIFT', 'BROKEN_REF', '%s:%d' % (doc, line), '`%s` not found' % c)
            else:
                add('INFO', 'UNBUILT_REF', '%s:%d' % (doc, line), '`%s` does not exist anywhere' % c)

if '_status.md' in files:
    st = read_text('_status.md')
    m = re.search(r'Last updated:\s*(\d{4}-\d{2}-\d{2})', st)
    if m:
        status_date = datetime.datetime.strptime(m.group(1), '%Y-%m-%d')
        last = git('log', '-1', '--format=%cs', '--', *MATERIAL_ROOTS, '_courses', 'src')
        if last:
            gap = (datetime.datetime.strptime(last[0], '%Y-%m-%d') - status_date).days
            if gap > STATUS_STALE_DAYS:
                add('DRIFT', 'STALE_STATUS', '_status.md',
                    'last updated %s; materials last committed %s (%d days later)' % (m.group(1), last[0], gap))

# ----------------------------------------------------------------- bloat ----

# Superseded versions: same folder, same name, lower -v[N]
site_text = '\n'.join(read_text(f) for f in tracked_present if f.startswith('src/') or f.startswith('scripts/'))
VER = re.compile(r'-v(\d+)\.[a-z0-9]+$')
ver_groups = collections.defaultdict(list)
for f in materials:
    if VER.search(leaf(f)):
        ver_groups[re.sub(r'-v\d+(\.[a-z0-9]+)$', r'\1', f)].append(f)
for k in sorted(ver_groups):
    g = ver_groups[k]
    if len(g) < 2:
        continue
    by_ver = sorted(g, key=lambda x: int(VER.search(leaf(x)).group(1)))
    newest = leaf(by_ver[-1])
    for old in by_ver[:-1]:
        stem = os.path.splitext(leaf(old))[0]
        note = 'newest is ' + newest
        if stem in site_text:
            note += '; STILL REFERENCED in src/ or scripts/'
        add('BLOAT', 'SUPERSEDED_VERSION', old, note)

# Same filename in more than one place
copy_groups = collections.defaultdict(list)
for f in materials:
    if not exempt(f):
        copy_groups[leaf(f).lower()].append(f)
for k in sorted(copy_groups):
    g = copy_groups[k]
    if len(g) < 2:
        continue
    hashes = {file_hash(f) for f in g}
    where = '  |  '.join(os.path.dirname(f) for f in g)
    if len(hashes) > 1:
        add('DRIFT', 'DIVERGED_COPY', g[0], 'copies differ: ' + where)
    else:
        add('BLOAT', 'IDENTICAL_COPY', g[0], 'identical in: ' + where)

for f in ignored:
    if re.search(r'(^|/)node_modules/', f) or f.startswith('dist/') or f.startswith('.astro/'):
        continue
    if ext(f) in BYPRODUCT_EXT:
        add('BLOAT', 'BYPRODUCT', f, 'build byproduct, already gitignored; safe to delete')

for d in disk_dirs:
    try:
        if not os.listdir(d):
            add('BLOAT', 'EMPTY_DIR', d, 'empty folder')
    except OSError:
        pass

for f in tracked_present:
    if f in LARGE_FILE_ALLOW:
        continue
    try:
        size = os.path.getsize(f)
    except OSError:
        continue
    if size > LARGE_FILE_BYTES:
        add('BLOAT', 'LARGE_FILE', f, '%.1f MB tracked in git' % (size / 1048576))

size_rows = []
total_bytes = 0
for name, budget in ALWAYS_READ.items():
    if not os.path.exists(name):
        add('DRIFT', 'MISSING_CONTEXT', name, 'always-read file is missing')
        continue
    b = os.path.getsize(name)
    lines = count_lines(name)
    total_bytes += b
    size_rows.append((name, lines, budget, b / 1024))
    if lines > budget:
        add('BLOAT', 'CONTEXT_SIZE', name, '%d lines, budget %d; read at the start of every conversation' % (lines, budget))
if total_bytes > ALWAYS_READ_BYTES:
    add('BLOAT', 'CONTEXT_SIZE', 'always-read set',
        '%.1f KB combined, budget %.0f KB' % (total_bytes / 1024, ALWAYS_READ_BYTES / 1024))
for doc in ref_docs:
    if doc in ALWAYS_READ:
        continue
    lines = count_lines(doc)
    if lines > CONTEXT_MAX_LINES:
        add('BLOAT', 'CONTEXT_SIZE', doc, '%d lines, budget %d' % (lines, CONTEXT_MAX_LINES))

for f in untracked:
    add('INFO', 'UNTRACKED', f, 'not committed and not ignored; commit it or add it to .gitignore')

# ---------------------------------------------------------------- report ----

ABOUT = collections.OrderedDict([
    ('NAME_PATTERN', 'Filename does not follow the naming table in CLAUDE.md'),
    ('PREFIX_MISMATCH', 'Subject prefix does not match the folder the file is in'),
    ('DIR_CASE', 'Folder name has capitals or spaces'),
    ('NO_UNIT_FOLDER', 'Material sits above the unit level'),
    ('SOURCE_IN_PUBLIC', 'Markdown or LaTeX source inside public/materials/'),
    ('SCRIPT_IN_MATERIALS', 'Script inside a materials folder'),
    ('RENDER_BESIDE_SOURCE', 'HTML/PDF renders outside public/materials/ (posters and tests exempt)'),
    ('ROOT_STRAY', 'Unexpected file at the repo root'),
    ('DIVERGED_COPY', 'Same filename in several places with DIFFERENT content'),
    ('BROKEN_REF', 'Context file points at a path that does not exist'),
    ('MISSING_CONTEXT', 'Expected _context.md is missing'),
    ('STALE_STATUS', '_status.md is older than the latest materials commit'),
    ('SUPERSEDED_VERSION', 'Older version beside a newer one (archive candidate)'),
    ('IDENTICAL_COPY', 'Same filename in several places with identical content'),
    ('BYPRODUCT', 'Build byproducts on disk'),
    ('EMPTY_DIR', 'Empty folders'),
    ('LARGE_FILE', 'Large tracked files'),
    ('CONTEXT_SIZE', 'Context file over its size budget'),
    ('UNTRACKED', 'Untracked files'),
    ('UNBUILT_REF', 'Context file names a file that does not exist (planned material, example, or stale name)'),
])


def main(detail, max_rows):
    out = []
    out.append('')
    out.append('WORKSPACE AUDIT  %s   %s' % (datetime.date.today().isoformat(), ROOT))
    out.append('%d tracked, %d untracked, %d material files checked' % (len(tracked), len(untracked), len(materials)))
    out.append('')
    out.append('Always-read context')
    for name, lines, budget, kb in size_rows:
        out.append('  %-20s %4d lines (budget %3d)  %5.1f KB' % (name, lines, budget, kb))
    out.append('  %-20s %26.1f KB (budget %.0f, about %.0f tokens)' % (
        'combined', total_bytes / 1024, ALWAYS_READ_BYTES / 1024, total_bytes / 4))

    for level in ('DRIFT', 'BLOAT', 'INFO'):
        in_level = [x for x in findings if x[0] == level]
        out.append('')
        out.append('=== %s (%d) ===' % (level, len(in_level)))
        for code, about in ABOUT.items():
            rows = [x for x in in_level if x[1] == code]
            if not rows:
                continue
            out.append('')
            out.append('%s (%d) - %s' % (code, len(rows), about))
            show = rows if detail or len(rows) <= max_rows else rows[:max_rows]
            for r in show:
                out.append('  ' + r[2])
                out.append('      ' + r[3])
            if len(show) < len(rows):
                out.append('  ... %d more (run with --detail)' % (len(rows) - len(show)))

    drift = sum(1 for x in findings if x[0] == 'DRIFT')
    bloat = sum(1 for x in findings if x[0] == 'BLOAT')
    info = sum(1 for x in findings if x[0] == 'INFO')
    out.append('')
    out.append('SUMMARY: %d drift, %d bloat, %d info' % (drift, bloat, info))
    sys.stdout.write('\n'.join(out) + '\n')
    return 1 if drift > 0 else 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description='Read-only audit of the Classroom Tools repo structure.')
    ap.add_argument('--detail', action='store_true', help='list every finding')
    ap.add_argument('--max', type=int, default=10, help='findings shown per check (default 10)')
    args = ap.parse_args()
    sys.exit(main(args.detail, args.max))
