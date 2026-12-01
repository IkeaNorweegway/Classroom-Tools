// Editorial copy for a material: its role, the small type line, the title and
// a one-line tagline. Inferred from the document path and label, so the
// course manifests in src/data/ are never touched. Used only by the editorial
// components.

import type { CourseKey } from './courses';
import { inferType, type MaterialType } from './materialTypes';

export type Role =
  | 'notes' | 'reference' | 'core' | 'challenge' | 'exit' | 'warmup' | 'trainer'
  | 'practiceTest' | 'unitTest' | 'quiz' | 'strandWorkbook' | 'project' | 'journal'
  | 'key' | 'other';

export interface MaterialCopy {
  role: Role;
  /** The small line above the title: "Notes", "Training Gym", "Warm-up". */
  typeLine: string;
  title: string;
  tagline?: string;
  kind: MaterialType;
}

export const taglines: Partial<Record<Role, string>> = {
  notes: 'Fill these in during class — future you will thank you.',
  core: 'The reps that make the ideas stick.',
  reference: 'Your one-page cheat sheet — go back to it whenever you get stuck.',
  challenge: 'Boss-level questions for when the basics feel easy.',
  exit: 'A two-minute pulse check on what actually stuck.',
  warmup: 'A quick warm-up so the new stuff lands better.',
  strandWorkbook: 'The whole strand in one place — a playlist for your practice.',
  trainer: 'Repetition lets your brain recognize the patterns.',
  quiz: 'A quick pit stop to see what’s working before the test.',
  practiceTest: 'A dress rehearsal for test day — no surprises.',
  key: 'Check your work and spot the misstep.',
  project: 'Tie the unit together with a real-world build.',
  journal: 'Plan, record and reflect as you work.',
};

/** Math 7, 8 and 9 replace the generic path hints with these taglines. */
export const mathCourses: CourseKey[] = ['math7', 'math8', 'math9'];
export const isMath = (course?: CourseKey) => !!course && mathCourses.includes(course);

const typeLines: Partial<Record<Role, string>> = {
  notes: 'Notes', reference: 'Reference', core: 'Practice', challenge: 'Challenge', exit: 'Exit ticket',
  warmup: 'Warm-up', trainer: 'Training Gym', practiceTest: 'Assessment', unitTest: 'Assessment',
  quiz: 'Quiz', strandWorkbook: 'Workbook', project: 'Project', journal: 'Journal', key: 'Answer key',
};

export function roleOf(d: { label: string; doc?: string; type?: MaterialType }): Role {
  const path = (d.doc ?? '').toLowerCase();
  const label = d.label.toLowerCase();
  const isKey = /answers?-v\d|answer key/.test(path + ' ' + label) || d.type === 'key';
  if (isKey) return 'key';
  if (path.includes('-prereq-practice-')) return 'warmup';
  if (/-trainer-v\d/.test(path) || /\btrainer\b/.test(label)) return 'trainer';
  if (path.includes('practice-test')) return 'practiceTest';
  if (/\bunit test\b/.test(label)) return 'unitTest';
  if (/\bquiz\b|-quiz-v\d/.test(label + ' ' + path)) return 'quiz';
  if (/-notes-v\d/.test(path) && !path.includes('teacher')) return 'notes';
  if (path.includes('-concepts-v')) return 'reference';
  if (path.includes('worksheet-core')) return 'core';
  if (path.includes('worksheet-challenge')) return 'challenge';
  if (/-exits?-v\d/.test(path)) return 'exit';
  if (/-workbook-v\d/.test(path) && /\/worksheets\/[^/]+\/[^/]*workbook/.test('/' + path)) return 'strandWorkbook';
  if (/project-journal/.test(path)) return 'journal';
  if (/-project-v\d/.test(path)) return 'project';
  return 'other';
}

/** "Circle Geometry Trainer (name the parts, …)" becomes "Circle Geometry". */
export function trainerTitle(label: string): string {
  const t = label.replace(/\s*Trainer\b.*$/i, '').trim();
  return t || 'Training Gym';
}

export function materialCopy(
  d: { label: string; doc?: string; type?: MaterialType },
  opts: { heading?: string } = {},
): MaterialCopy {
  const role = roleOf(d);
  const kind = d.type ?? inferType(d.label, opts.heading);
  const base = { role, kind, tagline: taglines[role] };
  switch (role) {
    case 'trainer': return { ...base, typeLine: 'Training Gym', title: trainerTitle(d.label) };
    case 'warmup': return { ...base, typeLine: 'Warm-up', title: 'Warm-up' };
    case 'unitTest': return { ...base, typeLine: 'Assessment', title: d.label, tagline: undefined };
    default: return { ...base, typeLine: typeLines[role] ?? kindLabel(kind), title: d.label };
  }
}

const kindLabel = (k: MaterialType) =>
  ({ notes: 'Notes', slides: 'Slides', reference: 'Reference', workbook: 'Practice', challenge: 'Challenge', interactive: 'Interactive', exit: 'Exit ticket', assessment: 'Assessment', journal: 'Design journal', project: 'Project', key: 'Answer key', other: 'Material' } as Record<MaterialType, string>)[k];
