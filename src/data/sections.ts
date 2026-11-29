// Groups a unit's materials into picture sections for the student unit page,
// and gives each one a short name and a picture. Built on inferType, so course
// data files need no changes; `short`, `section` and `art` on a Doc override.
import { inferType } from './materialTypes';
import type { CourseUnit, Doc } from './manifest';

export type SectionKey = 'ready' | 'notes' | 'practice' | 'games' | 'projects' | 'check';

export interface Section {
  key: SectionKey;
  title: string;
  /** RGB channels: strong ink, mid (bold panels), soft (paper panels). */
  ink: string;
  mid: string;
  soft: string;
}

export const sections: Section[] = [
  { key: 'ready',    title: 'Get Ready',       ink: '20 98 106',  mid: '24 112 122',  soft: '219 240 241' },
  { key: 'notes',    title: 'Notes',           ink: '38 84 148',  mid: '40 92 164',   soft: '222 234 249' },
  { key: 'practice', title: 'Practice',        ink: '148 88 8',   mid: '176 96 14',   soft: '253 236 205' },
  { key: 'games',    title: 'Games & Labs',    ink: '88 64 168',  mid: '92 68 176',   soft: '234 228 251' },
  { key: 'projects', title: 'Projects',        ink: '136 62 124', mid: '140 64 128',  soft: '248 229 245' },
  { key: 'check',    title: 'Quizzes & Tests', ink: '168 46 64',  mid: '176 52 70',   soft: '252 226 229' },
];

export interface Tile {
  doc: Doc;
  name: string;
  art: string;
  tag?: string;
  hint?: string;
}

const named: [RegExp, string, string?][] = [
  [/^Plant Lab/, 'plant-lab'], [/^Flower Lab/, 'flower-lab'], [/^Flower Field/, 'flower-field'],
  [/^Clone Field/, 'clone-field'], [/^Seed to Seed/, 'seed-to-seed'],
  [/^Plant Hunt/, 'plant-hunt'], [/^Lily Lab/, 'lily-lab'],
];

const organizerArt: Record<string, string> = {
  'Plant Systems': 'org-systems', 'Plant Cells': 'org-cells', Photosynthesis: 'org-photosynthesis', 'Plant Reproduction': 'org-reproduction',
};

function describe(d: Doc, heading: string): { section: SectionKey; art: string; name: string } {
  const bare = d.label.replace(/\s*\([^)]*\)\s*$/, '');
  const kind = d.type ?? inferType(d.label, heading);
  if (d.doc.includes('-prereq-practice-')) return { section: 'ready', art: 'prereq', name: 'Warm-Up' };
  const one = named.find(([re]) => re.test(d.label));
  if (one) return { section: 'games', art: one[1], name: bare };
  if (heading === 'Graphic organizers') {
    const sys = /^Plant Systems/.test(bare) ? '-systems' : '';
    if (/Picture Cards/.test(bare)) return { section: 'practice', art: `cards${sys}`, name: bare.replace(' — Picture Cards', ' Cards') };
    if (/Circle It/.test(bare)) return { section: 'practice', art: `circleit${sys}`, name: bare.replace(' — ', ' ') };
    return { section: 'practice', art: organizerArt[bare] ?? 'organizer', name: `${bare.replace('Plant Reproduction', 'Reproduction')} Organizer` };
  }
  if (/trainer/i.test(bare)) return { section: 'practice', art: 'trainer', name: bare };
  if (/\bgame\b/i.test(d.label) || d.badge === 'Game') return { section: 'games', art: 'game', name: bare };
  switch (kind) {
    case 'notes': case 'slides': case 'reference': return { section: 'notes', art: 'notes', name: bare };
    case 'interactive': return { section: 'games', art: 'sim', name: bare };
    case 'exit': return { section: 'check', art: 'exit', name: bare };
    case 'assessment': return { section: 'check', art: /quiz/i.test(bare) ? 'quiz' : 'test', name: bare };
    case 'journal': case 'project': return { section: 'projects', art: 'other', name: bare };
    case 'workbook': case 'challenge': return { section: 'practice', art: 'workbook', name: bare };
    default: return { section: 'practice', art: 'other', name: bare };
  }
}

/** Badges that name a version or a level stay; ones that repeat the picture go. */
const quietBadges = new Set(['Formative', 'Game', 'Lab', 'Outdoor']);

export function unitSections(u: CourseUnit): (Section & { tiles: Tile[] })[] {
  const all = [
    ...u.path.flatMap((s) => s.items.map((doc) => ({ doc, heading: '', hint: s.hint }))),
    ...u.extras.flatMap((g) => g.items.map((doc) => ({ doc, heading: g.heading, hint: undefined as string | undefined }))),
  ].map(({ doc, heading, hint }) => {
    const { section, ...rest } = describe(doc, heading);
    return { section, doc, hint, tag: doc.badge && !quietBadges.has(doc.badge) ? doc.badge : undefined, ...rest };
  });
  return sections
    .map((s) => ({ ...s, tiles: all.filter((t) => t.section === s.key) }))
    .filter((s) => s.tiles.length > 0);
}
