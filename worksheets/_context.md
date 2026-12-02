# Worksheets
*Practice and application tasks — ready to print*

**Pedagogical framework:** `_meta-context.md` governs how to think and design. This file governs structure and format. Read both.

**Worksheets vs. workbooks:** A worksheet targets one concept for focused practice and diagnosis. A unit workbook deliberately interleaves multiple concepts — that is a different artifact with a different purpose. Do not apply the one-concept rule to workbooks. For full workbook design rules, read `worksheets/workbooks-context.md`.

---

## Purpose
Worksheets give students structured practice on a specific concept. They are not busywork — every item should require thinking, not just recall or copying.

## Design principles
- **One concept per worksheet.** Don't combine two skills — it makes diagnosis impossible. (Exception: unit workbooks, which are intentionally interleaved — see `_meta-context.md`.)
- **Scaffold, then release.** Start with a guided example or worked model, move to prompted practice, end with independent application.
- **Leave room to think.** White space is not wasted space. Students need room to show work.
- **Include a "stretch" item.** One question that requires transfer or deeper reasoning — optional for most, expected for some.

## File naming
`[subject]-[unit]-[type]-v[N].md`
Example: `sci6-forces-workbook-v1.md`

## What to include in every worksheet
1. **Header:** Subject, concept, grade, student name/date line
2. **Learning target:** One sentence — "I can ___" — at the top
3. **Worked example or model** (where appropriate)
4. **Practice items** — 6–12 questions, scaffolded
5. **Stretch item** — one transfer question
6. **Reflection line:** "One thing I'm still unsure about: ___"

## Math 9 Worksheet Creator (generated, 2026-12-02)
A page that makes printable one-concept worksheets on demand: `public/materials/math-9/practice/math9-worksheet-creator-v1.html`, built by `scripts/drill/ws-build.sh` (never edit the HTML; edit `ws-top.html`, `ws-drill.js`, `ws-app.js`). It follows this file's structure: header, "I can" target, worked example, 6–12 practice items, a stretch item, a reflection line, plus 2 review items from the previous topic and a confidence check (evidence checklist: all 5).
- **Questions come from the trainers.** Skill items are the trainer tab's own item; word problems, multiple choice and find the error come from the Word Problems trainer's bank (`model-wp9.js`). Wrong options and "the mistake" are the bank's named mistakes, so a fix to a trainer or the bank fixes the worksheets on the next build.
- **Paper wording:** instructions that only make sense on screen or in colour are reworded in `PAPER_Q` in `ws-app.js`; topics whose prompt leans on its picture print the picture too (`PIC_TOO`).
- **Answer key:** only with `?teacher=1` (the teacher hub link). Not secret: the repo is public.
