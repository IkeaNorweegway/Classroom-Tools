// Which pages use the editorial look. Student pages: every course in the set
// below (remove a key to send its student pages back to classic). Parent and
// teacher pages are editorial only; they have no classic version. Never decided
// from the URL: pages pass `course` and `audience`, or force a look with
// `design` (the hubs, which have no course, and previews do).

import type { Audience, CourseKey } from './courses';

export type Design = 'classic' | 'editorial';

/** Courses that have moved to the editorial look. All eleven courses. Remove a key to send that course back to classic. */
export const editorialCourses = new Set<CourseKey>([
  'science', 'math7', 'math8', 'math9', 'science7', 'social7', 'social8', 'social9', 'steam', 'cefl', 'ela5',
]);

export function isEditorial(course?: CourseKey, audience: Audience = 'student'): boolean {
  if (audience !== 'student') return true;
  return !!course && editorialCourses.has(course);
}

/** `design` wins; otherwise the course switch decides. */
export function useEditorial(design: Design | undefined, course?: CourseKey, audience?: Audience): boolean {
  if (design) return design === 'editorial';
  return isEditorial(course, audience);
}
