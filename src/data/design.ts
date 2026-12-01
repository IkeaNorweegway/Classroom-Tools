// Which student pages use the editorial look. A course is classic until it is
// added here (one wave at a time). Parent and teacher pages are always classic.
// Never decided from the URL: pages pass `course` and `audience`, or force a
// look with `design` (the style-try previews do).

import type { Audience, CourseKey } from './courses';

export type Design = 'classic' | 'editorial';

/** Courses that have moved to the editorial look. All eleven courses. Remove a key to send that course back to classic. */
export const editorialCourses = new Set<CourseKey>([
  'science', 'math7', 'math8', 'math9', 'science7', 'social7', 'social8', 'social9', 'steam', 'cefl', 'ela5',
]);

export function isEditorial(course?: CourseKey, audience: Audience = 'student'): boolean {
  return !!course && audience === 'student' && editorialCourses.has(course);
}

/** `design` wins; otherwise the course switch decides. */
export function useEditorial(design: Design | undefined, course?: CourseKey, audience?: Audience): boolean {
  if (design) return design === 'editorial';
  return isEditorial(course, audience);
}
