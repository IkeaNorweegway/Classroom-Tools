// Line drawings for the material cards: 96px grid, fine ink line (.k), one
// tint (.f) and one solid accent (.d) in the section colour. Covers carry the
// unit's own motif from unitArt.ts.
import { unitArt } from './unitArt';

const motif = (slug: string, x: number, y: number, size: number) =>
  unitArt[slug] ? `<svg class="motif" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none">${unitArt[slug].svg}</svg>` : '';
const g = (x: number, y: number, s: number, r: number, b: string) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${b}</g>`;
const ring = (n: number, b: string) => Array.from({ length: n }, (_, i) => `<g transform="rotate(${(360 / n) * i})">${b}</g>`).join('');

const leafL = `<path class="f" d="M0 22C-16 12-17-8 0-24 17-8 16 12 0 22Z"/><path class="k" d="M0 22C-16 12-17-8 0-24 17-8 16 12 0 22ZM0 30V-14M0 10l8-8M0 10l-8-8M0-1l6-6M0-1l-6-6"/>`;
const bloom = `${ring(6, '<path class="f" d="M0-6C-9-11-10-22 0-28 10-22 9-11 0-6Z"/><path class="k" d="M0-6C-9-11-10-22 0-28 10-22 9-11 0-6Z"/><path class="k thin" d="M0-11v-8"/>')}<circle class="d" r="5.500"/>`;
const sunL = `<circle class="d" r="8"/><g class="k">${ring(8, '<path d="M0-13v-6"/>')}</g>`;
const stem = `<path class="k" d="M0 24V-12"/><path class="f" d="M0 8C-4-4-13-6-22-4-20 6-11 11 0 8Z"/><path class="k" d="M0 8C-4-4-13-6-22-4-20 6-11 11 0 8ZM0-2C4-14 13-17 22-15 20-5 11 0 0-2Z"/>`;
const roots = `<path class="k" d="M0 2v22M0 8c-3 8-9 9-12 16M0 8c3 8 9 9 12 16M0 16c-2 5-4 6-5 12M0 16c2 5 4 6 5 12"/>`;
const pen = `<path class="p" d="M-3.500-26h7v40L0 24l-3.500-10Z"/><path class="k" d="M-3.500-26h7v40L0 24l-3.500-10ZM-3.500 14h7M-3.500-19h7"/>`;
const page = (x = 22, y = 12, w = 52, h = 72) => `<rect class="p" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/><rect class="k" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`;
const rules = (x: number, w: number, ys: number[]) => `<path class="k thin" d="${ys.map((y) => `M${x} ${y}h${w}`).join('')}"/>`;
const lens = `<path class="k heavy" d="M15 15 30 30"/><circle class="p" r="20"/><circle class="k" r="20"/>`;
const frame = (b: string) => `<path class="k thin" d="M48 48 20 26M48 48l28-22M48 48 20 70M48 48l28 22"/><g><rect class="p" x="8" y="16" width="24" height="15" rx="2.500"/><rect class="k" x="8" y="16" width="24" height="15" rx="2.500"/><rect class="p" x="64" y="16" width="24" height="15" rx="2.500"/><rect class="k" x="64" y="16" width="24" height="15" rx="2.500"/><rect class="p" x="8" y="65" width="24" height="15" rx="2.500"/><rect class="k" x="8" y="65" width="24" height="15" rx="2.500"/><rect class="p" x="64" y="65" width="24" height="15" rx="2.500"/><rect class="k" x="64" y="65" width="24" height="15" rx="2.500"/></g><circle class="p" cx="48" cy="48" r="26"/><circle class="k" cx="48" cy="48" r="26"/>${b}`;
const cellL = `<rect class="f" x="-20" y="-15" width="40" height="30" rx="6"/><rect class="k" x="-20" y="-15" width="40" height="30" rx="6"/><rect class="k thin" x="-16.500" y="-11.500" width="33" height="23" rx="4"/><circle class="d" cx="-7" cy="-2" r="4.500"/><ellipse class="k thin" cx="7" cy="0" rx="6" ry="8.500"/><ellipse class="k thin" cx="-8" cy="7.500" rx="4" ry="2"/>`;
const cards = (b: string) => `<g transform="rotate(-14 40 50)"><rect class="f" x="16" y="22" width="38" height="54" rx="4"/><rect class="k" x="16" y="22" width="38" height="54" rx="4"/></g><g transform="rotate(9 58 50)"><rect class="p" x="40" y="18" width="40" height="58" rx="4"/><rect class="k" x="40" y="18" width="40" height="58" rx="4"/>${b}</g>`;
const circled = (b: string) => `${page(20, 10, 56, 76)}${g(36, 30, 0.6, 0, sunL)}${g(62, 30, 0.42, 0, bloom)}${b}${g(62, 66, 0.5, 0, stem)}<path class="hot" d="M44 50c-12-5-21 4-20 15 1 12 12 18 20 12 9-7 7-24-4-28-4-1-8 0-11 2"/>`;

const icons: Record<string, (u: string) => string> = {
  notes: (u) => `${page()}<path class="k thin" d="M33 12v72"/>${motif(u, 40, 15, 30)}${rules(38, 30, [54, 63, 72])}${g(78, 62, 0.95, 28, pen)}`,
  workbook: (u) => `<path class="p" d="M26 16h52v70H26Z"/><path class="k" d="M74 14h4v72H28"/><rect class="f" x="18" y="10" width="56" height="72" rx="3"/><rect class="k" x="18" y="10" width="56" height="72" rx="3"/><path class="k" d="M27 10v72"/><rect class="p" x="34" y="19" width="33" height="33" rx="2"/><rect class="k thin" x="34" y="19" width="33" height="33" rx="2"/>${motif(u, 37, 22, 27)}${rules(38, 25, [62, 70])}`,
  prereq: () => `<path class="f" d="M8 82 36 34l14 20 12-16 26 44Z"/><path class="k" d="M8 82 36 34l14 20 12-16 26 44ZM36 34V12"/><path class="d" d="M36 12h20l-6 6 6 6H36Z"/><path class="k thin" d="M36 82c0-10 18-10 14-20-2-5-8-6-6-13"/>`,
  trainer: (u) => `<circle class="k thin" cx="48" cy="48" r="38"/><path class="hot" d="M48 10a38 38 0 1 1-36 50"/><circle class="f" cx="48" cy="48" r="27"/>${motif(u, 26, 25, 44)}<circle class="d" cx="12" cy="60" r="4.500"/>`,
  exit: (u) => `<g transform="rotate(-8 48 48)"><path class="f" d="M8 30h80v12a6 6 0 0 0 0 12v12H8V54a6 6 0 0 0 0-12Z"/><path class="k" d="M8 30h80v12a6 6 0 0 0 0 12v12H8V54a6 6 0 0 0 0-12Z"/><path class="k thin" stroke-dasharray="3 4" d="M62 31v34"/>${motif(u, 22, 33, 30)}<path class="hot" d="M69 48l4 5 8-10"/></g>`,
  quiz: () => `${page(20, 14, 56, 72)}<rect class="f" x="36" y="9" width="24" height="10" rx="3"/><rect class="k" x="36" y="9" width="24" height="10" rx="3"/><path class="k" d="M29 33h9v9h-9ZM29 51h9v9h-9ZM29 69h9v9h-9Z"/>${rules(45, 23, [38, 56, 74])}<path class="hot" d="M30 37l4 4 7-9M30 55l4 4 7-9"/>`,
  test: (u) => `${page(20, 10, 56, 76)}${motif(u, 26, 14, 24)}${rules(54, 16, [22, 30])}<path class="k thin" d="M20 42h56"/>${[52, 64, 76].map((y, i) => [34, 45, 56, 67].map((x, j) => `<circle class="${[2, 0, 3][i] === j ? 'd' : 'k'}" cx="${x}" cy="${y}" r="3.800"/>`).join('')).join('')}`,
  organizer: (u) => frame(motif(u, 28, 28, 40)),
  'org-systems': () => frame(g(48, 42, 0.62, 0, stem) + g(48, 54, 0.56, 0, roots) + g(48, 33, 0.24, 0, bloom)),
  'org-cells': () => frame(g(48, 48, 0.95, 0, cellL)),
  'org-photosynthesis': () => frame(g(39, 38, 0.6, 0, sunL) + g(54, 54, 0.6, 24, leafL)),
  'org-reproduction': () => frame(g(48, 48, 0.72, 0, bloom)),
  cards: () => cards(g(60, 46, 0.75, 4, leafL)),
  'cards-systems': () => cards(g(60, 40, 0.6, 0, stem) + g(60, 53, 0.6, 0, roots)),
  circleit: () => circled(g(37, 63, 0.42, 14, leafL)),
  'circleit-systems': () => circled(g(37, 59, 0.36, 0, stem) + g(37, 67, 0.36, 0, roots)),
  'plant-lab': () => `${g(26, 24, 1, 0, sunL)}<path class="k thin" stroke-dasharray="3 4" d="M37 34l12 10"/>${g(58, 50, 1, 0, stem)}<path class="f" d="M42 66h32l-5 20H47Z"/><path class="k" d="M42 66h32l-5 20H47ZM39 66h38"/><circle class="k thin" cx="80" cy="20" r="4"/><circle class="k thin" cx="87" cy="32" r="2.500"/><circle class="k thin" cx="74" cy="11" r="2"/>`,
  'flower-lab': () => `<path class="k" d="M44 52v36"/>${g(44, 42, 1.12, 0, bloom)}${g(62, 58, 1, 0, lens)}<path class="k thin" d="M62 68V52M58 54c-3-3-2-7 1-8M66 54c3-3 2-7-1-8"/><circle class="d" cx="62" cy="50" r="3.500"/>`,
  'flower-field': () => `<path class="f" d="M6 78q22-12 44-4t40-4v18H6Z"/><path class="k" d="M6 78q22-12 44-4t40-4M28 74V48M60 74V56"/>${g(28, 38, 0.6, 0, bloom)}${g(60, 48, 0.44, 12, bloom)}<path class="k thin" stroke-dasharray="2 4" d="M40 24q14-12 30 0"/><g transform="translate(77 28) rotate(14)"><ellipse class="k thin" cx="-2" cy="-7" rx="4" ry="6"/><ellipse class="f" rx="9" ry="5.500"/><ellipse class="k" rx="9" ry="5.500"/><path class="k" d="M-2-5v10M3-5v10"/></g>`,
  'clone-field': () => `<path class="k" d="M8 66h80"/><path class="f" d="M8 66h80v20H8Z"/>${g(26, 50, 0.72, 0, stem)}${g(72, 50, 0.72, 0, stem)}<path class="hot" d="M28 60q20-30 42 2"/>${g(26, 66, 0.6, 0, roots)}${g(72, 66, 0.6, 0, roots)}`,
  'seed-to-seed': () => `<path class="k thin" d="M74 22a37 37 0 0 1 5 46M22 74a37 37 0 0 1-5-46"/><path class="k" d="M72 66l7 2 3-7M24 30l-7-2-3 7"/><path class="f" d="M46 8c8 6 8 16 2 22-9-4-10-15-2-22Z"/><path class="k" d="M46 8c8 6 8 16 2 22-9-4-10-15-2-22Z"/>${g(48, 64, 0.85, 0, stem)}${g(48, 46, 0.3, 0, bloom)}`,
  'plant-hunt': () => `<path class="f" d="M30 12c14 0 22 10 19 22 6 10 0 20-11 20H24C11 54 6 42 13 34c-3-12 4-22 17-22Z"/><path class="k" d="M30 12c14 0 22 10 19 22 6 10 0 20-11 20H24C11 54 6 42 13 34c-3-12 4-22 17-22ZM30 84V34M30 48l9-9M30 56l-8-8M8 84h52"/>${g(62, 52, 1, 0, lens)}${g(62, 51, 0.5, 18, leafL)}`,
  'lily-lab': () => `<path class="f" d="M44 58C26 54 18 40 18 24c14 4 23 14 26 34ZM44 58c18-4 26-18 26-34-14 4-23 14-26 34Z"/><path class="k" d="M44 58C26 54 18 40 18 24c14 4 23 14 26 34ZM44 58c18-4 26-18 26-34-14 4-23 14-26 34ZM44 58C33 46 33 26 44 12c11 14 11 34 0 46ZM44 58v26"/><path class="k thin" d="M44 54V28M41 52l-5-18M47 52l5-18"/><circle class="d" cx="44" cy="27" r="2.500"/><circle class="d" cx="36" cy="33" r="2"/><circle class="d" cx="52" cy="33" r="2"/><path class="k" d="M72 88 84 44M88 88 84 44M14 84h48"/>`,
  game: (u) => `<rect class="p" x="10" y="18" width="76" height="52" rx="5"/><rect class="k" x="10" y="18" width="76" height="52" rx="5"/><path class="k" d="M36 82h24M48 70v12"/>${motif(u, 28, 24, 40)}`,
  sim: (u) => `<path class="f" d="M30 56h36l12 22q4 8-6 8H24q-10 0-6-8Z"/><path class="k" d="M40 10h16M42 10v26L18 78q-4 8 6 8h48q10 0 6-8L54 36V10"/>${motif(u, 34, 50, 30)}`,
  other: (u) => `${page()}${motif(u, 30, 18, 36)}${rules(32, 32, [64, 73])}`,
};

export const materialIcon = (name: string, unitSlug: string): string =>
  `<svg class="mi" viewBox="0 0 96 96" fill="none" aria-hidden="true" focusable="false">${(icons[name] ?? icons.other)(unitSlug)}</svg>`;
