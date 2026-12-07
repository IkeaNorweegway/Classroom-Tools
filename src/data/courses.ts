// Single source of truth for the courses: nav tabs, subnavs, home page
// tiles, titles and footers all read from here. Accent colours live in
// src/styles/global.css under [data-course="<key>"].

import { strands as math9Strands, topicsInStrand, type StrandSlug } from './math9';
import { strands as math8Strands, topicsInStrand as math8TopicsInStrand } from './math8';
import { strands as math7Strands, topicsInStrand as math7TopicsInStrand } from './math7';

export type CourseKey = 'science' | 'math7' | 'math8' | 'math9' | 'science7' | 'social9' | 'social8' | 'social7' | 'steam' | 'cefl' | 'ela5';

/** Who a page is written for. Each course has a student path and may add a
 *  teacher and a parent path; the nav switch offers only the ones that exist. */
export type Audience = 'student' | 'parent' | 'teacher';

export const audiences: { key: Audience; label: string }[] = [
  { key: 'student', label: 'Student' },
  { key: 'parent', label: 'Parent' },
  { key: 'teacher', label: 'Teacher' },
];

export interface SubnavItem {
  label: string;
  /** Path below BASE_URL, without a leading slash. */
  path: string;
  /** Returns true when this item is the current page. */
  match: (path: string) => boolean;
}

export interface Course {
  key: CourseKey;
  tab: string;
  name: string;
  grade: string;
  numeral: string;
  path: string;
  teacherPath?: string;
  parentPath?: string;
  blurb: string;
  facts: string[];
  subnav: SubnavItem[];
  /** Subnav shown on the course's parent pages; falls back to `subnav`. */
  parentSubnav?: SubnavItem[];
  /** Subnav shown in the teacher view; built below from `teacherPath`. */
  teacherSubnav?: SubnavItem[];
  /** Top-nav dropdown entries for a course that spans several grades, per
   *  audience (falls back to `student`). Other courses list one entry, `grade`. */
  gradeMenu?: { student: SubnavItem[] } & Partial<Record<Audience, SubnavItem[]>>;
}

const endsWith = (suffix: string) => (p: string) => p.endsWith(suffix) || p.endsWith(`${suffix}/`);
const includes = (part: string) => (p: string) => p.includes(part);

// True on any Math 9 topic page in the strand, below the given route prefix.
const inTopicOf = (strand: StrandSlug, prefix: string) => (p: string) =>
  topicsInStrand(strand).some((t) => new RegExp(`/${prefix}${t.slug}/?$`).test(p));
// The same for Math 8 (its topic slugs differ from Math 9's).
const inMath8TopicOf = (strand: StrandSlug, prefix: string) => (p: string) =>
  math8TopicsInStrand(strand).some((t) => new RegExp(`/${prefix}${t.slug}/?$`).test(p));
// And for Math 7.
const inMath7TopicOf = (strand: StrandSlug, prefix: string) => (p: string) =>
  math7TopicsInStrand(strand).some((t) => new RegExp(`/${prefix}${t.slug}/?$`).test(p));

// True in the viewer on a home sheet of one of the strand's topics.
const homeIn = (topicsOf: (s: StrandSlug) => { slug: string }[]) => (strand: StrandSlug, course: string) => (p: string) =>
  topicsOf(strand).some((t) => p.includes(`/${course}/view/home/${t.slug}/`));
const inMath7TopicOfHome = homeIn(math7TopicsInStrand);
const inMath8TopicOfHome = homeIn(math8TopicsInStrand);
const inTopicOfHome = homeIn(topicsInStrand);

const unitItems = (prefix: string, units: [string, string][]): SubnavItem[] =>
  units.map(([slug, label]) => ({ label, path: `${prefix}${slug}`, match: includes(slug) }));

// Parent subnav: the course's parent overview, then one tab per unit guide.
const parentItems = (prefix: string, units: [string, string][]): SubnavItem[] => [
  { label: 'Overview', path: prefix, match: endsWith(`/${prefix}`) },
  ...units.map(([slug, label]) => ({ label, path: `${prefix}/${slug}`, match: (p: string) => p.includes(`/${prefix}/${slug}`) || p.includes(`/view/${slug}/`) })),
];

// Teacher subnav: the hub, then a jump to each unit on it.
const teacherItems = (hub: string, units: [string, string][]): SubnavItem[] => [
  { label: 'Overview', path: hub, match: endsWith(`/${hub}`) },
  ...units.map(([slug, label]) => ({ label, path: `${hub}#${slug}`, match: includes(`/view/${slug}/`) })),
];

// The Math hubs are grouped by strand, so their tabs jump to the strands.
type MathTopic = { slug: string; teacherNotes: string; keys: { path: string }[] };
const mathTeacherItems = (course: string, strands: { slug: StrandSlug; short: string }[], topicsOf: (s: StrandSlug) => MathTopic[]): SubnavItem[] => [
  { label: 'Overview', path: `${course}/teacher`, match: endsWith(`/${course}/teacher`) },
  ...strands.map((s) => ({
    label: s.short,
    path: `${course}/teacher#${s.slug}`,
    match: (p: string) => topicsOf(s.slug).some((t) => [t.teacherNotes, ...t.keys.map((k) => k.path)].some((d) => p.includes(`/${course}/view/${d}`))),
  })),
];

// Unit slugs and short tab labels, shared by the student and parent subnavs.
const sci6Units: [string, string][] = [
  ['matter', 'Matter'],
  ['forces', 'Forces'],
  ['living-systems', 'Living Systems'],
  ['climate', 'Climate'],
  ['energy-resources', 'Energy Resources'],
  ['space', 'Space'],
];
const sci7Units: [string, string][] = [
  ['interactions-ecosystems', 'Ecosystems'],
  ['plants-food-fibre', 'Plants'],
  ['heat-temperature', 'Heat'],
  ['structures-forces', 'Structures'],
  ['planet-earth', 'Planet Earth'],
];
const soc9Units: [string, string][] = [
  ['urbanization-industry', 'Urbanization'],
  ['independence-democratic-rights', 'Independence'],
  ['canada-in-wwii', 'WWII'],
  ['postwar-canada', 'Post-War'],
  ['modern-economy', 'Economy'],
  ['system-of-government', 'Government'],
  ['evolving-citizenship', 'Citizenship'],
];
const soc8Units: [string, string][] = [
  ['ideologies', 'Ideologies'],
  ['economic-systems', 'Economy'],
  ['political-systems', 'Politics'],
  ['civic-engagement', 'Citizenship'],
];
const soc7Units: [string, string][] = [
  ['state-building', 'State Building'],
  ['confederation-government', 'Government'],
  ['building-economy', 'Economy'],
  ['immigration', 'Immigration'],
  ['armed-forces', 'Armed Forces'],
];
const ela5Units: [string, string][] = [
  ['tall-tales', 'Tall Tales'],
  ['information-report', 'Info Report'],
  ['opinion', 'Opinion'],
  ['science-fiction', 'Sci-Fi'],
  ['lyric-poetry', 'Poetry'],
  ['scripted-drama', 'Drama'],
];
// CEFL grade pages are /cefl/grade-N/; unit viewers are /cefl/view/N-<unit>/, so both count as that grade.
const ceflGradeItems: SubnavItem[] = [
  ...[7, 8, 9].map((g) => ({
    label: `Grade ${g}`,
    path: `cefl/grade-${g}`,
    match: (p: string) => p.includes(`/cefl/grade-${g}`) || p.includes(`/cefl/view/${g}-`),
  })),
  { label: 'All grades', path: 'cefl', match: endsWith('/cefl') },
];
const steamGrades: [string, string][] = [
  ['grade-5', 'Gr. 5'],
  ['grade-6', 'Gr. 6'],
  ['grade-7', 'Gr. 7'],
  ['grade-8', 'Gr. 8'],
  ['grade-9', 'Gr. 9'],
];
const steamGradeNames = steamGrades.map(([slug, label]): [string, string] => [slug, label.replace('Gr.', 'Grade')]);

export const courses: Course[] = [
  {
    key: 'ela5',
    tab: 'ELA 5',
    name: 'English Language Arts',
    grade: 'Grade 5',
    numeral: '5',
    path: 'ela5',
    teacherPath: 'ela5/teacher',
    parentPath: 'ela5/parents',
    blurb: 'Reading, writing, word work and performance, one genre at a time: tall tales, information reports, opinion, science fiction, poetry and drama.',
    facts: ['6 genre units', '170 lessons', '3 editions'],
    subnav: [
      ...unitItems('ela5/materials/', ela5Units),
      { label: 'All units', path: 'ela5', match: endsWith('/ela5') },
    ],
    parentSubnav: parentItems('ela5/parents', ela5Units),
  },
  {
    key: 'science',
    tab: 'Gr. 6 Science',
    name: 'Science',
    grade: 'Grade 6',
    numeral: '6',
    path: 'materials',
    teacherPath: 'teacher',
    parentPath: 'science6/parents',
    blurb: 'Six units with guided notes, workbooks, and easy-read and French versions.',
    facts: ['6 units', '~28 weeks', 'EN · EF · FR'],
    subnav: [
      ...unitItems('units/', sci6Units).map((i, n) => ({ ...i, match: (p: string) => i.match(p) && !p.includes('/view/fr/') && !sci6Units.some(([s], m) => m !== n && p.includes(`/view/${s}/`)) })),
      { label: 'All materials', path: 'materials', match: endsWith('/materials') },
      { label: 'Français', path: 'materials/fr', match: (p) => p.includes('/materials/fr') || p.includes('/materials/view/fr/') },
    ],
    teacherSubnav: [
      { label: 'Overview', path: 'teacher', match: endsWith('/teacher') },
      ...sci6Units.map(([slug, label]) => ({ label, path: `teacher/${slug}`, match: (p: string) => p.includes(`/teacher/${slug}`) || p.includes(`/view/${slug}/`) })),
    ],
    parentSubnav: parentItems('science6/parents', sci6Units),
  },
  {
    key: 'math7',
    tab: 'Math 7',
    name: 'Mathematics',
    grade: 'Grade 7',
    numeral: '7',
    path: 'math7',
    teacherPath: 'math7/teacher',
    parentPath: 'math7/parents',
    blurb: 'Alberta’s new (2026 draft) Grade 7 math: four strands and twelve topics in plain words with lots of pictures. Notes, concept pages, worksheets, exit tickets and strand workbooks.',
    facts: ['4 strands', '12 topics', '2026 draft'],
    subnav: [
      ...math7Strands.map((s) => ({
        label: s.short,
        path: `math7/materials/${s.slug}`,
        match: (p: string) => (p.includes('/math7/') && p.includes(`/materials/${s.slug}`)) || inMath7TopicOf(s.slug, 'math7/')(p),
      })),
      { label: 'All materials', path: 'math7/materials', match: endsWith('/math7/materials') },
    ],
    parentSubnav: [
      { label: 'Overview', path: 'math7/parents', match: endsWith('/math7/parents') },
      ...math7Strands.map((s) => ({
        label: s.short,
        path: `math7/parents#${s.slug}`,
        match: (p: string) => inMath7TopicOf(s.slug, 'math7/parents/')(p) || inMath7TopicOfHome(s.slug, 'math7')(p),
      })),
    ],
  },
  {
    key: 'math8',
    tab: 'Math 8',
    name: 'Mathematics',
    grade: 'Grade 8',
    numeral: '8',
    path: 'math8',
    teacherPath: 'math8/teacher',
    parentPath: 'math8/parents',
    blurb: 'Alberta’s new (2026 draft) Grade 8 math: four strands and twelve topics in plain words with lots of pictures. Notes, concept pages, worksheets, exit tickets and strand workbooks.',
    facts: ['4 strands', '12 topics', '2026 draft'],
    subnav: [
      // A strand tab is current on its strand page and on its topic pages.
      ...math8Strands.map((s) => ({
        label: s.short,
        path: `math8/materials/${s.slug}`,
        match: (p: string) => (p.includes('/math8/') && p.includes(`/materials/${s.slug}`)) || inMath8TopicOf(s.slug, 'math8/')(p),
      })),
      { label: 'All materials', path: 'math8/materials', match: endsWith('/math8/materials') },
    ],
    parentSubnav: [
      { label: 'Overview', path: 'math8/parents', match: endsWith('/math8/parents') },
      ...math8Strands.map((s) => ({
        label: s.short,
        path: `math8/parents#${s.slug}`,
        match: (p: string) => inMath8TopicOf(s.slug, 'math8/parents/')(p) || inMath8TopicOfHome(s.slug, 'math8')(p),
      })),
    ],
  },
  {
    key: 'math9',
    tab: 'Math 9',
    name: 'Mathematics',
    grade: 'Grade 9',
    numeral: '9',
    path: 'math9',
    teacherPath: 'math9/teacher',
    parentPath: 'math9/parents',
    blurb: 'Four strands and eleven topics. Notes, concept pages, worksheets and exit tickets.',
    facts: ['4 strands', '11 topics', '98 materials'],
    subnav: [
      // A strand tab is current on its strand page and on its topic pages.
      ...math9Strands.map((s) => ({
        label: s.short,
        path: `math9/materials/${s.slug}`,
        match: (p: string) => p.includes(`/materials/${s.slug}`) || inTopicOf(s.slug, 'math9/')(p),
      })),
      { label: 'PAT Prep', path: 'math9/pat-prep', match: includes('pat-prep') },
      { label: 'POTD', path: 'math9/potd', match: includes('potd') },
      { label: 'Word Problems', path: 'math9/word-problems', match: includes('word-problems') },
      { label: 'Worksheet Creator', path: 'math9/worksheet-creator', match: includes('worksheet-creator') },
      { label: 'All materials', path: 'math9/materials', match: endsWith('/math9/materials') },
    ],
    parentSubnav: [
      { label: 'Overview', path: 'math9/parents', match: endsWith('/math9/parents') },
      ...math9Strands.map((s) => ({
        label: s.short,
        path: `math9/parents#${s.slug}`,
        match: (p: string) => inTopicOf(s.slug, 'math9/parents/')(p) || inTopicOfHome(s.slug, 'math9')(p),
      })),
    ],
  },
  {
    key: 'science7',
    tab: 'Gr. 7 Science',
    name: 'Science',
    grade: 'Grade 7',
    numeral: '7',
    path: 'science7',
    teacherPath: 'science7/teacher',
    parentPath: 'science7/parents',
    blurb: 'Five units with notes, workbooks, quizzes, tests and answer keys.',
    facts: ['5 units', '~26 weeks', '40 materials'],
    subnav: [
      ...unitItems('science7/materials/', sci7Units),
      { label: 'Word Problems', path: 'science7/word-problems', match: includes('word-problems') },
      { label: 'All units', path: 'science7', match: endsWith('/science7') },
    ],
    parentSubnav: parentItems('science7/parents', sci7Units),
  },
  {
    key: 'social9',
    tab: 'Social 9',
    name: 'Social Studies',
    grade: 'Grade 9',
    numeral: '9',
    path: 'social9',
    teacherPath: 'social9/teacher',
    parentPath: 'social9/parents',
    blurb: 'Seven units across Time and Place, Systems, and Citizenship.',
    facts: ['7 units', '3 organizing ideas', '35 materials'],
    subnav: [
      ...unitItems('social9/materials/', soc9Units),
      { label: 'All units', path: 'social9', match: endsWith('/social9') },
    ],
    parentSubnav: parentItems('social9/parents', soc9Units),
  },
  {
    key: 'social8',
    tab: 'Social 8',
    name: 'Social Studies',
    grade: 'Grade 8',
    numeral: '8',
    path: 'social8',
    teacherPath: 'social8/teacher',
    parentPath: 'social8/parents',
    blurb: 'Four units across Time and Place, Systems, and Citizenship.',
    facts: ['4 units', '3 organizing ideas', '20 materials'],
    subnav: [
      ...unitItems('social8/materials/', soc8Units),
      { label: 'All units', path: 'social8', match: endsWith('/social8') },
    ],
    parentSubnav: parentItems('social8/parents', soc8Units),
  },
  {
    key: 'social7',
    tab: 'Social 7',
    name: 'Social Studies',
    grade: 'Grade 7',
    numeral: '7',
    path: 'social7',
    teacherPath: 'social7/teacher',
    parentPath: 'social7/parents',
    blurb: 'Five units on building Canada after Confederation, across Time and Place, Systems, and Citizenship.',
    facts: ['5 units', '3 organizing ideas', '35 materials'],
    subnav: [
      ...unitItems('social7/materials/', soc7Units),
      { label: 'All units', path: 'social7', match: endsWith('/social7') },
    ],
    parentSubnav: parentItems('social7/parents', soc7Units),
  },
  {
    key: 'steam',
    tab: 'STEAM',
    name: 'STEAM',
    grade: 'Grades 5–9',
    numeral: '5–9',
    path: 'steam',
    parentPath: 'steam/parents',
    blurb: 'Robotics, circuits, design cycles and capstone builds, with notes and design journals for every grade.',
    facts: ['5 grades', '22 projects', '44 materials'],
    subnav: [
      ...unitItems('steam/materials/', steamGrades),
      { label: 'All grades', path: 'steam', match: endsWith('/steam') },
    ],
    parentSubnav: parentItems('steam/parents', steamGrades),
    gradeMenu: {
      student: [
        ...unitItems('steam/materials/', steamGradeNames),
        { label: 'All grades', path: 'steam', match: endsWith('/steam') },
      ],
      parent: [
        ...parentItems('steam/parents', steamGradeNames).slice(1),
        { label: 'All grades', path: 'steam/parents', match: endsWith('/steam/parents') },
      ],
    },
  },
  {
    key: 'cefl',
    tab: 'CEFL',
    name: 'Career & Financial Literacy',
    grade: 'Grades 7–9',
    numeral: '7–9',
    path: 'cefl',
    teacherPath: 'cefl/teacher',
    parentPath: 'cefl/parents',
    blurb: 'Project-based careers and money for Grades 7–9: careers, school after Grade 12, experiences, pay and tax, and money. Short lessons inside every project.',
    facts: ['3 grades', '15 projects', '45 materials'],
    subnav: ceflGradeItems,
    parentSubnav: [{ label: 'Overview', path: 'cefl/parents', match: endsWith('/cefl/parents') }],
    gradeMenu: {
      student: ceflGradeItems,
      parent: [{ label: 'All grades', path: 'cefl/parents', match: endsWith('/cefl/parents') }],
      teacher: [{ label: 'All grades', path: 'cefl/teacher', match: endsWith('/cefl/teacher') }],
    },
  },
];

// Teacher subnavs for the other courses with a teacher hub.
const teacherUnits: Partial<Record<CourseKey, [string, string][]>> = {
  ela5: ela5Units, science7: sci7Units, social7: soc7Units, social8: soc8Units, social9: soc9Units,
};
for (const c of courses) {
  const units = teacherUnits[c.key];
  if (units) c.teacherSubnav = teacherItems(c.teacherPath!, units);
}
courses.find((c) => c.key === 'math7')!.teacherSubnav = mathTeacherItems('math7', math7Strands, math7TopicsInStrand);
courses.find((c) => c.key === 'math8')!.teacherSubnav = mathTeacherItems('math8', math8Strands, math8TopicsInStrand);
courses.find((c) => c.key === 'math9')!.teacherSubnav = [
  ...mathTeacherItems('math9', math9Strands, topicsInStrand),
  { label: 'Game', path: 'math9/teacher#game', match: () => false },
];
courses.find((c) => c.key === 'cefl')!.teacherSubnav = [
  { label: 'Overview', path: 'cefl/teacher', match: endsWith('/cefl/teacher') },
  ...[7, 8, 9].map((g) => ({ label: `Grade ${g}`, path: `cefl/teacher#grade-${g}`, match: includes(`/cefl/view/${g}-`) })),
];

/** Top-nav subjects. Each opens a dropdown of its courses' grades. */
export const navSubjects: { label: string; courses: CourseKey[] }[] = [
  { label: 'ELA', courses: ['ela5'] },
  { label: 'Science', courses: ['science', 'science7'] },
  { label: 'Math', courses: ['math7', 'math8', 'math9'] },
  { label: 'Social', courses: ['social7', 'social8', 'social9'] },
  { label: 'STEAM', courses: ['steam'] },
  { label: 'CEFL', courses: ['cefl'] },
];

export const courseByKey = (key?: CourseKey) => courses.find((c) => c.key === key);

/** A course's landing path for an audience, or undefined when it has none. */
export const audiencePath = (course: Course, audience: Audience) =>
  audience === 'student' ? course.path : audience === 'teacher' ? course.teacherPath : course.parentPath;

export const footerNames: Record<CourseKey, string> = {
  science: 'Grade 6 Science',
  math7: 'Grade 7 Mathematics',
  math8: 'Grade 8 Mathematics',
  math9: 'Grade 9 Mathematics',
  science7: 'Grade 7 Science',
  social9: 'Grade 9 Social Studies',
  social8: 'Grade 8 Social Studies',
  social7: 'Grade 7 Social Studies',
  steam: 'STEAM, Grades 5–9',
  cefl: 'Career Education and Financial Literacy 7–9',
  ela5: 'Grade 5 English Language Arts',
};
