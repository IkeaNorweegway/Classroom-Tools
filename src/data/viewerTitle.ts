// The human name of a material, for its viewer page: the browser tab title
// ("[Page name] · Mr. Bremness"), the page's <h1> and the iframe's title.
// Read at build time from the material HTML's own <title>, e.g.
// "Circle Geometry — Guided Notes | Grade 9 Mathematics"
//   → name  "Circle Geometry — Guided Notes · Grade 9 Mathematics"
//   → title "Circle Geometry — Guided Notes · Grade 9 Mathematics · Mr. Bremness"
// A file with no <title> falls back to its file name in words.

import { existsSync, readFileSync } from 'node:fs';

const entities: Record<string, string> = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', mdash: '—', ndash: '–', middot: '·', hellip: '…' };
const decode = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|\w+);/gi, (m, e: string) =>
    e[0] === '#' ? String.fromCodePoint(parseInt(e[1] === 'x' || e[1] === 'X' ? e.slice(2) : e.slice(1), e[1] === 'x' || e[1] === 'X' ? 16 : 10)) : entities[e.toLowerCase()] ?? m);

/** "math9-circle-geometry-notes-v1" → "Math9 circle geometry notes" */
function fromFileName(doc: string): string {
  const words = doc.split('/').pop()!.replace(/\.html$/, '').replace(/-v\d+$/, '').replace(/-/g, ' ');
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/**
 * The material's name. `fileUrl` is the viewer's iframe src (base + "materials/…html");
 * the file is read from public/ at build time.
 */
export function materialName(fileUrl: string, base: string): string {
  const rel = fileUrl.startsWith(base) ? fileUrl.slice(base.length) : fileUrl.replace(/^\//, '');
  const path = `public/${rel.split('#')[0]}`;
  if (existsSync(path)) {
    const m = readFileSync(path, 'utf8').match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const t = m ? decode(m[1]).replace(/\s+/g, ' ').trim() : '';
    if (t) return t.replace(/\s+\|\s+/g, ' · ').replace(/\s*·\s*Mr\. Bremness$/, '');
  }
  return fromFileName(rel);
}

/** Browser tab title for a viewer page. */
export const viewerTitle = (name: string) => `${name} · Mr. Bremness`;
