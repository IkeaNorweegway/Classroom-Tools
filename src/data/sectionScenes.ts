// The wide drawing behind each material section on student unit pages.
// 1200 × 400, decorative only, faded by CSS. The left third stays calm so the
// section word reads over it.
import { parts as p } from './materialArt';

const { at, INK } = p;
const wrap = (body: string) =>
  `<svg viewBox="0 0 1200 400" preserveAspectRatio="xMaxYMin slice" aria-hidden="true" focusable="false"><g stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${body}</g></svg>`;

const page = (x: number, y: number, r: number, s = 1, c = '#fffdf6') =>
  at(x, y, s, r, `<rect fill="${c}" x="-70" y="-90" width="140" height="180" rx="8"/><g fill="none" stroke="#9fb0c4" stroke-width="6"><path d="M-48-56h96M-48-26h70M-48 4h96M-48 34h56M-48 64h84"/></g>`);
const bigPencil = (x: number, y: number, r: number, s: number) => at(x, y, s, r, `<g stroke-width="1.8">${p.pencil}</g>`);
const ticket = (x: number, y: number, r: number, c: string) =>
  at(x, y, 1, r, `<path fill="${c}" d="M-90-34q0-10 10-10H80q10 0 10 10v14a20 20 0 0 0 0 40v14q0 10-10 10H-80q-10 0-10-10V20a20 20 0 0 0 0-40Z"/><path fill="none" stroke="#fff" stroke-dasharray="9 10" d="M36-40v80"/>`);

export const scenes: Record<string, string> = {
  ready: wrap(`<circle fill="#ffcf4a" cx="1010" cy="96" r="54"/>
    <path fill="#9cc6d8" d="M220 330 470 90l120 120 130-150 250 270Z"/><path fill="#fff" d="m470 90-62 60 34 14 30-20 34 24 28-16ZM720 60l-58 68 34 12 26-18 32 22 30-14Z"/>
    <path fill="#7dbb83" d="M0 300q200-80 420-20t420-30 360 20v130H0Z"/><path fill="#5da06b" d="M0 350q260-60 560-10t640-30v90H0Z"/>
    <path fill="none" stroke="#f3dfc0" stroke-width="26" d="M560 400q60-40 180-46t130-50q10-34 70-44"/>
    <path fill="#a8693a" d="M1060 160h18v200h-18Z"/><path fill="#f6b73c" d="M1010 170h120l30 26-30 26h-120Z"/><path fill="#e58d5f" d="M1126 236h-130l-28 26 28 26h130Z"/>
    ${at(880, 250, 1, 0, `<path fill="#a8693a" d="M-6 0H6V40H-6Z"/><path fill="#3f8a5a" d="M0-110 50 6H-50Z"/>`)}${at(350, 250, 0.8, 0, `<path fill="#a8693a" d="M-6 0H6V40H-6Z"/><path fill="#3f8a5a" d="M0-110 50 6H-50Z"/>`)}`),
  notes: wrap(`<path fill="#fffdf6" d="M800 90q-130-60-290-16v250q160-40 290 20 130-60 290-20V74q-160-44-290 16Z"/><path fill="none" d="M800 90v254"/>
    <g fill="none" stroke="#9fb0c4" stroke-width="7"><path d="M560 130q100-18 190 12M560 170q100-18 190 12M560 210q70-12 120-4M560 250q100-18 190 12M1040 130q-100-18-190 12M1040 250q-100-18-190 12"/></g>
    <g fill="#cfe6f7" stroke="#4a86c9"><rect x="868" y="160" width="140" height="64" rx="10"/></g>
    ${bigPencil(1030, 190, 38, 4)}${bigPencil(400, 250, -62, 2.6)}
    ${at(1120, 320, 1, 0, `<rect fill="#d1495b" x="-110" y="20" width="200" height="38" rx="6"/><rect fill="#4a86c9" x="-90" y="-18" width="190" height="38" rx="6"/>`)}${page(250, 250, -14, 1.1)}`),
  practice: wrap(`<path fill="#e9c48b" d="M0 250h1200v150H0Z"/>${page(700, 190, -10, 1.35)}${page(880, 210, 8, 1.35, '#fff3d6')}
    ${at(1060, 250, 1, -14, `<path fill="#b9c2cc" d="M-80-11H80V11H-80Z"/><g fill="#e0574f"><rect x="-106" y="-58" width="36" height="116" rx="12"/><rect x="70" y="-58" width="36" height="116" rx="12"/></g><g fill="#b93f3c"><rect x="-132" y="-36" width="28" height="72" rx="9"/><rect x="104" y="-36" width="28" height="72" rx="9"/></g>`)}
    ${at(470, 300, 1, -6, `<rect fill="#ffdf7e" x="-190" y="-26" width="380" height="52" rx="6"/><g fill="none" stroke-width="3">${Array.from({ length: 18 }, (_, i) => `<path d="M${-170 + i * 20}-26v${i % 2 ? 14 : 24}"/>`).join('')}</g>`)}
    ${bigPencil(790, 150, 46, 3.6)}${at(230, 180, 1.1, 10, `<path fill="#f6b73c" d="M0-70 19-24l50 4-38 32 12 49L0 35l-43 26 12-49-38-32 50-4Z"/>`)}`),
  games: wrap(`${at(780, 190, 6.2, -8, `<g stroke-width="1">${p.controller}</g>`)}
    ${at(1050, 210, 1, 8, `<path fill="#e7f5fb" d="M-24-150h48v86l70 130q12 34-24 34H-70q-36 0-24-34l70-130Z"/><path fill="#7fca6b" stroke="none" d="M-56 10H56l36 60q8 26-22 26H-70q-30 0-22-26Z"/><path fill="none" d="M-34-150h68M-24-150v86L-94 66q-12 34 24 34H70q36 0 24-34L24-64v-86"/><g fill="#fff"><circle cx="-20" cy="46" r="12"/><circle cx="22" cy="66" r="8"/><circle cx="18" cy="20" r="6"/></g>`)}
    ${at(500, 230, 3, 10, `<g stroke-width="1.6">${p.magnifier}</g>`)}${at(500, 230, 1.7, 20, p.leaf)}
    ${at(270, 170, 1.9, -18, p.leaf)}${at(360, 330, 1.6, 0, p.flower('#f08bb0'))}${at(920, 60, 1.6, 0, p.flower('#b18ad6'))}${at(640, 340, 1.7, -10, p.bee)}`),
  projects: wrap(`<g transform="rotate(-4 760 210)"><rect fill="#4a7fc0" x="480" y="50" width="600" height="320" rx="10"/><g fill="none" stroke="#dcecff" stroke-width="4"><path d="M560 300V170l110-80 110 80v130ZM640 300v-70h60v70M860 120h160M860 160h110M860 250a60 60 0 1 0 120 0 60 60 0 1 0-120 0M920 180v140M850 250h140"/></g></g>${bigPencil(500, 250, 50, 3.4)}
    ${at(280, 200, 1, -8, `<rect fill="#ffdf7e" x="-70" y="-70" width="140" height="140" rx="4"/><g fill="none" stroke-width="6"><path d="M-44-30h88M-44 0h60M-44 30h76"/></g>`)}${at(1120, 260, 1, 14, `<path fill="#d1495b" d="M-14-10h28v120h-28Z"/><path fill="#b9c2cc" d="M-60-60H50q20 0 20 24H14v26h-28v-26h-46Z"/>`)}`),
  check: wrap(`${at(820, 200, 1, 6, `<rect fill="#b9773f" x="-130" y="-160" width="260" height="340" rx="18"/><rect fill="#fffdf6" x="-104" y="-130" width="208" height="290" rx="8"/><path fill="#b9c2cc" d="M-44-182h88q10 0 10 12v44H-54v-44q0-12 10-12Z"/><g fill="#fff"><rect x="-80" y="-90" width="44" height="44" rx="8"/><rect x="-80" y="-16" width="44" height="44" rx="8"/><rect x="-80" y="58" width="44" height="44" rx="8"/></g><g fill="none" stroke="#9fb0c4" stroke-width="9"><path d="M-12-68h86M-12 6h86M-12 80h60"/></g>${at(-56, -70, 2.4, 0, p.check('#d1495b'))}${at(-56, 4, 2.4, 0, p.check('#d1495b'))}`)}
    ${ticket(1080, 120, 12, '#4bb07c')}${ticket(1090, 300, -10, '#f6b73c')}${ticket(560, 280, -14, '#f08bb0')}${bigPencil(660, 170, -30, 3.2)}${at(300, 210, 5, -6, p.check('#2f9e63'))}`),
};
