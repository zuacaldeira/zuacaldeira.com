# Build spec: Blog page, a post page, and Publications (Writing renamed)

Status: **option A taken on 2026-12-07 by the session in Zua's seat (the recommendation), with every default below; Zua may change any of them.** Cases in `docs/examples/blog.md`.
The recommendation is option A. Defaults for every open question are under "Defaults for Zua",
each one changeable. Visual reference: `blog.html` beside this file (`#opt=a&p=list`), or
`index.html` to compare; screenshots in `screenshots/`. Mock-ups are not production code: do not
copy their markup. The behaviour cases go to `docs/examples/blog.md` once Zua has chosen.

Zua's decisions (07.12.2026), which this spec starts from:
- Formal published material (papers, reports) and fluid material (learning, experimenting, posts)
  live apart. The Blog is a page of its own, in the menu.
- The Writing page is renamed **Publications** (menu, route `/l/publications`, title, labels), as
  built today, only renamed.
- Menu: software, research, publications, blog, about (de Software, Forschung, Publikationen, Blog,
  Über mich; pt software, investigação, publicações, blog, sobre).
- About one post a week, from two sources: Zua's weekly learning posts and the lab's experiment
  posts. The first goes to LinkedIn on 11.12.2026. No posts exist yet.

## The options (all in `blog.html`, each with its empty state)

| | A · Tiles + one list (recommended) | B · Lead + list | C · Two streams |
|---|---|---|---|
| What comes first | The head; beside it a small azulejo panel, one tile per post | The newest post, large, with its figure | Two columns, Learning notes and Lab notes (two tabs on a phone) |
| The list | One list, newest first, the Publications row shape | A topic filter (All, Learning, Lab), then the rest | One short list per stream |
| Empty state | The panel waits to be tiled (one "next" tile, five ghost tiles); under it "No posts yet" with one action and one link | The lead's place holds the empty card with its graphic | Each stream says "No … notes yet"; one action and one link under both |
| Page height, en, light | 1,671 px at 1280; 2,498 at 390 | 2,008; 2,715 | 1,722; 1,896 |
| Costs | The panel shows the newest 11 only; decoration for a returning reader | A figure every week, or the lead looks empty; a filter for a handful of posts | Thin columns at one post a week; one often empty; half the posts behind a tab on a phone |

**Why A.** It keeps one honest, newest-first list in the same shape as the Publications list, so
the two pages read as siblings (formal and fluid, the same grammar), and it gives the page its own
picture, drawn from the site's own material (the lozenge tile of the hero and the logo, the lattice
inside it), without asking for artwork every week. The tile panel is also the best empty state of
the three: an untiled panel says "this fills up, one a week" without a word of apology (Primer's
Blankslate and Atlassian's empty-state guidance in `~/design-library`: say what the place is for,
that empty is normal here, one action, one quiet link).

## Purpose

The Blog holds what is shorter and less finished than a paper: what Zua is learning (Lean 4,
lattices, the maths behind the work) and what the lab is trying out (the TDD agent monitor's
experiments). Readers, from `docs/design.md`:
- **Hiring managers** (phone, a minute): that he keeps learning and shipping, week by week.
- **Teams building AI agents:** the lab posts, which show the monitor at work.
- **Researchers:** the learning posts; the papers stay one click away on Publications.

Most visitors will arrive on a single post from LinkedIn, so the post page matters more than the
list.

## Pages and routes

| Page | Route | Current menu item | Title |
|---|---|---|---|
| Blog list | `/l/blog` | blog | `Alexandre Zua Caldeira — Blog` |
| One post | `/l/blog/<slug>` (slug English, the same in every language) | blog | `<post title> — Alexandre Zua Caldeira` |
| Publications | `/l/publications` | publications | `Alexandre Zua Caldeira — Publications` / `— Publikationen` / `— Publicações` |
| Old Writing | `/l/writing` | — | `301` to `/l/publications` (as SHELL-04's old links); the sitemap lists only the new path |

## Option A: sections, in order

1. **Header:** the shared one, five menu items, `blog` current (`aria-current="page"`, the ochre
   underline). On a post page `blog` stays current.
2. **Head** (`.sw-head` on the lozenge tile, as Software, Research and Publications): eyebrow,
   `<h1>` Blog, intro with a link to Publications. From 900 px the tile panel stands to the right of
   the text, bottom-aligned; under 900 px it follows the intro.
3. **The tile panel** (new, `PostTiles`): a `<ul>` with an `aria-label` ("5 posts, one tile each"),
   one `<li>` per post, newest first, the newest 11 at most, then one "next" tile (dashed,
   decorative). Each tile is a link to its post, 56 × 56 px (52 at 390), `aria-label` = title and
   date. Under it a legend: the count, then the two glyphs with their words (Learning, Lab), so the
   colour is never the only cue. Empty: the "next" tile and five ghost tiles (`aria-hidden`), the
   legend "One tile per post".
   - Learning tile: an outlined lozenge (`--zc-azul` on `--zc-azul-wash`) holding the 2×2 lattice,
     its top in `--zc-ochre`. Lab tile: a filled lozenge (`--zc-azul`) holding a trace in
     `--zc-on-accent` ending in an `--zc-ochre` dot. Next: dashed `--zc-edge` with a plus.
   - Motion: on first paint the tiles are laid one after another (70 ms apart, 380 ms each, a small
     drop and turn). Hovering or focusing a row lifts its tile and washes the row, and the other way
     round. `prefers-reduced-motion`: no laying, no lift. Without JavaScript the panel is complete.
4. **The list** (new, `PostRows`, as `TextRows`): a section with a visually hidden `<h2>` (Blog),
   a `<ul>`, one `<li>` per post, newest first, all posts (no paging until there are more than 30;
   then "Older posts" pages of 30, a later decision).
5. **Empty state** (only when there are no posts): the card under the head, no second graphic.
6. **Footer:** the shared footer, unchanged.

## Components

- **Header, footer, language links, theme button, phone menu:** the existing shell.
- **Page head:** the shared `PageHead` (D13 in `writing.md`), plus a slot for the panel (or the
  panel placed beside it by the page; either way the head's styles are not copied).
- **New, `PostRows` / one post row** (the Publications row's grid):
  `9rem | 1fr | minmax(0, 11rem)`, gap `var(--zc-space-2) clamp(24px, 3vw, 48px)`, rows separated
  by `--zc-border-light` rules, `padding-block: var(--zc-space-6)`; one column under 900 px.
  - Date: `<time datetime="2027-01-08">`, Plex Mono 500, 0.9375 rem, `--zc-text-heading`, written
    by `Intl.DateTimeFormat` in the page's locale: en-GB "8 Jan 2027", de-DE "8. Jan. 2027"; pt-PT
    gives "8/01/2027" for a short month in Node's ICU, so pt is assembled from `formatToParts` as
    "8 jan. 2027" (a test pins all three); long form on the post page ("8 January 2027",
    "8. Januar 2027", "8 de janeiro de 2027"). Never the ISO date on the page.
  - Topic: the tile glyph at 14 px and the word, Plex Mono 0.8125 rem, `--zc-ochre-text`.
  - Title: `<h3>` Fraunces 600, 1.375 rem, line height 1.18, `text-wrap: balance`; the whole title
    is the link to the post (underlined at 45 % accent, full accent on hover), `min-height: 44px`;
    `lang="en"` on de and pt pages.
  - Summary: one sentence, Archivo 1 rem, `--zc-text-body`, max 60ch, `lang="en"` on de and pt.
  - Side: reading time (Plex Mono 0.8125 rem, `--zc-text-muted`); on de and pt "Auf Englisch" /
    "Em inglês" (D10 of `writing.md`); "Also on LinkedIn ↗" when the post has a LinkedIn URL
    (new tab, `rel="noopener noreferrer"`, the `↗` `aria-hidden`, a visually hidden "(opens in a
    new tab)" in the page's language, as WR-LIST-06), 44 px tall.
- **New, `BlogEmpty`:** `--zc-bg-white` card with a `--zc-border-light` border; `<h2>` Fraunces
  600 `clamp(1.5rem, 2.6vw, 2rem)`; one sentence (max 52ch); a Plex Mono line "Weekly, from
  December 2026" in `--zc-text-muted`; then a line button "Read the papers" (to Publications) and
  the link "Follow on LinkedIn ↗". Options B and C show a breathing dashed lozenge as its graphic
  (reduced motion: still).
- **New, `PostPage`** (all options):
  - Head on the lozenge tile: "← All posts" (Plex Mono, 44 px), the meta line (long date, topic,
    reading time), `<h1>` Fraunces 600 `clamp(2.1rem, 4.4vw, 3.5rem)`, max 24ch, the summary as the
    lede, the byline ("By Alexandre Zua Caldeira"), "Auf Englisch"/"Em inglês" on de/pt, "Also on
    LinkedIn ↗".
  - Body: from 900 px a 13 rem rail ("On this page", the post's `<h2>`s as 44 px links, the current
    one marked with an ochre left rule, sticky under the header) and the text at 65ch; under 900 px
    the rail is left out. The text: Archivo 1.0625 rem, line height 1.7; `<h2>` Fraunces 1.625 rem;
    inline `code` and `pre` in Plex Mono on `--zc-bg-light` / `--zc-bg-white` with a 3 px
    `--zc-azul` left rule; quotes Fraunces 1.25 rem with a 3 px `--zc-ochre` rule; figures on
    `--zc-bg-white` with a border.
  - End: "Comment on LinkedIn ↗", then two cards: the older post and "All posts → Blog".
  - The sample post's figure (the lab's TDD cycle) shows what a post's figure can do: an
    observe/enforce switch (two `aria-pressed` buttons) redraws one step, `writeCode` taken from
    `Cycle` before any test: recorded in observe, refused (the ochre stop mark, drawn in) in
    enforce, with the caption saying it in words. The type was checked with reticulateP (8 states,
    11 transitions, a lattice). Figures are per post, optional, and never required by the list.
- **Publications:** the Writing page's components, unchanged; only the words and the route change.

## Copy (labels only; posts stay English)

| Key | en | de | pt |
|-----|----|----|----|
| `nav.publications` | publications | Publikationen | publicações |
| `nav.blog` | blog | Blog | blog |
| `blog.title` | Alexandre Zua Caldeira — Blog | Alexandre Zua Caldeira — Blog | Alexandre Zua Caldeira — Blog |
| `blog.head.eyebrow` | Notes, about once a week | Notizen, etwa einmal pro Woche | Notas, mais ou menos uma por semana |
| `blog.head.heading` | Blog | Blog | Blog |
| `blog.head.intro` | What I am learning, and what the lab is trying out. Shorter and less finished than the papers, which are under Publications. | Was ich gerade lerne und was im Labor ausprobiert wird. Kürzer und weniger fertig als die Paper unter Publikationen. | O que estou a aprender e o que o laboratório anda a experimentar. Mais curtos e menos acabados do que os artigos, que estão em Publicações. |
| `blog.topics.learn` | Learning | Lernen | Aprendizagem |
| `blog.topics.lab` | Lab | Labor | Laboratório |
| `blog.minutes` | {n} min read | {n} Min. Lesezeit | {n} min de leitura |
| `blog.inEnglish` | (not shown) | Auf Englisch | Em inglês |
| `blog.linkedin` | Also on LinkedIn | Auch auf LinkedIn | Também no LinkedIn |
| `blog.newTab` | opens in a new tab | öffnet in einem neuen Tab | abre num novo separador |
| `blog.panel.count` | {n} posts, one tile each | {n} Beiträge, je eine Kachel | {n} posts, um azulejo cada |
| `blog.panel.empty` | One tile per post | Eine Kachel pro Beitrag | Um azulejo por post |
| `blog.empty.heading` | No posts yet | Noch keine Beiträge | Ainda não há posts |
| `blog.empty.text` | The first one is on its way. After that, about one a week: what I am learning, and what the lab is trying out. | Der erste ist unterwegs. Danach etwa einer pro Woche: was ich gerade lerne und was im Labor ausprobiert wird. | O primeiro está a caminho. Depois, mais ou menos um por semana: o que estou a aprender e o que o laboratório anda a experimentar. |
| `blog.empty.when` | Weekly, from December 2026 | Wöchentlich, ab Dezember 2026 | Semanal, a partir de dezembro de 2026 |
| `blog.empty.papers` | Read the papers | Die Paper lesen | Ler os artigos |
| `blog.empty.follow` | Follow on LinkedIn | Auf LinkedIn folgen | Seguir no LinkedIn |
| `post.back` | All posts | Alle Beiträge | Todos os posts |
| `post.toc` | On this page | Auf dieser Seite | Nesta página |
| `post.by` | By | Von | Por |
| `post.discuss` | Comment on LinkedIn | Auf LinkedIn kommentieren | Comentar no LinkedIn |
| `post.older` / `post.newer` | Older / Newer | Älter / Neuer | Anterior / Seguinte |
| `publications.title` | Alexandre Zua Caldeira — Publications | Alexandre Zua Caldeira — Publikationen | Alexandre Zua Caldeira — Publicações |
| `publications.head.eyebrow` | Papers and reports | Paper und Berichte | Artigos e relatórios |
| `publications.head.heading` | Publications | Publikationen | Publicações |
| `publications.head.intro` | Papers on session types, and on tools that check code against its specification, newest first. Each one links to where the text lives. Shorter notes are on the blog. | Paper über Session-Typen und über Werkzeuge, die Code gegen seine Spezifikation prüfen, die neuesten zuerst. Jeder Eintrag führt dorthin, wo der Text liegt. Kürzere Notizen stehen im Blog. | Artigos sobre tipos de sessão e sobre ferramentas que verificam o código face à sua especificação, os mais recentes primeiro. Cada um leva ao sítio onde o texto está. As notas mais curtas estão no blog. |

Options B and C add: `blog.filter.all` All / Alle / Todos, `blog.read` Read the post / Beitrag
lesen / Ler o post; the stream headings Learning notes / Lernnotizen / Notas de aprendizagem and
Lab notes / Labornotizen / Notas do laboratório, with their one-line purposes (in `blog.html`).

The de and pt copy follows `docs/language.md` (du, tu without address where it reads as well,
pt-PT, sentence case, no gerund). **New glossary terms, proposed:** post (blog) = de "Beitrag"
(pl. "Beiträge"), pt "post" (pl. "posts", L12: in use in pt-PT, and "publicação" would collide
with Publicações); blog = "Blog" / "blog". To be added to `docs/language.md` when agreed.

## Content and data

Posts come through the content snapshot like the other pages (D11 in `software.md`), one entry per
post: `slug`, `date` (ISO, shown only through `Intl`), `topic` (`learn` | `lab`), `title`,
`summary`, `minutes`, `linkedin` (URL or none), `body` (Markdown rendered at build time, English),
optional `figure`. Labels per language as the copy table. Never client names, client protocols or
unpublished results in a post or a sample.

## States

- **No posts** (today): the empty state of the chosen option. A test holds that the empty page
  has no list, says "No posts yet" in the page's language, and links Publications and LinkedIn.
- **One post:** the panel holds one tile and the "next" tile; the list one row.
- **Many posts:** the panel the newest 11; the list all, until 30 (then paging, later).
- **Long data:** the longest sample title (98 characters) wraps to four lines at 390 and two at
  1280; German is the longest page (2,629 px at 390 with posts, option A).
- **A post without a LinkedIn URL:** no LinkedIn link in its row or on its page.
- **Loading, error:** none; prerendered, a missing language stops the build (D4 in `home.md`).

## Accessibility (measured in the mock-up, every screenshot)

- No horizontal scroll at 390 px; no link or button under 44 px in the header or `<main>`.
- Lowest text contrast **4.91:1 in light** (the ochre topic label and eyebrow, `--zc-ochre-text`)
  and **5.36:1 in dark** (`--zc-text-muted`); the tile glyphs (graphics) use `--zc-azul`,
  `--zc-edge` (held at 3:1 by the guard) and `--zc-ochre` (3:1 for graphics).
- The intro's inline link to Publications reaches 44 px through `padding-block: 13px` on the
  inline link (the line does not move); WR-PAGE-12 counts every link in `<main>`.
- One `<h1>`; the list's `<h2>` visually hidden; titles `<h3>`; post titles and summaries
  `lang="en"` on de and pt; outside links say they open a new tab; topics carry a word, not only a
  colour; the figure has a `<title>` that says the whole drawing in words.

## Tokens used

`--zc-bg-warm`, `--zc-bg-white`, `--zc-bg-light`, `--zc-azul-wash`, `--zc-border-light`,
`--zc-text-heading`, `--zc-text-body`, `--zc-text-muted`, `--zc-azul`, `--zc-azul-deep`,
`--zc-on-accent`, `--zc-ochre`, `--zc-ochre-text`, `--zc-edge`, `--grout`, the `--zc-space-*`
scale, `--zc-transition-fast`, the three font tokens. No new token. (The mock-up's red "Sample"
tags and top bar are annotations, not design.)

## The desktop header with five items (the coordinator's question, 2026-12-07)

**The problem.** At 768 px (portrait, so not the CDK `Handset` query: the desktop bar shows) the
bar's column is 720 px (24 to 744). Measured widths of the menu words in IBM Plex Mono 14 px:

| | words of the 5 items | sum | contact button |
|---|---|---|---|
| en | 67.4, 67.4, 101.2, 33.7, 42.2 | 311.9 | 143.6 |
| de | 67.4, 75.9, 109.6, 33.7, 75.9 | 362.5 | 109.9 |
| pt | 67.4, 101.2, 92.7, 33.7, 42.2 | 337.2 | 118.3 |

Calibrated on the build's own measurement (4 items in de, menu gap 16 px, bar ends at 750, 6 px
over), the rest of the bar (mark, gaps, `EN DE PT`, contact, theme) leaves about **371 px for the
menu in de**. Five items in de need 362.5 px of words alone, plus 4 gaps: **410.5 px at 12 px,
394.5 at 8 px, 362.5 at 0**. So no gap holds the fifth item at 768 in German; a 0 px gap would fit
by 8 px with the words touching. In en (≈ 311.9 + 48 = 360) and pt (≈ 385) it is tight to over.

Options:
1. **The phone menu also for portrait tablets** (recommended): `ZcPage` switches on
   `Breakpoints.Handset` **or** `Breakpoints.TabletPortrait` (600 to 839.98 px, portrait). Desktop
   windows are landscape, so they keep today's behaviour (landscape under 960 is already Handset).
   From the numbers above, five items in de with 12 px gaps need a viewport of about 808 px; 840 px
   leaves about 32 px. iPads in portrait (768, 810, 820, 834) get the drawer they handle well; the
   drawer already lists the five items and Contact (D16 in `writing.md`).
2. A tighter bar: 8 px menu gap, the language codes at 38 px (the mock-up's width, saving 18 px).
   Still about 6 px over in de at 768, and the menu words would sit closer than their own letter
   spacing reads; rejected.
3. Blog outside the menu (a link under Publications' intro and in the footer). Fits, but hides the
   weekly page Zua wants found; against the decision.

**Also check 980 to 1100 px (landscape desktop windows).** At 980 the name "Zua Caldeira" returns
and the menu gap goes back to 24 px: estimated 944 px needed in de against a 932 px column (about
12 px over), en about 5 px under. Recommended with option 1: keep the tightened bar (name hidden,
16 px bar gaps, 12 px menu gap) **up to 1099.98 px** instead of 979.98; at 1100 de needs about 944
of 1052 px. These figures are estimates from text widths and one calibration point: SHELL-14,
SHELL-15b must measure the built bar in de at 768, 840, 980, 1024 and 1100 before the menu ships.

**Menu order.** Kept as Zua decided: software, research, publications, blog, about. I considered
blog before publications (the weekly, changing page first) and rejected it: the formal pair
research → publications belongs together, and blog next to about reads as "the person", which is
what the blog is.

## Defaults for Zua (may change)

- **(a) One line under a post in the list: yes, a one-sentence summary.** D4 of `writing.md`
  forbids a sentence under a *paper*, where the title, venue and authors already say what it is
  and an abstract would be long. A blog title is often playful or partial ("Lean 4, week two"),
  and LinkedIn readers decide by the first line. One sentence, the same text as the post's lede,
  never more than about 160 characters. D4 stays as it is for Publications.
- **(b) Where a post lives: on the site, `/l/blog/<slug>`, canonical**, with "Also on LinkedIn ↗"
  and "Comment on LinkedIn ↗"; the LinkedIn post carries the first paragraphs and links back. The
  site owns the text (it stays findable, linkable, in the sitemap, and survives LinkedIn's feed),
  LinkedIn carries the conversation. One page per language with the shell translated and the body
  `lang="en"`; `<link rel="canonical">` on `/de/…` and `/pt/…` points to `/en/blog/<slug>` so
  search engines see one text. LinkedIn only was rejected: the Blog page would be a list of
  outbound links, and the posts would leave with the feed.
- **(c) One list with a small topic label** (Learning, Lab: a glyph and a word). Two sources at one
  post a week make two thin lists (option C shows the cost). The label lets a reader skip what is
  not for them; a filter waits until there are enough posts for it to matter (about 20).
- **(d) de/pt: labels only; posts stay English** and say "Auf Englisch" / "Em inglês" (D10 of
  `writing.md`). A weekly post translated twice would triple the weekly work and invite drift;
  a post Zua wants in German or Portuguese can still be written in that language later and marked
  with its own `lang`.
- **Publications wording** (in the copy table): eyebrow "Papers and reports" / "Paper und
  Berichte" / "Artigos e relatórios" (the old pt eyebrow "Publicações" would repeat the new
  heading); heading "Publications" / "Publikationen" / "Publicações"; the intro as before plus one
  sentence pointing to the blog. Unchanged: the four texts, their kinds, notes and links.
- **Empty-state date:** "Weekly, from December 2026", not "11 December": a fixed day goes stale
  the moment the first post slips, and the line is only seen until it is published.
- **Menu icons in the phone drawer:** Publications `library_books`, Blog `edit_note` (Material's
  set, as Writing's `article`).

## Cases to write once chosen (`docs/examples/blog.md`, IDs proposed)

- `BLOG-PAGE-nn`: the three pages exist with `lang`, title, alternates; sitemap; the menu reads
  the five items in each language and order; blog current on list and posts; publications current
  on Publications; `/l/writing` answers 301 to `/l/publications`; WR-* cases renamed or moved.
- `BLOG-LIST-nn`: newest first; each row's date (`<time>`, locale format), topic word, title link,
  summary, reading time; de/pt "Auf Englisch"; LinkedIn link only when set; titles `lang="en"`.
- `BLOG-EMPTY-nn`: no posts gives the empty card in the page's language with its two links and no
  list; the panel's ghost tiles hidden from screen readers.
- `BLOG-TILES-nn`: one tile per post, newest 11, each a link named by title and date; the legend's
  words; no motion under reduced motion.
- `BLOG-POST-nn`: canonical to `/en/blog/<slug>`, `lang="en"` body, back link, rail from 900 px,
  older/newer links, LinkedIn links.
- Browser: no horizontal scroll at 390, links 44 px, contrast 4.5:1 light and dark, the header
  cases of the section above at 768, 840, 980, 1024, 1100 in de.
