// Pictures for the material tiles on student unit pages. Each is an original
// drawing on a 120px grid: flat colour, one dark outline, light from top-left.
// Covers carry the unit's own motif (src/data/unitArt.ts), so a Heat workbook
// shows heat and a Plants workbook shows a plant.
import { unitArt } from './unitArt';

const INK = '#2d2a32';

// ── Small parts, drawn around 0,0 ────────────────────────────────────────

const at = (x: number, y: number, s: number, r: number, body: string) =>
  `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${body}</g>`;

const leaf = `<path fill="#6dbb5e" d="M0 22C-18 14-20-10 0-24 20-10 18 14 0 22Z"/><path fill="none" d="M0 30V-12M0 8l8-7M0 0l-8-7"/>`;
const sun = `<path fill="none" stroke="#e8971a" stroke-width="4" d="M0-25v6M0 19v6M-25 0h6M19 0h6M-18-18l4 4M14 14l4 4M18-18l-4 4M-14 14l-4 4"/><circle fill="#ffcf4a" r="14"/>`;
const petals = (c: string) => [0, 60, 120, 180, 240, 300].map((a) => `<ellipse fill="${c}" cx="0" cy="-17" rx="9" ry="13" transform="rotate(${a})"/>`).join('');
const flower = (c = '#f08bb0') => `${petals(c)}<circle fill="#ffcf4a" r="10"/><g stroke="none" fill="#c9820f"><circle cx="-3" cy="-3" r="1.6"/><circle cx="4" cy="-1" r="1.6"/><circle cx="-1" cy="4" r="1.6"/></g>`;
const sprout = `<path fill="none" stroke="#3f8a3a" stroke-width="4" d="M0 0V-26"/><path fill="#7fca6b" d="M0-20c-4-13-13-16-23-15 1 11 10 17 23 15Z"/><path fill="#5fae53" d="M0-26c3-14 13-18 24-17-1 12-11 19-24 17Z"/>`;
const pencil = `<path fill="#f6b73c" d="M-5-34H5V22H-5Z"/><path fill="#f3dfc0" d="M-5 22H5L0 35Z"/><path fill="${INK}" d="M-1.8 31h3.6L0 35Z"/><path fill="#e87a86" d="M-5-34v-5q0-4 5-4t5 4v5Z"/><path fill="#b9c2cc" d="M-5-34H5v5H-5Z"/><path fill="none" stroke-width="1.6" d="M0-27V21"/>`;
const magnifier = `<path stroke="${INK}" stroke-width="12" d="M16 16 34 34"/><path stroke="#a8693a" stroke-width="7" d="M17 17 34 34"/><circle fill="#d9f0fb" fill-opacity=".85" r="22" stroke-width="5"/><path fill="none" stroke="#fff" stroke-width="4" d="M-13-6q3-8 10-9"/>`;
const bee = `<ellipse fill="#e4f3fb" cx="-3" cy="-12" rx="7" ry="10" transform="rotate(-22)"/><ellipse fill="#e4f3fb" cx="6" cy="-12" rx="7" ry="10" transform="rotate(18)"/><ellipse fill="#ffcf4a" rx="17" ry="11"/><path fill="none" stroke-width="4.5" d="M-4-10v20M5-9.500v19"/><circle fill="${INK}" stroke="none" cx="-11" cy="-2" r="2"/>`;
const pot = `<path fill="#d4764a" d="M-18 0H18L13 26H-13Z"/><path fill="#e58d5f" d="M-21-7H21V3H-21Z"/>`;
const check = (c = '#2f9e63') => `<path fill="none" stroke="${c}" stroke-width="6" d="M-9 0l6 7L10-8"/>`;
const cell = `<rect fill="#a7d98c" x="-30" y="-24" width="60" height="48" rx="12"/><rect fill="#d9f0c4" x="-24" y="-18" width="48" height="36" rx="8" stroke-width="1.8"/><circle fill="#b18ad6" cx="-9" cy="-3" r="9"/><circle fill="#7a52a8" stroke="none" cx="-9" cy="-3" r="3.500"/><ellipse fill="#9ed8ee" cx="12" cy="0" rx="9" ry="13" stroke-width="1.8"/><g fill="#55a24a" stroke-width="1.6"><ellipse cx="-12" cy="13" rx="6" ry="3.500"/><ellipse cx="2" cy="-13" rx="6" ry="3.500"/></g>`;
const plantRoots = `<path fill="none" stroke="#a8693a" stroke-width="4" d="M0 10v20M0 14l-14 14M0 14l14 14M0 20l-6 12M0 20l6 12"/><path fill="none" stroke="#3f8a3a" stroke-width="5" d="M0 10V-18"/><path fill="#7fca6b" d="M0 0c-6-11-14-13-23-11 2 10 11 14 23 11Z"/><path fill="#5fae53" d="M0-6c5-12 14-14 23-12-2 11-11 15-23 12Z"/><g transform="translate(0 -26) scale(.52)">${flower('#f08bb0')}</g>`;
const controller = `<path fill="#5b4bb3" d="M-14-9H14c10 0 14 12 14 20 0 7-9 8-13 1l-3-4h-24l-3 4c-4 7-13 6-13-1 0-8 4-20 14-20Z"/><path fill="none" stroke="#fff" stroke-width="3.600" d="M-13-4v8M-17 0h8"/><circle fill="#ffcf4a" stroke="none" cx="11" cy="-2.500" r="2.800"/><circle fill="#ff7d8c" stroke="none" cx="17" cy="2.500" r="2.800"/>`;
const gameBadge = `<g transform="translate(95 97) scale(.78)">${controller}</g>`;

const motif = (slug: string, x: number, y: number, size: number) =>
  unitArt[slug] ? `<svg class="motif" x="${x}" y="${y}" width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" stroke="none">${unitArt[slug].svg}</svg>` : '';

// ── Paper and covers ─────────────────────────────────────────────────────

const sheet = (inner: string, r = -4, fill = '#fffdf6') =>
  `<g transform="rotate(${r} 60 60)"><rect fill="${fill}" x="23" y="11" width="74" height="98" rx="7"/>${inner}</g>`;
const lines = (x: number, w: number, ys: number[], c = '#b9c6d6') =>
  `<g fill="none" stroke="${c}" stroke-width="3.600">${ys.map((y) => `<path d="M${x} ${y}h${w}"/>`).join('')}</g>`;
const book = (cover: string, spine: string, inner: string) =>
  `<g transform="rotate(-4 60 60)"><path fill="#fffdf6" d="M27 16h72v94H27Z"/><rect fill="${cover}" x="19" y="10" width="74" height="96" rx="6"/><path fill="${spine}" d="M25 10h8v96h-8q-6 0-6-6V16q0-6 6-6Z"/>${inner}</g>`;
const window_ = (x: number, y: number, s: number, slug: string) =>
  `<rect fill="#fffdf6" x="${x}" y="${y}" width="${s}" height="${s}" rx="9"/>${motif(slug, x + 4, y + 4, s - 8)}`;
const organizer = (inner: string) =>
  `<g transform="rotate(-3 60 60)"><rect fill="#fffdf6" x="10" y="16" width="100" height="88" rx="8"/><g fill="none" stroke-width="2.200" stroke="#8b7fc0"><path d="M60 60 28 34M60 60l32-26M60 60 28 88M60 60l32 28"/></g><g fill="#e6defa" stroke="#8b7fc0" stroke-width="2.200"><rect x="15" y="22" width="27" height="17" rx="4"/><rect x="78" y="22" width="27" height="17" rx="4"/><rect x="15" y="81" width="27" height="17" rx="4"/><rect x="78" y="81" width="27" height="17" rx="4"/></g><circle fill="#fff" cx="60" cy="60" r="31"/>${inner}</g>`;

const picCards = (pic: string) => `<g><rect fill="#f6c9d8" x="14" y="24" width="50" height="70" rx="7" transform="rotate(-18 39 59)"/><rect fill="#cfe6f7" x="34" y="18" width="50" height="70" rx="7"/><g transform="rotate(16 82 64)"><rect fill="#fffdf6" x="56" y="26" width="52" height="74" rx="7"/>${pic}${lines(68, 28, [88])}</g></g>`;
const circleIt = (pic: string) => sheet(`${at(46, 38, 0.5, 0, sun)}${at(76, 38, 0.44, 0, flower())}${pic}${at(76, 92, 0.56, 0, sprout)}<path fill="none" stroke="#d1495b" stroke-width="5" d="M64 78c-4-16-36-18-38 2-2 22 34 26 38 4 1-5-1-10-6-12"/>`, 3) + `<g transform="translate(94 92) rotate(34)"><path fill="#d1495b" d="M-7-26H7V18H-7Z"/><path fill="#e87a86" d="M-7 18H7L2 30H-2Z"/><path fill="#fffdf6" d="M-7-14H7V6H-7Z"/></g>`;

// ── The pictures ─────────────────────────────────────────────────────────

const art: Record<string, (slug: string) => string> = {
  notes: (u) => sheet(`<path fill="#4a86c9" d="M30 11h60q7 0 7 7v13H23V18q0-7 7-7Z"/>${lines(34, 30, [21], '#fff')}<g fill="${INK}" stroke="none">${[42, 58, 74, 90].map((y) => `<circle cx="30" cy="${y}" r="2.400"/>`).join('')}</g>${motif(u, 52, 35, 40)}${lines(37, 14, [44, 56, 68])}${lines(37, 48, [82])}<path fill="none" stroke="#4a86c9" stroke-width="2.600" stroke-dasharray="5 5" d="M37 95h48"/>`) + at(94, 84, 0.86, 32, pencil),
  workbook: (u) => book('#eda63a', '#c97f1c', `${window_(42, 22, 42, u)}${lines(44, 38, [77], '#fff')}${lines(50, 26, [88], '#fff')}`) + at(97, 82, 0.86, 28, pencil),
  prereq: () => `<path fill="none" stroke-width="7" d="M46 24q0-14 14-14t14 14"/><rect fill="#3d9aa0" x="26" y="20" width="68" height="88" rx="24"/><rect fill="#2d7f86" x="14" y="58" width="16" height="38" rx="8"/><rect fill="#2d7f86" x="90" y="58" width="16" height="38" rx="8"/><rect fill="#f6b73c" x="36" y="62" width="48" height="38" rx="10"/><path fill="none" d="M36 75h48"/><rect fill="#fffdf6" x="55" y="71" width="10" height="11" rx="3"/><path fill="none" stroke="#d9f0f1" stroke-width="3.600" d="M42 48h36"/>${at(60, 36, 0.62, 0, check('#fff'))}`,
  trainer: (u) => `<rect fill="#3b3560" x="9" y="18" width="102" height="72" rx="10"/><rect fill="#fffdf6" x="17" y="26" width="86" height="56" rx="5"/>${motif(u, 19, 29, 48)}<g stroke-width="2"><circle fill="#7fca6b" cx="85" cy="38" r="7"/><circle fill="#7fca6b" cx="85" cy="56" r="7"/><circle fill="#ece8f7" cx="85" cy="74" r="5"/></g><g fill="none" stroke="#fff" stroke-width="2.600"><path d="M82 38l2 2.500 4-5M82 56l2 2.500 4-5"/></g><g transform="translate(60 97) rotate(-8)"><path fill="#b9c2cc" d="M-26-4h52v8h-52Z"/><g fill="#e0574f"><rect x="-34" y="-15" width="12" height="30" rx="4"/><rect x="22" y="-15" width="12" height="30" rx="4"/></g><g fill="#b93f3c"><rect x="-42" y="-9" width="9" height="18" rx="3"/><rect x="33" y="-9" width="9" height="18" rx="3"/></g></g>`,
  exit: (u) => `<g transform="rotate(-9 60 60)"><path fill="#4bb07c" d="M8 38q0-7 7-7h90q7 0 7 7v12a10 10 0 0 0 0 20v12q0 7-7 7H15q-7 0-7-7V70a10 10 0 0 0 0-20Z"/><path fill="none" stroke="#fff" stroke-dasharray="5 6" stroke-width="3" d="M79 35v50"/><rect fill="#fffdf6" x="24" y="39" width="44" height="42" rx="7"/>${motif(u, 27, 41, 38)}${at(95, 60, 1, 0, check('#fff'))}</g>`,
  quiz: () => `<rect fill="#b9773f" x="20" y="14" width="80" height="98" rx="9"/><rect fill="#fffdf6" x="28" y="24" width="64" height="80" rx="4"/><path fill="#b9c2cc" d="M44 10h32q4 0 4 4v13H40V14q0-4 4-4Z"/><g fill="#fff" stroke-width="2.400"><rect x="35" y="38" width="14" height="14" rx="3"/><rect x="35" y="60" width="14" height="14" rx="3"/><rect x="35" y="82" width="14" height="14" rx="3"/></g>${lines(56, 28, [45, 67, 89])}${at(43, 43, 0.72, 0, check('#d1495b'))}${at(43, 65, 0.72, 0, check('#d1495b'))}<circle fill="#ffcf4a" cx="94" cy="92" r="19"/><path fill="none" stroke-width="5" d="M88 87q0-7 6-7t6 6q0 4-6 7v2M94 102v.5"/>`,
  test: (u) => sheet(`<path fill="#c9485a" d="M30 11h60q7 0 7 7v8H23v-8q0-7 7-7Z"/>${motif(u, 30, 28, 28)}${lines(64, 24, [37, 48])}<g stroke-width="2" fill="#fff">${[66, 80, 94].map((y, i) => [42, 56, 70, 84].map((x, j) => `<circle cx="${x}" cy="${y}" r="5" fill="${[1, 3, 0][i] === j ? INK : '#fff'}"/>`).join('')).join('')}</g><g fill="${INK}" stroke="none">${[66, 80, 94].map((y) => `<circle cx="31" cy="${y}" r="2"/>`).join('')}</g>`, 4) + at(22, 84, 0.86, -28, pencil),
  organizer: (u) => organizer(motif(u, 36, 36, 48)),
  cards: () => picCards(at(82, 58, 0.8, 8, leaf)),
  'cards-systems': () => picCards(at(82, 56, 0.56, 8, plantRoots)),
  circleit: () => circleIt(at(45, 82, 0.62, 12, leaf)),
  'circleit-systems': () => circleIt(at(45, 78, 0.52, 0, plantRoots)),
  game: (u) => `<rect fill="#3b3560" x="10" y="16" width="100" height="66" rx="10"/><rect fill="#fffdf6" x="18" y="24" width="84" height="50" rx="5"/>${motif(u, 37, 26, 46)}<g transform="translate(60 90) scale(1.25)">${controller}</g>`,
  sim: (u) => `<path fill="#e7f5fb" d="M48 12h24v28l30 54q6 14-10 14H28q-16 0-10-14l30-54Z"/><path fill="#8fd0e8" d="M36 66h48l18 30q5 12-10 12H28q-15 0-10-12Z" stroke="none"/><path fill="none" d="M44 12h32M48 12v28L18 94q-6 14 10 14h64q16 0 10-14L72 40V12"/>${motif(u, 40, 60, 40)}`,
  other: (u) => sheet(motif(u, 36, 24, 48) + lines(36, 48, [82, 94])),

  // One-offs: Science 7 Plants
  'plant-lab': () => `<rect fill="#dff1fb" x="10" y="10" width="100" height="100" rx="20"/>${at(34, 34, 0.9, 0, sun)}<path fill="none" stroke="#e8971a" stroke-width="3" stroke-dasharray="5 5" d="M47 45l14 13"/>${at(70, 88, 1.05, 0, pot)}${at(70, 82, 1.25, 0, sprout)}<g fill="#fff" stroke="#4a86c9" stroke-width="2.400"><circle cx="97" cy="26" r="6"/><circle cx="88" cy="16" r="3.500"/><circle cx="100" cy="42" r="4"/></g>`,
  'flower-lab': () => `${at(58, 60, 1.75, 0, `<path fill="none" stroke="#3f8a3a" stroke-width="4" d="M0 10v24"/>${flower('#f08bb0')}`)}${at(82, 74, 1, 0, magnifier)}${at(82, 74, 0.62, 0, `<path fill="#ffcf4a" d="M-9-6q-6-8 0-12 6-4 9 4 3-8 9-4 6 4 0 12-4 4-9 4t-9-4Z"/><path fill="none" stroke="#3f8a3a" stroke-width="4" d="M0-2v20"/>`)}`,
  'flower-field': () => `<rect fill="#cdeafc" x="8" y="10" width="104" height="100" rx="20"/><path fill="#8fd07a" d="M8 78q26-14 52-4t52-4v20q0 20-20 20H28Q8 110 8 90Z"/><g fill="none" stroke="#3f8a3a" stroke-width="4"><path d="M32 96V66M64 102V74"/></g>${at(32, 58, 0.72, 0, flower('#f08bb0'))}${at(64, 70, 0.56, 10, flower('#b18ad6'))}${at(80, 36, 1, -10, bee)}<path fill="none" stroke-width="2.200" stroke-dasharray="3 5" d="M42 34q12-10 20 2"/>${gameBadge}`,
  'clone-field': () => `<rect fill="#fdeec9" x="8" y="10" width="104" height="100" rx="20"/><path fill="#b9773f" d="M8 78h104v12q0 20-20 20H28Q8 110 8 90Z"/><path fill="none" stroke="#d1495b" stroke-width="4" d="M34 74q26-34 52 0"/>${at(34, 80, 1, 0, sprout)}${at(86, 80, 1, 0, sprout)}<g fill="none" stroke="#f3dfc0" stroke-width="2.600"><path d="M34 82v12M34 84l-8 8M34 84l8 8M86 82v8"/></g>${gameBadge}`,
  'seed-to-seed': () => `<circle fill="#e9f6dc" cx="60" cy="60" r="51"/><g fill="none" stroke="#3f8a3a" stroke-width="5"><path d="M82 24q16 10 18 28M96 46l4 7 6-6M34 92Q22 82 20 64M15 70l5-7 6 6"/></g>${at(38, 34, 1, -24, `<path fill="#b9773f" d="M0 15C-13 10-12-9 0-17 12-9 13 10 0 15Z"/><path fill="none" stroke="#e3b27c" d="M-4-6q-3 8 1 13"/>`)}${at(60, 82, 1.15, 0, sprout)}${at(84, 70, 0.5, 0, flower('#f08bb0'))}${gameBadge}`,
  'plant-hunt': () => `<rect fill="#cdeafc" x="8" y="10" width="104" height="100" rx="20"/><path fill="#8fd07a" d="M8 86q30-12 104-2v6q0 20-20 20H28Q8 110 8 90Z"/><path fill="#a8693a" d="M27 62h11v30H27Z"/><path fill="#55a24a" d="M32 16c14 0 22 10 20 21 9 6 5 24-9 24H22C8 61 5 43 13 37c-2-11 6-21 19-21Z"/>${at(76, 60, 1.05, 0, magnifier)}${at(76, 60, 0.6, 18, leaf)}`,
  'lily-lab': () => `<path fill="#d7dee6" d="M8 82h104l-7 22q-2 6-8 6H23q-6 0-8-6Z"/><path fill="#eef3f7" d="M6 74h108v9H6Z"/><g transform="translate(48 70)"><path fill="none" stroke="#3f8a3a" stroke-width="5" d="M0 4V-16"/><path fill="#fff" d="M0-14C-22-18-32-36-30-54-14-48-4-34 0-14Z"/><path fill="#fff" d="M0-14C22-18 32-36 30-54 14-48 4-34 0-14Z"/><path fill="#fbe3ec" d="M0-12C-13-26-13-46 0-62 13-46 13-26 0-12Z"/><g fill="none" stroke="#e8971a" stroke-width="3.400"><path d="M0-20v-22M-5-20l-5-17M5-20l5-17"/></g><g fill="#c9820f" stroke="none"><ellipse cx="0" cy="-43" rx="4" ry="2.500"/><ellipse cx="-10" cy="-38" rx="4" ry="2.500"/><ellipse cx="10" cy="-38" rx="4" ry="2.500"/></g></g><g transform="translate(92 46) rotate(18)"><path fill="none" stroke="${INK}" stroke-width="7.500" d="M-7-30-1 32M8-30 1 32"/><path fill="none" stroke="#b9c2cc" stroke-width="3.600" d="M-7-30-1 32M8-30 1 32"/></g>`,
  'org-systems': () => organizer(at(60, 63, 0.86, 0, plantRoots)),
  'org-cells': () => organizer(at(60, 60, 0.78, 0, cell)),
  'org-photosynthesis': () => organizer(at(51, 50, 0.62, 0, sun) + at(68, 68, 0.72, 24, leaf)),
  'org-reproduction': () => organizer(at(60, 60, 0.82, 0, flower('#f08bb0'))),
};

/** Full SVG for a picture; unknown names fall back to a plain sheet. */
export function materialArt(name: string, unitSlug: string): string {
  return `<svg class="mart" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><g stroke="${INK}" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round">${(art[name] ?? art.other)(unitSlug)}</g></svg>`;
}

export const parts = { at, leaf, sun, flower, sprout, pencil, magnifier, bee, pot, check, controller, cell, INK };
