# Mr. Bremness — Classroom Materials
## Site Design Context
*Governs every page layout, nav, colour, and component decision across the site.*

---

## Site Identity

| Property | Value |
|---|---|
| **Site name** | Mr. Bremness — Classroom Materials |
| **Browser tab format** | `[Page name] · Mr. Bremness` |
| **URL base** | `/Classroom-Tools/` (GitHub Pages — `astro.config.mjs`) |
| **Framework** | Astro + Tailwind CSS |
| **Deployment** | GitHub Pages via `IkeaNorweegway/Classroom-Tools`, built by `.github/workflows/deploy.yml` on push to `master` |

---

## Installed app (iPad / phone home screen)

"Add to Home Screen" gives an icon named "Classroom" that opens full screen. No service worker and no offline support: a page that fails to load while offline shows the device's own error screen.

| File | What it holds |
|---|---|
| `public/manifest.webmanifest`, `public/apple-touch-icon.png`, `public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | Name, colours and icons (drawn from `favicon.svg`; the apple-touch and maskable ones are full-bleed) |
| `src/components/AppHead.astro` | The head tags and all standalone-only behaviour. Every page with its own `<head>` must include it |
| `src/pages/open.astro` | `open/?file=materials/…`: a back bar around a bare HTML file (game, worksheet creator, French notes) |

Only when running as an app (`display-mode: standalone` or `navigator.standalone`): a Back button (when there is history) and a Refresh button (`AppRefresh.astro`) in the top nav (viewers have them in their back bar instead, with "Previous" when the reader came from another document); on phones the site name shrinks to its dot to make room; when the device comes back online, a dismissible "Back online. Tap to refresh" notice (never an automatic reload); links that would open a new tab to a site page open in the same window; links to bare HTML files go through `open/`, except `_blank` links inside a material (trainer "back to the notes"), which open on top of it. In a browser nothing changes. Link new bare files with an ordinary `<a href>`, not by script (`window.open`, `location.href`), or the app cannot catch them.

### Tools as their own apps

Say It, Trace It and the sims can also be installed alone: own icon and name, opening straight into the tool (no site nav, no Back).

| Tool | Home-screen name | Manifest | Icons |
|---|---|---|---|
| Say It, Trace It (Ecosystems) | Say It | `public/materials/sci7-say-trace/app.webmanifest` | `sci7-say-trace/icons/` |
| Plant Lab, Flower Lab | Plant Lab, Flower Lab | `sci7-<name>-sim-v2.webmanifest` beside the HTML | `icons/plant-lab/`, `icons/flower-lab/` |
| Math 9 Fractions, Lines, Pythagoras sims | Fractions, Lines, Pythagoras | `<file-stem>.webmanifest` beside the HTML in `math-9/practice/` | `math-9/practice/icons/<tool>/` |

Each icon folder holds `apple-touch-icon.png` (180), `icon-192.png`, `icon-512.png` and `icon-maskable-512.png` (full-bleed; art in the centre 80 %). The drawings are `scripts/app-icons/<tool>.svg`; `node scripts/app-icons/render.cjs [tool]` renders them with Playwright (set `CHROME=/path/to/google-chrome` if its own Chromium is missing). Icon backgrounds and `theme_color` copy each tool's own background (Say It cream; Plant Lab, Flower Lab, Fractions, Pythagoras `#f8fafc`; Lines dark `#070a10`).

**Adding one:** (1) draw `scripts/app-icons/<tool>.svg`, add it to `APPS` in `render.cjs`, run it; (2) write the manifest (`name`, `short_name`, unique `id`, `start_url` = the HTML file, `scope` = its folder, `display: standalone`, colours, icons 192/512/maskable); (3) in the tool's `<head>` add `rel="manifest"`, `rel="apple-touch-icon"`, `apple-mobile-web-app-title` (= short_name), `apple-mobile-web-app-capable`, `mobile-web-app-capable`, `theme-color`; (4) set `app: true` on the item in `src/data/<course>.ts`. The unit page then shows "Own app ↗" next to the item (bare file URL, new tab: iOS installs the top-level page, so it must not be inside the viewer or the `open/` frame). The link is hidden in the installed Classroom app (`html.app-standalone .own-app`). Check that the tool has no link that leaves the page: there is no Back in the installed tool.

---

## Courses on the Site

Ten courses are live. PhysEd and eSports are in the workspace but not on the site.

| Course | Slug | Accent token | Accent hex | Status |
|---|---|---|---|---|
| Grade 6 Science | `/materials/` | `science-*` | `#1d7486` (teal) | Live |
| Math 7 | `/math7/` | `[data-course='math7']` in global.css | `#5c781e` (olive) | Built 2026-10-29 on the June 2026 draft curriculum. Same shape as Math 8; data in `math7.ts`. Materials in `public/materials/math-7/` (rendered by `render_math8.pl`, which handles both grades) |
| Math 8 | `/math8/` | `[data-course='math8']` in global.css | `#b65426` (burnt orange) | Rebuilt 2026-10-31 on the June 2026 draft curriculum (12 new topic slugs; data in `math8.ts`; workbooks are v2). The 2016-program files stay in `public/materials/math-8/` unlinked |
| Math 9 | `/math9/` | `math9-*` | `#3f5bb0` (blue) | Live |
| Grade 7 Science | `/science7/` | inline hex | `#2e7d55` (green) | Live |
| Social Studies 9 | `/social9/` | inline hex | `#a6452f` (brick) | Live |
| Social Studies 7 | `/social7/` | inline hex | `#4a6680` (slate blue) | Live (2026-10-19). Five units from the Grade 7 column of the June 2026 draft 7–9 curriculum |
| Social Studies 8 | `/social8/` | inline hex | `#8a4a78` (plum) | Live |
| STEAM (Gr. 5–9) | `/steam/` | inline hex | `#6650c2` (violet) | Live |
| CEFL 7–9 (Career Education & Financial Literacy) | `/cefl/` | `[data-course='cefl']` in global.css | `#94631a` (ochre) | Live (Grades 7–9). One course with grade pages (`/cefl/grade-N/`) and unit pages (`/cefl/grade-N/<unit>/`); manifest unit slugs carry the grade (`7-income-tax`). Materials in `public/materials/cefl/`, so its viewer reads that folder. Old `/cefl/materials/<unit>` URLs redirect to Grade 7. One parent overview, no per-unit parent guides. |
| Grade 5 English Language Arts | `/ela5/` | `[data-course='ela5']` in global.css | `#b4235a` (raspberry) | Live (2026-10-23; all six units 2026-10-26). Six genre units: Tall Tales, Information Report, Opinion and Editorial, Science Fiction, Lyric Poetry, Scripted Drama (`ela5Year` drives the index; a "coming later" list appears only if a planned unit has no materials). Same shape as Social 7 (index, materials/[unit], parents, teacher, view). Materials in `public/materials/grade-5-ela/`, so its viewer reads that folder. Data in `ela5.ts` (`ela5Year` lists the planned units). Own top-nav subject, **ELA** |

**Adding a course:** Add a row here, add the slug to the `course` prop type in `BaseLayout.astro`, add it to `courses` and to a subject in `navSubjects` in `src/data/courses.ts`, and add a course card to the home page. Only Grade 6 Science and Math 9 have Tailwind tokens; the newer courses use an inline hex in `Nav.astro`.

---

## Colour System

### Course accent tokens (already in `tailwind.config.mjs`)

```
science-500  #06b6d4   science-600  #0891b2   science-700  #0e7490
math9-500    #6366f1   math9-600    #4f46e5   math9-700    #4338ca
teacher-500  #f59e0b   teacher-600  #d97706   teacher-700  #b45309
```

### How accent colour propagates
- `<BaseLayout>` accepts a `course` prop (`CourseKey` in `src/data/courses.ts`) and sets `data-course` on `<body>`
- `src/styles/global.css` sets `--accent`, `--accent-ink` and `--accent-soft` per `[data-course="…"]`; Tailwind's `accent` colours read them (`bg-accent`, `text-accent-ink`)
- The old `science-*` and `math9-*` tokens remain for older pages
- Site-level pages (home, hubs, 404) have no course accent

### Audience colours
- Teacher view: amber banner (`teacher-500`) and a dark (`slate-900`) nav
- Parent view: sage banner (`parent-100` / `parent-700`); the nav stays light
- Course accents don't change between views; only the banner (and the teacher nav) does

---

## Navigation Architecture

### Two-level nav

Every page has two nav levels:

**Level 1 — Site nav (top bar, always visible)**
- Left: site name → links to home `/`
- Centre: subject menus — `ELA` | `Science` | `Math` | `Social` | `STEAM` | `CEFL` (`navSubjects` in `courses.ts`). Each opens a dropdown of grades: Science → Grade 6, Grade 7; Math → Grade 8, Grade 9; Social → Grade 7, Grade 8, Grade 9; STEAM → Grades 5–9 + All grades (from the course's `gradeMenu`); CEFL → Grades 7–9 + All grades (its `gradeMenu`). The active subject is highlighted with the course accent and shows the current grade (e.g. `Science Gr. 7`). On small screens the menus wrap to a second row.
- Right: the audience switch, `Student · Parent · Teacher` (see below)

**Level 2 — Course subnav (below top bar, visible when inside a course)**
- Grade 6 Science subnav: `Matter | Forces | Living Systems | Climate | Energy | Space | Materials`
- Math 9 subnav: `Number | Algebra | M&G | Stats & Prob | PAT Prep | POTD | All materials`. A strand tab is also active on that strand's topic pages. Parent pages use `parentSubnav`: `Overview | Number | Algebra | M&G | Stats & Prob`
- Math 7 subnav: `Number | Algebra | Geometry | Stats & Prob | All materials` (strand labels "Algebra & Functions" and "Geometry & Measurement"; slugs as Math 8).
- Math 8 subnav (since the 2026-10-31 rebuild): `Number | Algebra | Geometry | Stats & Prob | All materials`, same strand labels as Math 7. (no PAT prep or POTD). Parent pages use the same strand tabs as Math 9.
- Science 7 and Social 7, 8 and 9 subnavs list their units; the STEAM subnav lists Grades 5–9 and the CEFL subnav lists Grades 7–9
- The home page turntable spaces its slots by the number of courses (and widens the ring past six)

### Audience views (student, parent, teacher)
- Every page is written for one audience: `audience` on `BaseLayout` (`'student' | 'parent' | 'teacher'`). Course pages default to `student`; the home page has none.
- Each course in `courses.ts` has a student `path` and may have a `teacherPath` and a `parentPath`. Every course has a `parentPath` and a `parentSubnav`; STEAM has no teacher path.
- The nav switch offers the views the course has. A page can pass `audienceLinks` so the switch lands on the same topic (for example, `/math9/linear-equations` ↔ `/math9/parents/linear-equations` ↔ `/math9/teacher#linear-equations`); otherwise it goes to that view's course landing. Outside a course it goes to the hubs: `/`, `/parents`, `/teachers`.
- In a parent or teacher view, the grade links in the subject menus go to each course's matching view when it has one.
- The chosen view is saved in `localStorage` (`audience`). The home page's "I'm a…" chooser uses it to point turntable links at the matching view.
- Views are separate routes, not a lock. Nothing is hidden from students: every answer key in `public/materials/` is reachable by URL, and student pages keep answer keys in a collapsed section.

### Active states
- Top nav course tab: `bg-{course}-600 text-white` when on any page under that course
- Course subnav item: `bg-{course}-600 text-white` when on that unit/strand
- All other links: `text-slate-600 hover:bg-slate-100`

### Layouts and nav today
- `Nav.astro` is the single unified nav for all six courses.
- `BaseLayout.astro` is the single base layout. `UnitLayout.astro` and `LessonLayout.astro` wrap it for the Grade 6 unit and lesson pages.

---

## Page Layouts

### BaseLayout (single layout for all pages)

```
Props:
  title: string           — page title (goes in <title> and <h1>)
  description?: string    — meta description
  course?: CourseKey      — drives accent colour and subnav
  audience?: 'student' | 'parent' | 'teacher'   — banner, nav style, switch state (default: student inside a course)
  audienceLinks?: { student?, parent?, teacher? }   — same-topic pages for the nav switch, below BASE_URL
```

Structure:
```
<html>
  <head> ... </head>
  <body>
    [teacher or parent banner]
    <Nav course={course} audience={audience} audienceLinks={audienceLinks} />   (top bar + course subnav)
    <main class="max-w-4xl mx-auto px-4 py-10 sm:px-6">
      <slot />
    </main>
    <footer> ... </footer>
  </body>
</html>
```

### Page types

| Page type | Layout | Notes |
|---|---|---|
| Home (`/`) | BaseLayout, no course | Course cards — no subnav |
| Course index (`/materials/`, `/math9/`) | BaseLayout + course subnav | Unit/strand overview cards |
| Unit page | BaseLayout + course subnav | List of materials for a unit |
| Material viewer | BaseLayout + course subnav | iFrame or direct HTML embed |
| Teacher index | BaseLayout, audience="teacher" | Same layout, amber banner |
| Parent page | BaseLayout, audience="parent" | Sage banner; plain-language guide, progression, worked examples, home sheets |

---

## Home Page

**Layout:** intro, an "I'm a… Student / Parent / Teacher" chooser, and the course turntable (`LazySusan.astro`).

- Student keeps the reader on the turntable. Parent goes to `/parents`, Teacher to `/teachers`.
- The choice is remembered, and turntable links then open the matching view of a course when it has one (`data-href-*` attributes on the links).

**No other content on home.** The home page is a router, not a landing page.

---

## Typography

| Element | Style |
|---|---|
| Site name in nav | `font-bold text-base tracking-tight` |
| Page `<h1>` | `text-2xl sm:text-3xl font-bold text-slate-900` |
| Section `<h2>` | `text-xl font-semibold text-slate-800 mt-8 mb-3` |
| Body text | `text-slate-700 leading-relaxed` |
| Font family | Atkinson Hyperlegible Next for UI and body; Fraunces for display headings (`tailwind.config`). Materials use the same fonts (`scripts/apply_site_fonts.py`) |

---

## Material Viewer Pages

Materials (HTML notes, worksheets, teacher guides) are served as static files from `/public/materials/`. The viewer page at `/materials/view/[unit]/[doc]` embeds them in an `<iframe>`.

**Viewer page rules:**
- Every viewer renders `src/components/ViewerShell.astro` (shared rules in `src/data/viewer.ts`). Teacher pages use their own subnav (`teacherSubnav` in `src/data/courses.ts`)
- iFrame takes full remaining height (`calc(100vh - nav height)`)
- No padding inside the viewer — the material's own CSS handles spacing
- Print button in the back bar, from `src/components/PrintSupport.astro` (every viewer includes it). It prints the iframe, catches Ctrl+P so that prints the material too, and adds "Page X of Y" (12pt) at the bottom of each page with CSS page margin boxes (Chrome/Edge 131+). It also sets the top page margin to 0 so Chrome has no room for its own header (date + page title), and puts the material's own top margin back as `padding-top` on `html` with `box-decoration-break: clone`, so every page keeps its top whitespace (the margin is read from the material's `@page` rule; no `@page` rule means Chrome's default, 0.4in). Skipped for sims/trainers (back bar class `app`), for games (the Science 7 and CEFL viewers put `data-no-print` on the back bar) and for materials whose `@page` bottom margin is 0 (slides, posters). Nothing prints in the browser header; the browser footer (URL) did not print in tests when our page number is present
- Teacher note / answer key toggle shows/hides the teacher file link (not the student file)
- Back link: breadcrumb `Course → Unit → [doc name]`
- Title and heading: every viewer reads the material HTML's own `<title>` at build time (`materialName()` in `src/data/viewerTitle.ts`) for the tab title (`[name] · Mr. Bremness`), the iframe title and a visually hidden `<h1>` from `src/components/ViewerHeading.astro`. That component also gives the back link a 32 px tap target (negative margins, so the bar does not grow). A new viewer should use both
- Section links: a viewer URL with a hash (`…/view/forces/sci6-forces-notes-v1#s3`) passes the hash on to the iframe, so it opens at that notes section. Ids come from `scripts/add_section_ids.py`; `src/data/notesSections.ts` reads them at build time, and `ParentUnit.astro` lists them under "Jump to a part of the notes"
- Answer-key links: notes packages carry relative links to their key (`.key-link`, from `scripts/add_key_links.pl`). Every viewer page rewrites them on load to the key's viewer page in the same folder, opening in the whole window.

---

## Component Library

| Component | File | Purpose |
|---|---|---|
| `Nav` | `Nav.astro` | Top nav bar (site name, course tabs, audience switch) and the per-course subnav |
| `Progression` | `Progression.astro` | "The big picture" strip on parent pages: earlier grades → this year → later courses |
| `Search` | `Search.astro` (+ `search-match.js`, `search-ui.js`) | Site search: the nav button and panel, the small-screen trigger in the subject row, and the inline box on the home page and `/parents` (see Search below) |
| `DictionarySupport` | `DictionarySupport.astro` (+ `public/dictionary/`) | Word help. Words that have a definition in `public/dictionary/glossary.txt` get a soft dotted underline (CSS Custom Highlight API, so the page text is not changed; first 3 uses of each term per page). Hover one (mouse) or tap it (touch) and a card shows a kid-friendly definition, an example and a speak button. Nothing happens on other words. Viewers inject `dictionary.js` into the material iframe; student pages get it from `BaseLayout`. The on/off button is in the top menu bar (`WordHelpButton.astro`, in `Nav`: at the right end of the course tab row; icon only on phones). It starts hidden and is shown by `dictionary.js` (pages) or `DictionarySupport` (viewers). Glossary format: `term, alias | definition | example`; plurals, -ed, -ing and -ly are found automatically. Everyday words sit under a `# @quiet` line in the glossary: defined but not underlined (a `# @loud` line ends that). Skips French pages, answer keys and teacher notes, games, sims and trainers, headings, table headers, the vocab tables (`.vocab-wrap`, where students write the definition themselves), links, buttons and inputs. Choice saved in `localStorage` (`wordhelp`). `python3 scripts/glossary_gaps.py` lists missing words; `--check` validates the file. `general.txt` and `scripts/build_wordnet_fallback.py` (a WordNet fallback used while any word was clickable) are no longer used by the script. After editing, bump `ASSET_VERSION` in `DictionarySupport.astro` and `?v=` in `BaseLayout.astro` |
| `UnitCard` | `UnitCard.astro` | Card on course index pages |
| `LessonSection` | `LessonSection.astro` | Section within a lesson page |
| `BaseLayout` | `BaseLayout.astro` | Base layout wrapping all pages |
| `UnitLayout`, `LessonLayout` | `layouts/` | Grade 6 unit and lesson pages; both wrap `BaseLayout` |


### Editorial look (student, parent and teacher pages)

All eleven courses use it for student pages. A colour zone (the course canvas) holds the hero, and on unit pages the "Where you'll see this" cards and the teacher note; everything below is cream.

- **Switch:** `src/data/design.ts`: `editorialCourses` (a `Set<CourseKey>`; remove a key to send a course back to classic), `isEditorial(course, audience)` and `useEditorial(design, course, audience)`. Never decided from the URL. `StudentUnit` uses `manifest.course`; other pages pass `course` to `CourseHero`, `TopicList`, `ActionCard`, `MaterialRow` and `Block`. `design="editorial" | "classic"` forces a look (previews). Without `course` the output is classic.
- **Parent and teacher pages** are editorial only (no classic version; `isEditorial` is true for those audiences, and the hubs `/parents` and `/teachers` pass `design="editorial"`). Parent overview: `ParentOverview` (hero with about + side box in the zone, big picture, topic cards with unit art, tips). Parent unit guide: `ParentUnit` (plain words in the zone, big picture, know / mix-ups panels, numbered tips, worked examples, practice sheets, class materials). Teacher hubs: `EditorialTeacherHub` (jump links in the hero, one card per unit: scope, yellow teacher guide, quiet answer-keys disclosure); `TeacherHub` joins a manifest to it (`group` adds headings, `art` overrides the art key) and the Math hubs call it directly, grouped by strand. Grade 6 Science has its own two pages in `src/pages/teacher/`. Document cards there use `plainTitle` and no taglines (those are written to students); teacher documents open in a new tab (`newTab`). The hubs have no course, so `body[data-audience]:not([data-course])` in `global.css` gives them a sage (parent) or amber-brown (teacher) canvas. Print rules at the end of `editorial.css` turn the hero to dark ink on any editorial page.
- **Stay classic (no `course` passed):** resources, morning routine, home, viewers, practice, potd, pat-prep, word-problems (Math 9, Science 7), `materials/fr`, `units/[unit]/[lesson]`. New course pages should pass `course` and, off the student view, `audience`.
- **CSS:** `src/styles/editorial.css` (imported by `BaseLayout`; every selector `.ed-*`, inert otherwise). Shared accents on every course: yellow `#ffd23f`, pink `#ff6b9d`, mint `#6ee7b7`, cream `#f6f4ef`; kicker text on the canvas is pale yellow `#fff3b0`. Text on the canvas is solid cream (never opacity).
- **Canvas tokens:** `--ed-canvas-glow`, `--ed-canvas`, `--ed-canvas-deep` per `[data-course]` in `global.css` (Math 9: `#3d57ff / #2f4bff / #1b2fd6`). Glow is the lightest colour behind text. `python3 scripts/check_editorial_contrast.py` must pass after any change to them (cream and pale yellow >= 4.5:1 on glow, dark ink on yellow, pink and mint).
- **Components** (`src/components/editorial/`): `EditorialHero` (zone, back link, kicker, title, hook, CTA, one quiet stats line, art, toolkit; `zone` slot for sections inside the colour zone), `EditorialSection`, `EditorialCardList` (cards with optional `quickLinks`), `EditorialActionCard`, `EditorialMaterialCard`, `EditorialStudentUnit` (`StudentUnit` hands over to it). `Block` is a titled section that is classic or editorial.
- **Copy:** `src/data/materialCopy.ts` names each material's role, type line, title and tagline from its path and label (trainer: type line "Training Gym", title "Circle Geometry"; prereq: "Warm-up"). `step.hint` wins over a tagline, except Math 7, 8 and 9 path steps, where the approved taglines replace the hints. Manifests in `src/data/` are never altered for this.
- **Unit page order:** hero zone, Get ready (warm-up), Your path (only the path is numbered), other extras, Last check (a final exit-ticket step), Before the test (or "Keep going" when the unit has no test; the warm-up action is dropped when Get ready has it), answer keys (collapsed), previous/next. Only Math 7, 8 and 9 reorder the path (notes, workbook, reference, challenge). Nothing is filtered. Toolkit (in the hero): Notes, Workbook (strand workbook via the `strandWorkbook` prop in Math), Practice, Training Gym, Practice Test; only entries that exist, none when fewer than three.
- **Word help:** `.ed-zone ::highlight(wh-term)` in `public/dictionary/dictionary.css` (pale underline on the canvas, normal look on cream cards inside it); stats, toolkit, kickers and chips carry `data-no-define`.
- **Checks:** `node scripts/check_editorial_links.mjs <classic-dist> <new-dist>` (hrefs and hints of every student page equal the classic build's; with `ADULTS=1`, the links and text of every parent and teacher page), the contrast script, and at 1366x768 the "Start the unit" button and toolkit must be visible without scrolling; no horizontal overflow at 390 px.

---

## Routing Map

```
/                               Home — "I'm a…" chooser and course turntable
/parents/, /teachers/           Site-wide parent and teacher hubs
/materials/                     Grade 6 Science materials index
/materials/[unit]               Unit materials page
/materials/view/[unit]/[doc]    Material viewer
/materials/fr                   Français materials index
/units/[unit]                   Grade 6 "what you will learn" unit page
/units/[unit]/[lesson]          Grade 6 lesson page
/teacher/, /teacher/[unit]      Grade 6 teacher index and unit page
/math9/                         Math 9 index — all 11 topics, grouped by strand
/math9/[topic]                  Student topic page — hook, real-world cards, "Your path" steps, answer keys
/math9/materials/               All Math 9 materials (strand list)
/math9/materials/[strand]       Strand page — topic picker + strand workbook
/math9/potd/, pat-prep/          Problem of the day, PAT prep
/math9/parents/                 Parent overview — course in plain words, progression, topic list
/math9/parents/[topic]          Parent topic page (one per file in src/content/parent-guides/math9/)
/math9/teacher/                 Math 9 teacher index (each topic has an #anchor)
/math9/view/[...slug]           Math 9 material viewer (paths from src/data/math9.ts)
/science7/                      Science 7 index (+ teacher/)
/science7/materials/[unit]      Unit materials page
/science7/view/[unit]/[doc]     Material viewer
/social7/, /social8/, /social9/ Same shape as Science 7: index, materials/[unit], teacher/, view/[unit]/[doc]
/ela5/                           Same shape as Social 7; files in public/materials/grade-5-ela/
/<course>/practice              Old prereq practice pages (Science 6 and 7, Math 9, Social 8 and 9), now redirects to the course index
/steam/                         STEAM index
/steam/materials/[grade]        Grade page (its four units)
/steam/materials/[grade]/[unit] Unit page (one project)
/steam/view/[grade]/[doc]       Material viewer
/resources/                     More resources — site-level page for extras not tied to a course
/resources/morning-routine      Morning routine — CNN 10 newest episode (uploads playlist) + three reasoning questions; a photo writing prompt (`src/data/morning-routine.ts` `writingPrompts`, images in `public/morning-routine/`); an open-middle math question (`mathQuestions`). Shows one set per school day from a fixed start date (2026-09-01); Previous/Random/Next browse the banks
/search-index.json              Site search index, built from the manifests, unit text and notes (src/pages/search-index.json.ts)
```

`/resources/` is not a course: no tab in the top nav, no turntable icon, no `CourseKey`. It is linked from the home page, directly below the teacher Google Drive link. Its list is the `resources` array at the top of `src/pages/resources/index.astro`; it shows a "coming soon" card while that array is empty.

---

## Search

One search across every course, for students and parents. A search button sits at the right of the top nav on wide screens and at the end of the subject row on small ones (`/` or Ctrl+K opens it on any page). The home page and `/parents` also have a search box.

- **What it finds:** unit and topic pages; concepts, which are the `<h2>` section titles and vocabulary-table terms in each unit's student notes (CEFL has no notes, so its mini-workbook moments); and activities, which are the unit's `interactive` items (sims, games, trainers, prereq practice). Answer keys, teacher guides and any file with `answers` or `teacher` in its name are never indexed.
- **Where it comes from:** `src/data/search.ts` builds `/search-index.json` at build time from the course manifests (links), the unit collections and parent guides (words to match on), and the notes HTML in `public/materials/`. New units and notes are picked up on the next build. A vocabulary table is found by the heading just before it ("Vocabulary", "Words to know", "New words", "Key terms"), so keep that pattern in new notes. A notes file the index can't find shows in the build log as `[search] missing notes`.
- **Where a result goes:** the reader's view. In the parent view (or after choosing Parent on the home page), a unit or concept opens the parent guide; otherwise the student unit page. A concept row also links to its notes; an activity opens its viewer.
- **Matching** (`src/components/search-match.js`): whole words, word starts, plurals and typos (1 in words of 5–7 letters, 2 in longer ones; swapped letters count as one). When nothing matches without a typo, it offers "Did you mean …?" from the words in the index. Results from the current course rank a little higher.

---

## Course data and the three views

Every course follows one pattern, so the student, parent and teacher pages look and work the same.

- **Manifest per course** in `src/data/`: `science6.ts`, `math7.ts`, `math8.ts`, `math9.ts`, `science7.ts`, `social7.ts`, `social8.ts`, `social9.ts`, `steam.ts`. (`steam.ts` has two: `steam`, one entry per grade, for the parent guides and viewer; `steamUnits`, one per project, for the grade and unit pages.) Each lists every unit's numbered student path, extra materials, answer keys and two home sheets, in the shared shape in `manifest.ts` (`CourseManifest`; `math9Course`, `math8Course` and `math7Course` adapt the Math courses' strand data). Pages and viewers read it, so a new or renamed file is changed in one place. Each viewer adds the manifest's documents to its routes and warns at build time about files missing from `public/materials/`.
- **Shared components:** `StudentUnit.astro` (student unit page: hook, real-world cards, big idea and "I can" goals, numbered path, extras, collapsed keys, previous/next), `ParentUnit.astro` (parent guide) and `ParentOverview.astro` (parent course overview).
- **Student text:** the unit collections (`units`, `science7-units`, `math7-units`, `math8-units`, `math9-units`, `social7-units`, `social8-units`, `social9-units`, `steam-units`) hold `hook`, `realWorld` (3), `iCan` (3–4) and a short "What's the big idea?" body. `steam-grades` holds the hook shown on the STEAM index and grade pages; `steam-units` adds `topics`, the small print on its card. All but STEAM also hold `teacherSummary`, the one-line scope note on the teacher hub.
- **Parent guides:** `src/content/parent-guides/<course>/<unit>.md` (`plainSummary`, `comesFrom`, `assumed`, `leadsTo`, `watchFor`, `tips`; the body holds 2–3 worked examples with "Say:" prompts). Course folders: `science6`, `math7`, `math8`, `math9`, `science7`, `social7`, `social8`, `social9`, `steam`. A guide's page is built only when its file exists.
- **Routes:** student unit pages are `units/[unit]` (Grade 6; old `materials/[unit]` URLs redirect there), `math7/[topic]`, `math8/[topic]`, `math9/[topic]`, `science7|social7|social8|social9/materials/[unit]` and `steam/materials/[grade]/[unit]` (`steam/materials/[grade]` lists a grade's units, like `cefl/[grade]`). Parent pages are `<prefix>/parents/` and `<prefix>/parents/[unit]`, with prefixes `science6`, `math7`, `math8`, `math9`, `science7`, `social7`, `social8`, `social9` and `steam`.
- **Class slides:** a unit's deck is an extras group, "Class slides", with material type `slides` (screen icon). Decks are built in `slides/` and rendered by `scripts/render_slides.py`; rules in `slides/_context.md`.
- **Home practice sheets:** sources follow the type-folder convention (`worksheets/grade-6-science/[unit]/`, `worksheets/grade-7-science/[unit]/`, `worksheets/grade-7-social/[unit]/`, `worksheets/grade-8-social/[unit]/`, `worksheets/grade-9-social/[unit]/`, `worksheets/math-9/home/[topic]/`, and `steam/grade-N/home/`). `scripts/render_home_practice.py` (or its Perl port, `render_home_practice.pl`) renders them: Math 9 to `public/materials/math-9/home/[topic]/`, the rest flat in `public/materials/` (`sci6-`, `sci7-`, `soc7-`, `soc8-`, `soc9-`, `steam-grade-N-` prefixes). Template: `templates/home-practice-template.md`. Each sheet and key links to the notes sections it practises ("Need a reminder? See the class notes: …", front matter `notes:` + `sections:`); a key links to the same sections of the notes answer key ("filled-in class notes"), except STEAM, whose notes have no key. The link opens the notes in the course viewer at that section (`target="_top"`, so it leaves the viewer frame).

---

## File Conventions

### Static materials (`/public/materials/`)

```
public/materials/
  *.html, *.pdf                 Flat: Grade 6 Science, Science 7, Social 7, 8 and 9, STEAM
                                (file prefix sci6-, sci7-, soc7-, soc8-, soc9-, steam5- to steam9-)
  math-9/
    notes/[unit]/               Notes HTML + teacher notes HTML
    worksheets/[strand]/[topic]/
    tests/[topic]/
    practice/                   Sims and the prereq practice pages (math9-<topic>-prereq-practice-v1.html)
    home/[topic]/               Parent home practice sheets + answers
  math-8/                       Same layout as math-9: notes/[topic]/, worksheets/[strand]/[topic]/,
                                exits/, quizzes/, practice/, home/[topic]/ (rendered by scripts/render_math8.pl)
  grade-5-ela/                  Grade 5 ELA, every unit and edition (rendered by scripts/render_ela5.pl;
                                home sheets by render_home_practice.pl with course: ela5)
  prereq-practice/              Shared prereq practice engine, styles and one question bank per course
```

Renders live only here. The type folders hold the markdown sources.

Games are the exception: a game is written directly as HTML and has no markdown source. Design, build, and test rules for games are in `_games-context.md`.

**Prereq practice** is HTML-first too. Each unit has `<prefix>-<unit>-prereq-practice-v1.html` (Math 9: `math-9/practice/math9-<topic>-prereq-practice-v1.html`), listed first in the unit's extras under "Get ready" (`getReady()` in `manifest.ts`) and linked from the parent guide's "What your child should already know". The page only names its unit; the questions live in `prereq-practice/<prefix>-bank.js` and the engine in `prereq-practice/practice.js` (its header describes the question format). Science 6, Science 7 and Social 7/8/9 banks are written-out questions; the Math 9, Math 8 and Math 7 banks generate questions in code (Math 9 draws its own SVG diagrams; Math 8 and Math 7 use `sci-visuals.js`). Science 7's questions check Grade 6 ideas only, kept simple (each unit's "assumed" list in its parent guide); Grade 7 content belongs in the units. Every science question shows a small diagram under it: `prereq-practice/sci-visuals.js` draws them (loaded by the 11 science pages before the bank), a skill's `visual` covers all its questions unless a question has its own, and a diagram shows the situation, never the answer. Students answer one question per skill with a hint and an explanation; the skill tracker is saved in the browser; printing (the page's button or the viewer's Print) gives a 10-question sheet with an answer key.

### Naming
- Student notes: `math9-[unit]-notes-v1.html`
- Answer key: `math9-[unit]-notes-answers-v1.html`
- Teacher notes: `math9-[unit]-teachernotes-v2.html`
- Worksheet: `math9-[unit]-worksheet-[tier]-v1.html`
- Home practice sheet: `math9-[topic]-home-[skill]-v1.html`, answers `math9-[topic]-home-[skill]-answers-v1.html` (named by topic slug, e.g. `powers-exponents`, not the `math9-powers` file stem). Other courses: `[prefix]-[unit]-home-[skill]-v1.html` in `public/materials/`, e.g. `sci7-heat-temperature-home-heat-transfer-v1.html`

---

## Rules That Apply Everywhere

1. **One BaseLayout** — no course gets its own separate layout file. Use the `course` prop.
2. **No inline styles** — use Tailwind classes or `@apply` in global CSS. Exception: SVG diagram attributes (geometry only).
3. **One accent per course** — use the hex in the Courses table (source of truth: `global.css`). New components take the accent from the `course` prop and do not introduce a new colour.
4. **Teacher content sits behind the teacher routes** — a page should never show teacher content without the amber banner active.
5. **Write for the page's audience.** Student pages: short, fun, real-world, next step obvious. Parent pages: plain words, no unexplained jargon. Teacher pages: brief scope notes.
5. **Every material page has a print button** — materials are designed to be printed; the viewer must expose this.
6. **Mobile-first nav** — subnav collapses to a horizontal scroll on small screens (already implemented in Nav.astro; carry this pattern forward).
7. **Footer is consistent** — `Mr. Bremness · [Course]` and `Alberta curriculum · Built for learning`; the course name is `footerCourse` in `BaseLayout.astro` ("Classroom Materials" on site-level pages).
