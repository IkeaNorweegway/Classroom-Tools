// Shared rules for the material viewers (src/pages/*/view/…): who a document is
// for, where its back link goes and what it is called.
import type { Audience, CourseKey } from './courses';
import type { CourseManifest } from './manifest';

/** Sims, trainers and games fill the window: no site nav, a slim back bar. */
export const isAppDoc = (doc: string) => /-(sim|trainer|game)-v\d+$/.test(doc);
const isTeacherDoc = (doc: string) => /-(teachernotes|teacherguide|course-guide)(-|$)/.test(doc);
const isHomeDoc = (doc: string) => doc.includes('-home-');

export interface ViewerNav {
  audience: Audience;
  audienceLinks: Partial<Record<Audience, string>>;
  /** Below BASE_URL. */
  back: string;
  backLabel: string;
}

/** Courses with one folder per unit. `student` is the back link for student documents. */
export function unitViewer(m: CourseManifest, unit: string, doc: string, student: { path: string; label: string }, teacherPath?: string): ViewerNav {
  const found = m.units.find((u) => u.slug === unit);
  const known = !!found;
  // Review units have no parent guide; CEFL's parentHref is the course overview.
  const guide = known && (found.home.length > 0 || m.course === 'cefl');
  const links = {
    student: known ? m.studentHref(unit) : undefined,
    parent: guide ? m.parentHref(unit) : undefined,
    teacher: known ? m.teacherHref?.(unit) : undefined,
  };
  if (isHomeDoc(doc)) return { audience: 'parent', audienceLinks: links, back: m.parentHref(unit), backLabel: 'Parent guide' };
  if (isTeacherDoc(doc)) {
    return { audience: 'teacher', audienceLinks: links, back: links.teacher ?? teacherPath!, backLabel: 'Teacher hub' };
  }
  return { audience: 'student', audienceLinks: links, back: student.path, backLabel: student.label };
}

interface Named { slug: string; label: string }

/** Math 7, 8 and 9: `back` comes from the course's backPathFor(). */
export function mathViewer(course: CourseKey, doc: string, back: string, strands: Named[], topics: Named[]): ViewerNav {
  const last = back.split('#')[0].split('/').pop()!;
  const topic = topics.find((t) => t.slug === last);
  const links = topic
    ? { student: `${course}/${topic.slug}`, parent: `${course}/parents/${topic.slug}`, teacher: `${course}/teacher#${topic.slug}` }
    : {};
  const nav = (audience: Audience, backLabel: string) => ({ audience, audienceLinks: links, back, backLabel });
  if (back.startsWith(`${course}/parents`)) return nav('parent', 'Parent guide');
  if (back.startsWith(`${course}/teacher`) || isTeacherDoc(doc)) return nav('teacher', 'Teacher hub');
  const pages: Record<string, string> = { 'pat-prep': 'PAT Prep', 'word-problems': 'Word Problems', materials: 'All materials' };
  const label = topic?.label ?? strands.find((s) => s.slug === last)?.label ?? pages[last] ?? `Math ${course.replace('math', '')}`;
  return nav('student', label);
}
