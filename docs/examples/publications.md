# Examples: Publications page (formerly Writing)

Status: **renamed 2026-12-07** (Zua: "the Writing page is renamed Publications, the standard name",
07.12.2026, with a Blog page of its own for fluid material, `blog.md`). The rename's cases are
section 0 below (PUB-nn); the wording of the new head and menu labels is the session's default,
taken in Zua's seat ("no one waits on Zua"), for Zua to change. Everything after section 0 is the
Writing page as agreed on 2026-11-08: its IDs (WR-nn) stay, its paths now read `/l/publications`,
its page key `publications`, and its names "Publications", "Publikationen", "Publicações".

## 0. The rename (PUB-nn, 2026-12-07)

The page keeps its list, its order and its links; only its name, its path and its page key change.
An old link to `/l/writing` still arrives, in one hop.

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| PUB-01 | The page lives at its new address in all three languages. | the built site | it is read | `/en/publications/index.html`, `/de/…`, `/pt/…` exist with `<html lang>` en, de, pt, the alternates point to `/{en,de,pt}/publications`; no `writing/index.html` is built | yes (build, 2026-12-07) |
| PUB-02 | The page is called Publications in each language. | the built pages | head and title are read | `<h1>` "Publications", "Publikationen", "Publicações"; eyebrow "Papers and reports", "Paper und Berichte", "Artigos e relatórios"; `<title>` "Alexandre Zua Caldeira — Publications" (de "— Publikationen", pt "— Publicações") | yes (build, unit and backend seed, 2026-12-07) |
| PUB-03 | The menu names it Publications. | the built `/de/home` | the main navigation is read | Software, Forschung, Publikationen, Über mich, the third to `/de/publications`; en "publications", pt "publicações" (lower case, D45 in `shell.md`) | yes (build, unit, browser at 768 in en/de/pt, 2026-12-07) |
| PUB-04 | An old link to the Writing page still arrives, in one hop. | the site in the web image's nginx, and the live nginx config | `/de/writing`, `/de/writing/`, `/en/writing?x=1` are requested | each answers `301` to `/de/publications` (`/en/publications?x=1`, the query kept); `/de/publications` answers `200` with no redirect | yes (web image's nginx; the live config read as text, 2026-12-07) |
| PUB-05 | The sitemap lists the new address, not the old one. | the built site | `sitemap.xml` is read | 21 URLs; `/{en,de,pt}/publications` among them; no `/writing` | yes (build, 2026-12-07) |
| PUB-06 | The Research page's "Earlier papers" lead to Publications. | the built `/pt/research` | its More research links are read | "earlier" goes to `/pt/publications`, same tab | yes (build and unit, 2026-12-07) |
| PUB-07 | The content API serves the page under its new name. | the seed | `GET /api/content/publications/head?lang=de` and `…/texts` | 200 with the agreed head and the four texts; `writing/head` answers 404 (nothing stored under the old key) | yes (backend, Testcontainers, 2026-12-07) |
| PUB-P-01 | A link left to the old address is refused. | any built page | a link to `/l/writing` is read | the rename's acceptance test goes red, naming the page | yes (red on the Writing build: every page's menu, 2026-12-07) |

Sections, in build order:
1. **Page frame** (`WR-PAGE-nn`): the three pages, their `lang`, title, alternates, sitemap, menu
   and the links that reach them.
2. **Head** (`WR-HEAD-nn`): eyebrow, `<h1>`, intro.
3. **The list** (`WR-LIST-nn`): the four texts.

Not in this file: the header, language links and footer (`shell.md`), the colours (`theme.md`).
All wording is in the spec's copy table, en, de and pt; a case names a key and gives a language as
its example. "In plain words" says what each case means for a visitor, in English.


Test list (one PR, `feat/PUB-01-publications`):
- **Acceptance first** (`acceptance/publications.test.mjs`, the outer test): A PUB-02 on `/de/publications`
  (heading and title), then A2 PUB-01 (three pages, alternates, no `writing/index.html`), A3 PUB-03
  (the menu), A4 PUB-05 (sitemap), A5 PUB-06 (Research's link), A6 PUB-P-01 (no link to `/l/writing`
  on any built page). The Writing page's own tests move with it (`writing.test.mjs` →
  `publications.test.mjs`, paths and names only).
- **nginx** (`acceptance/nginx/serve.test.mjs`): N1 PUB-04 in the web image's nginx; N2 the live config
  (`infra/live/nginx-site.conf`) holds the same rule, read as text.
- **Backend** (Testcontainers, one class): B1 PUB-07, the seed under `publications`, `writing` 404.
- **Script:** S1 the snapshot asks for `publications/head` and `publications/texts` (WR-PAGE-09 under
  the new key).
- **Unit:** U1 the route `/de/publications` shows the page (`APP-PUBLICATIONS`), `SITE_PAGES` holds
  `publications`; U2 the menu's words (`nav.publications`); U3 Research's earlier link.

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor
    participant N as nginx (web image, live)
    participant P as /l/publications/index.html
    V->>N: GET /l/writing (old link)
    N-->>V: 301 Location /l/publications (PUB-04)
    V->>N: GET /l/publications
    N->>P: try_files
    P-->>V: 200, h1 Publications_l, menu, list (PUB-01..03, WR-LIST)
```

Session type (the visitor's path), in the convention of `shell.md`:

```
G = Visitor → Nginx : { old(l, q) . Nginx → Visitor : moved(/l/publications, q) . Visitor → Nginx : get(l) . Page ,
                        get(l) . Page }
Page = Nginx → Visitor : ok200(publications_l) . end
```

| Arrow | Step in G | Rows |
|---|---|---|
| 1–2 | `old(l, q)`, `moved` | PUB-04 (N1, N2) |
| 3–5 | `get(l)`, `ok200(publications_l)` | PUB-01 to 03, 05, 06 (A–A5), PUB-07 (B1), S1 |
| forbidden: a page linking `old` | links ⊆ `/l/x` built | PUB-P-01 (A6) |

**Done 2026-12-07** (`d1001aa` red, `721e49e` and the header fix). Red first: the acceptance file on
the old build (21 of 21 red, PUB-P-01 naming every page's menu link), PUB-04 in the web image's nginx
(no rule), PUB-07 (8 of 8 red: 404 under `publications`, 200 under `writing`). Found on the way: with
"publications"/"Publikationen" the desktop bar at 768 px ended 6 px (en) and 12 px (de) past the
column (SHELL-14, D48). Closed below 980 px by the menu's gap 16 → 12 px and the bar's gap 16 → 8 px,
a departure from the mock-up's 16 px taken by the session (default, Zua may change); a fifth item
(Blog) does not fit at 768 in de at any gap (`docs/mockups/blog/blog-spec.md`, "The desktop header
with five items"), so the Blog item changes the header again. Results: unit 281 passed, 5 skipped;
scripts 35; acceptance 146 and nginx 15 on the production build (the content snapshot's
`publications.json` from the seed's wording); backend `PublicationsSeedIntegrationTest` 8,
`ContentSectionIntegrationTest` 10; browser: `publications-page` 10, `shell-header` and
`shell-phone` 70.

## Who reads it (from `docs/design.md`)

- **Researchers and reviewers** (laptop, from a paper or a talk): title, venue, year, co-authors,
  and the text itself, without hunting.
- **Hiring managers** (a quick look on a phone): does he publish, and where?
- **Teams building AI agents:** write-ups such as the monitor experiment, once they exist (D2 in
  `software.md`).

## 1. Page frame

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| WR-PAGE-01 | The Writing page exists in all three languages. | the writing content in en, de and pt | the site is built | `/en/publications/index.html`, `/de/publications/index.html`, `/pt/publications/index.html` exist, with `<html lang="en">`, `"de"`, `"pt"` | yes (build and unit, 2026-11-08) |
| WR-PAGE-02 | Search engines learn that the three pages are one page in three languages. | the built `/de/publications` | it is read | `<link rel="alternate">` for `hreflang` en, de, pt to `https://zuacaldeira.com/{en,de,pt}/publications`, and `x-default` to `/en/publications` | yes (build, 2026-11-08) |
| WR-PAGE-03 | The browser tab names the page in its language. | the built pages | they are read | `<title>` is "Alexandre Zua Caldeira — Writing", "— Texte", "— Textos" | yes (build and unit, 2026-11-08) |
| WR-PAGE-04 | The sitemap lists the new pages, and only built ones. | the built site | `sitemap.xml` is read | it lists `https://zuacaldeira.com/{en,de,pt}/publications` beside the 18 pages of SW-PAGE-04, 21 in all, and each is a built page (HOME-PAGE-08); the "page not built" examples of SHELL-04 P-04 and SW-PAGE-P-04 move from `/de/publications` to `/de/nope` | yes (build and nginx, 2026-11-08) |
| WR-PAGE-05 | In the web server, the new page opens straight away. | the built site in the web image's nginx | `/en/publications`, `/de/publications`, `/pt/publications` are requested | each answers `200` with no redirect (HOME-PAGE-09); `/de/publications/` answers `301` to `/de/publications` (HOME-PAGE-10) | yes (web image's nginx, 2026-11-08; on `next` after the push, by hand) |
| WR-PAGE-06 | The menu is complete: Software, Research, Writing, About, in the reader's language. | the built `/de/home` | the main navigation is read | it reads Software, Forschung, Texte, Über mich, to `/de/software`, `/de/research`, `/de/publications`, `/de/about`, in that order (SHELL-11; Home and Running leave the menu, D13 in `software.md`); pt "Textos" → `/pt/publications` (D5) | yes (build and unit, desktop and phone menus, 2026-11-08; SHELL-11) |
| WR-PAGE-07 | The header shows Writing as the page you are on. | the built `/pt/publications` | the main navigation is read | its writing link goes to `/pt/publications` and carries `aria-current="page"`; no other link does (D34 in `software.md`) | yes (build and unit, 2026-11-08) |
| WR-PAGE-08 | The language links lead to the same page in the other language. | the built `/de/publications` | its language links are read | `EN` → `/en/publications`, `PT` → `/pt/publications`, `DE` current (SHELL-01, 02 on the new page) | yes (build, the shell's tests on the three pages, 2026-11-08) |
| WR-PAGE-09 | A missing German text stops the build instead of showing English. | no writing content stored for de | the site is built | the build fails, naming page `writing`, the section and `de`; nothing is deployed (as HOME-HERO-06) | yes (the snapshot script, 2026-11-08) |
| WR-PAGE-10 | Each page downloads only its own text. | the built site | the files `/en/publications` loads at once are read | its own text is among them; none holds the home hero's sentence or the Software lead's title (SW-PAGE-14 on the new page) | yes (build and unit, 2026-11-08) |
| WR-PAGE-P-01 | A Writing page in only one or two languages is refused. | the build | a language's writing page is missing | WR-PAGE-01 goes red, naming the language | yes (break in the build) |
| WR-PAGE-P-02 | A link to the Writing page that drops the language is refused. | any built page | a link to `/publications` (no prefix) is read | SHELL-04 goes red (an old path) | yes (break in the build) |
| WR-PAGE-P-03 | Two links marked as the current page are refused. | the built `/pt/publications` | a second menu link carries `aria-current="page"` | WR-PAGE-07 goes red | yes (break in the build) |
| WR-PAGE-P-04 | A menu in another order, or with Running back in it, is refused. | the built `/de/home` | the menu reads Forschung before Software, or holds Laufen | WR-PAGE-06 goes red | yes (break in the build, both) |

## 2. Head

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| WR-HEAD-01 | The page opens with its name and one sentence about it. | the built `/en/publications` | the head is read | eyebrow "Published work", `<h1>` "Writing", the intro (`head.intro`, en); the page has exactly one `<h1>` | yes (build, 2026-11-08) |
| WR-HEAD-02 | The German page reads in German. | the built `/de/publications` | the head is read | "Veröffentlichungen", "Texte", `head.intro` de | yes (build and unit, 2026-11-08) |
| WR-HEAD-03 | The Portuguese page reads in Portuguese. | the built `/pt/publications` | the head is read | "Publicações", "Textos", `head.intro` pt | yes (build, 2026-11-08) |
| WR-HEAD-04 | When the site asks for the German head, it gets its three texts exactly as stored. | `publications/head` stored for de | `GET /api/content/publications/head?lang=de` | 200 with `{"eyebrow": "Veröffentlichungen", "heading": "Texte", "intro": "Paper über Session-Typen …"}`, the stored JSON as it is | yes (integration, 2026-11-08) |
| WR-HEAD-05 | A fresh database, filled with the starting texts, gives the head in every language, none empty. | an empty MySQL with Flyway and the `seed` profile | `GET /api/content/publications/head?lang=en`, `de`, `pt` | 200 with the spec's copy, each field non-empty | yes (integration, 2026-11-08) |
| WR-HEAD-P-01 | English text on the German page's head is refused. | the built `/de/publications` | the English intro is put in | WR-HEAD-02 goes red | yes (break in the build) |
| WR-HEAD-P-02 | A language the site does not have, or a section that does not exist, gets nothing. | `publications/head` stored, with a stray `fr` row | `?lang=fr`, or `writing/nope?lang=en` | 404 with an empty body, no fallback (as SW-HEAD-P-03) | yes (integration: green at first, the table is page-agnostic; a break in ContentService) |

## 3. The list

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| WR-LIST-01 | The four papers are listed, newest first. | the built `/en/publications` | the list after the head is read | a `<ul>` of four texts, in order: Session Type State Spaces Form Lattices (2026), Modular Session Types for Distributed Object-Oriented Programming (2010), Dynamic Interfaces (2009), ConGu, Checking Java Classes Against Property-Driven Algebraic Specifications (2007) (D3) | yes (build and unit, 2026-11-08) |
| WR-LIST-02 | Each text shows its year, kind, title, authors and venue. | the same | each text is read | the spec's table: year, kind (`texts.kinds.*`, en), `<h3>` title, the authors in the order published, the venue as "short · full" | yes (build and unit, 2026-11-08) |
| WR-LIST-03 | The author's own name stands out in each author list. | the same | the authors are read | exactly one name per text is in `<b>`: "Alexandre Zua Caldeira", "Alexandre Z. Caldeira", "Alexandre Z. Caldeira", "Alexandre Caldeira", as published | yes (build and unit, 2026-11-08) |
| WR-LIST-04 | The newest paper says it is the camera-ready copy, to appear in EPTCS. | any language | the texts are read | only the ICE text has a note: en "Camera-ready · to appear in EPTCS", de "Druckfassung · erscheint in EPTCS", pt "Versão final · a publicar na EPTCS" | yes (build and unit, 2026-11-08) |
| WR-LIST-05 | The ICE paper opens as a PDF from this site. | any language | the ICE text's link is read | exactly one link, labelled `texts.read` (en "Read (PDF)", de "Lesen (PDF)", pt "Ler (PDF)"), to `/assets/pdfs/SessionTypeStateSpacesFormLattices-CameraReady.pdf` from the site root, same tab, `hreflang="en"`; the file is in the build | yes (build and unit, 2026-11-08) |
| WR-LIST-06 | The older papers link to where they are published, in a new tab, and say so. | any language | the other three links are read | POPL → `https://doi.org/10.1145/1706299.1706335` "ACM Digital Library (DOI)"; FOOL → `https://eprints.gla.ac.uk/47911/` "eprints.gla.ac.uk"; ConGu → `https://repositorio.ulisboa.pt/handle/10451/14164` "repositorio.ulisboa.pt"; each `target="_blank"`, `rel="noopener noreferrer"`, `hreflang="en"`, its name ending with the page language's `texts.newTab` ("öffnet in einem neuen Tab" on `/de/publications`), the `↗` hidden from screen readers | yes (build and unit, 2026-11-08) |
| WR-LIST-07 | On the German page, the labels are German; titles, names and venues stay as published. | the built `/de/publications` | the list is read | kinds "Workshop-Paper", "Konferenz-Paper", "Technischer Bericht"; titles, authors, venues, years and link targets identical to `/en/publications`; each title `translate="no"` and `lang="en"` | yes (build and unit, 2026-11-08) |
| WR-LIST-08 | The Portuguese page does the same in Portuguese. | the built `/pt/publications` | the list is read | kinds "Artigo de workshop", "Artigo de conferência", "Relatório técnico"; the rest as WR-LIST-07 | yes (build, 2026-11-08) |
| WR-LIST-09 | German and Portuguese readers are told each paper is in English. | `/de/publications`, `/pt/publications` | each text is read | each of the four shows "Auf Englisch" (de) or "Em inglês" (pt); `/en/publications` shows no such line (D10) | yes (build and unit, 2026-11-08) |
| WR-LIST-10 | A text shows no summary or abstract. | any language | the texts are read | no abstract text from `ContentService.publications` and no other sentence than the fields above (D4) | yes (build, 2026-11-08) |
| WR-LIST-11 | The training papers are not on the page. | any language | the page is read | none of the four `facharbeiten` titles or PDFs appear (D2) | yes (build, 2026-11-08) |
| WR-LIST-12 | When the site asks for the Portuguese list, it gets its labels and the four texts as stored. | `publications/texts` stored for pt | `GET /api/content/publications/texts?lang=pt` | 200 with the stored JSON as it is (D11's shape) | yes (integration, 2026-11-08) |
| WR-LIST-13 | A fresh database, filled with the starting texts, gives the list in every language, none empty. | an empty MySQL with Flyway and the `seed` profile | `GET /api/content/publications/texts?lang=en`, `de`, `pt` | 200; en is the spec's copy and table; de and pt have the same four items with the same ids, years, titles, authors, venues and targets, every label non-empty | yes (integration, 2026-11-08) |
| WR-LIST-P-01 | A different order, or a fifth text, is refused. | the built page | ConGu is moved first, or a training paper is added | WR-LIST-01 goes red | yes (break in the build) |
| WR-LIST-P-02 | A translated title or a translated venue is refused. | the built `/de/publications` | the title reads "Zustandsräume von Session-Typen bilden Verbände" | WR-LIST-07 goes red | yes (break in the build) |
| WR-LIST-P-03 | English labels on a German page are refused. | the built `/de/publications` | a kind reads "Workshop paper" | WR-LIST-07 goes red | yes (break in the build) |
| WR-LIST-P-04 | An outside link that does not say it opens a new tab is refused. | the built `/de/publications` | the hidden "(öffnet in einem neuen Tab)" is taken out of the FOOL link | WR-LIST-06 goes red | yes (break in the build) |
| WR-LIST-P-05 | An abstract put back under a text is refused. | the built page | the POPL abstract's first sentence is put in | WR-LIST-10 goes red | yes (break in the build) |

## In the browser (after the build, `npm run acceptance:browser`)

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| WR-PAGE-11 | The page fits a phone: nothing runs off the side. | a phone at 390 px, `/en/publications`, `/de/publications`, `/pt/publications` | the page is measured | no horizontal scroll; no element in `<main>` ends right of 390 px | yes (browser, 2026-11-08) |
| WR-PAGE-12 | Every link on the page is easy to tap. | the same | the links in `<main>` are measured | each is at least 44 px tall | yes (browser, 2026-11-08) |
| WR-PAGE-13 | Keyboard users get to the content first. | `/de/publications`, 390 and 1280 px | Tab, then Enter | the skip link goes to `<main>` on the same page (SHELL-10 on the new page) | yes (browser, 2026-11-08) |
| WR-LIST-14 | The list's text is easy to read in light and dark. | `/en/publications` and `/de/publications` at 1280, light and dark | the list's texts are measured | each is at 4.5:1 or more against what is behind it (the mock-up's lowest: 4.91 light, 5.36 dark) | yes (browser, light and dark, 2026-11-08) |

## Diagram: the build (all slices)

```mermaid
sequenceDiagram
    autonumber
    actor T as Tests
    box Real: compose.build.yml, Testcontainers in the backend tests
        participant DB as MySQL 8 (seed R__writing.sql)
        participant API as Content API
    end
    participant F as fetch-content.mjs
    participant NG as ng build (prerender)
    participant P as dist/…/l/publications/index.html
    T->>API: GET publications/head, publications/texts ?lang=l
    F->>API: the same, for l in en, de, pt
    API-->>F: 200, or 404 → the build stops (WR-PAGE-09)
    F->>NG: writing.json (@page-content/publications)
    NG->>P: route /l/publications: lang, title, alternates, head, TextRow × 4
    T->>P: build tests: WR-PAGE, WR-HEAD, WR-LIST
    T->>P: Chromium, one file at a time: WR-PAGE-11 to 13, WR-LIST-14
```

Session type (the visitor's path), in the convention of `shell.md`:

```
G = Build → API : get(writing, s, l) .
    API → Build : { ok200(s_l) .
                    Build → Page : prerender(head_l, texts_l) .
                    Page → Visitor : page(lang l, h1, list[ice2026, popl2010, fool2009, congu2007]) .
                    Visitor → Page : { pdf(ice2026) . end ,
                                       out(popl2010) . end , out(fool2009) . end , out(congu2007) . end ,
                                       stay . end } ,
                    missing404 . Build → CI : fail(writing, s, l) . end }
  titles, authors, venues, targets: the same for every l

Visitor ↾ = Page?page(…) . Page!{ pdf . end , out(…) . end , stay . end }
Page ↾    = Build?prerender . Visitor!page(…) . Visitor?{ … }
```

| Arrow | Step in G | Rows |
|---|---|---|
| 1, 3 test/F → API | `get`, `{ok200, missing404}` | WR-HEAD-04, 05, P-02; WR-LIST-12, 13; WR-PAGE-09 |
| 5 NG → P | `prerender(head_l, texts_l)` | WR-PAGE-01 to 03, 10; WR-HEAD-01 to 03 |
| 6 the list | `list[ice2026, popl2010, fool2009, congu2007]` | WR-LIST-01 to 04, 07 to 11 |
| 6 the links | the Visitor's choice `{pdf, out(…), stay}` | WR-LIST-05, 06 |
| forbidden: another order or a fifth text | `list[…]` fixed | WR-LIST-P-01 |
| forbidden: a title or venue translated | the same for every `l` | WR-LIST-P-02 |
| forbidden: `texts_en` on `l = de` | `ok200(s_l)` | WR-HEAD-P-01, WR-LIST-P-03 |
| forbidden: `out` without saying so | `out(…)` named with `newTab_l` | WR-LIST-P-04 |

The page is read-only: no repeat, stale-token or race rows.

## Slices (agreed 2026-11-08)

As on the Software page, each slice ships on `next` with the route live but **no menu link and no
sitemap entry** until slice 3, so a merge of `next` mid-way leaves the page out of reach.

1. **Frame + head:** route `/l/publications`, `lang`, title, alternates, `publications/head` through the
   content pipeline (`@page-content/publications`, `WRITING_CONTENT`), the head. WR-PAGE-01 to 03, 08,
   09, 10, P-01, P-02; WR-HEAD-01 to 05, P-01, P-02.
2. **The list:** `publications/texts` seed and pipeline, `TextRow`. WR-LIST-01 to 13, P-01 to P-05.
3. **Open the page:** the menu as SHELL-11 has it (WR-PAGE-06, the menu's words in `nav.*`), the
   current marker, the sitemap (21 URLs, HOME-PAGE-07's count and the "page not built" examples
   move), nginx, and the browser checks. WR-PAGE-04 to 07, 11 to 13, P-03, P-04; WR-LIST-14.
   SHELL-11 is covered here. Older tests that pin today's menu (Home, About, Software, Research,
   Running, Contact) change with it, as D13 in `software.md` foresaw: the desktop and phone menu
   specs, `ContentService`, SHELL-08 A1 and SHELL-05b.

Not in these slices: the Research page linking to this list instead of its own copy (D1), and the
home page's writing section; each comes with its page.

## Slice 1: frame + head

Test list (crossed off in the "Done" note below as each is committed):
- **Backend** (Testcontainers, one class per run):
  - B1 WR-HEAD-05, the seed answers the agreed head in en, de, pt (`WritingSeedIntegrationTest`).
  - B2 WR-HEAD-04, the stored German head as it is, and WR-HEAD-P-02, `fr` with a stray row and
    `writing/nope` answer 404 (`ContentSectionIntegrationTest`). The table is page-agnostic (D11),
    so B2 is expected green at once; it is shown to bite by a break in `ContentService`.
- **Script:** S1 WR-PAGE-09, the snapshot asks for `publications/head` in each language, and a 404 for
  `de` stops it naming page `writing`, section `head`, language `de`.
- **Refactor first (D13):** R the Software page's head becomes the shared `PageHead` component; the
  Software specs and acceptance tests stay green (only their class selectors move).
- **Unit:**
  - U1 WR-PAGE-01, the route `/de/publications` shows the Writing page in German (`SITE_PAGES` too, so the
    language links know it, WR-PAGE-08).
  - U2 WR-PAGE-03, the title `Alexandre Zua Caldeira — ${heading}` (D11).
  - U3 WR-HEAD-02, the head from `WRITING_CONTENT` on a German page.
  - U4 WR-PAGE-10, `/de/publications` brings its own text with its route (no content at the root).
- **Acceptance** (`acceptance/publications.test.mjs`):
  - A WR-HEAD-02, the outer test, declared first.
  - A2 WR-PAGE-01, A3 WR-PAGE-02, A4 WR-PAGE-03, A5 WR-HEAD-01 and 03, A6 WR-PAGE-10.
  - A7 the three pages join `PAGES` in `shell.test.mjs` (WR-PAGE-08, SHELL-04, SHELL-07b on the new
    pages); SHELL-04's D19 example `/de/publications#x` moves to `/de/nope#x`.
- **Protocol rows:** WR-PAGE-P-01 (a built page moved out), WR-PAGE-P-02 (a link to `/publications`),
  WR-HEAD-P-01 (the English intro on `/de/publications`), WR-HEAD-P-02 (B2); each green row shown red
  by its break, then restored.

Not in slice 1: no menu link, no sitemap entry, no nginx or browser checks (slice 3).

```mermaid
sequenceDiagram
    autonumber
    actor T as Tests
    box Real: compose.build.yml, Testcontainers in B1–B2
        participant DB as MySQL 8 (Flyway + seed R__writing.sql)
        participant API as Content API
    end
    participant F as fetch-content.mjs
    participant NG as ng build (prerender)
    participant P as dist/…/l/publications/index.html
    T->>API: B1, B2: GET publications/head?lang=l
    API->>DB: select body where page=writing, section=head, lang=l
    F->>API: GET publications/head?lang=l, for l in en, de, pt
    API-->>F: 200 {eyebrow, heading, intro} or 404 → the build stops (S1)
    F->>NG: writing.json (@page-content/publications)
    NG->>P: route /l/publications (U1): lang, alternates, title (U2), PageHead (R, U3), own chunk (U4)
    T->>P: A, A2–A7, P rows
```

Session type. Convention: a role that a branch never calls just ends there.

```
G = Build → API : get(writing, head, l) .
    API → Build : { ok200(head_l) .
                    Build → Page : prerender(l, title, alternates, head_l) .
                    Page → Visitor : page(lang = l, h1, links) . end ,
                    missing404 . Build → CI : fail(writing, head, l) . end }

Build ↾   = API!get . API?{ ok200 . Page!prerender . end , missing404 . CI!fail . end }
Page ↾    = Build?prerender . Visitor!page(lang = l, h1, links) . end
Visitor ↾ = Page?page(lang = l, h1, links) . end
API ↾     = Build?get . Build!{ ok200 . end , missing404 . end }
```

| Arrow | Step in G | Rows |
|---|---|---|
| 1–2 test → API → DB | `get`, `ok200(head_l)` | B1, B2 (WR-HEAD-04) |
| 1 with `fr` or `writing/nope` | `missing404` | B2 (WR-HEAD-P-02) |
| 3–4 F → API | `get` × 3, `{ok200, missing404}` | S1 |
| 5–6 NG → P | `prerender(l, title, alternates, head_l)` | U1, U2, U3, U4 |
| 7 T → P | `page(lang, h1, links)` | A, A2–A7 |
| forbidden: a page missing for some `l` | `prerender` for every `l` | WR-PAGE-P-01 |
| forbidden: `head_en` on an `l = de` page | `ok200(head_l)` | WR-HEAD-P-01 |
| forbidden: a link to `/publications` | `links ⊆ /l/x` (SHELL-04) | WR-PAGE-P-02 |

The build is read-only: no repeat, stale-token or race rows.

The refactor R (D13), on the Software page: `G_pre` is slice 1's G of `software.md` with
`prerender(l, title, alternates, head_l)` drawn by the page's own markup; `G_post` is the same G
with the head drawn by `PageHead`. `Visitor ↾` is identical in both (`Page?page(lang = l, h1,
links) . end`, the same eyebrow, `<h1>` and intro), so R changes no behaviour; the Software specs and
acceptance tests hold it.

**Done 2026-11-08** (`bed9007` to `4eb34fe`). Red first, each for its own reason: A `ENOENT` on
`de/publications/index.html`; B1 `expected: 200 but was: 404` in en, de, pt; S1 "Missing expected
rejection"; U1 `expected 'APP-NOT-FOUND' to be 'APP-WRITING'`, with the route-list tests red too this
time (Software's were not run red first); U2 `expected '' to be 'Alexandre Zua Caldeira — writing
heading de'`; U3 `expected [] to deeply equal [ 'writing eyebrow de' ]`; U4 `NullInjectorError`;
A7 SHELL-04's D19 test, its example `/de/publications#x` now a built page. Green at first and shown to
bite, each break in the built page restored from a copy (md5 checked): B2 (the language check
removed and the query ignoring the section, both WR-HEAD-P-02 rows red), A2 (`pt` moved out:
WR-PAGE-P-01), A3 (the `pt` alternate to `/pt/home`), A4 (the German title "— Writing"), A5 (the
German intro on `pt`), A6 (the home hero's sentence in the Writing chunk), A's WR-HEAD-P-01 (the
English intro on `de`), A7's WR-PAGE-P-02 (a link to `/publications`). R was green before and after:
the Software specs, the unit suite and the Software acceptance tests on the build.

Results: unit 255 passed, 5 skipped (40 files); scripts 11/11; `acceptance` 63/63;
`acceptance:nginx` 12/12; backend, one class at a time: `WritingSeedIntegrationTest` 3,
`ContentSectionIntegrationTest` 6, and the other seed classes with the new seed file
(`SoftwareSeed` 15, `SharedSeed` 3, `HomeHeroSeed` 3); the build prerenders 26 routes. Not run:
`HomeHeroIntegrationTest` (untouched, no seed) and the browser tests (slice 3; this slice adds no
link or control to the pages they read).

Leftovers, not built:
- **SHELL-12** (`zc-nav-mobile.spec.ts`) timed out in 3 of 8 whole-suite runs today, under a load
  average of 13 on 8 cores, and passed alone and in the next run. Its `vi.waitFor` waits the
  default 1 s for focus after the drawer closes. A longer wait there is a small fix, for the
  developer to decide.
- **The head at 390, 768 and 1280 px,** in light and dark, on the preview: styled from the
  Software page's head, not measured.
- **The Portuguese copy** (D9): "Publicações", "Textos" and the intro, for the developer's review on
  the preview.
- **The initial bundle** is 511.49 kB against the 500 kB warning budget (510.65 kB after D20 in
  `software.md`).
- **`software.md`'s slice 1 note** still names the classes `sw-head*`; they are `page-head*` since
  R (D13).

## Slice 2: the list

Test list (crossed off in the "Done" note below as each is committed):
- **Backend** (Testcontainers, one class per run):
  - B1 WR-LIST-13, the seed's `publications/texts` in en, de, pt: en is the spec's copy and table (D11's
    shape, D15); de and pt the same four items with the same ids, years, kinds, titles, authors,
    venues, hrefs, labels and `external`, every label non-empty (`WritingSeedIntegrationTest`).
  - B2 WR-LIST-12, the stored Portuguese list as it is (`ContentSectionIntegrationTest`). The table
    is page-agnostic, so B2 is expected green at once; it is shown to bite by a break in
    `ContentService`.
- **Script:** S1 WR-PAGE-09, `publications/texts` missing in `pt` stops the snapshot, naming page
  `writing`, section `texts`, language `pt`.
- **Unit (`TextRows`, D14),** on the test content:
  - U1 WR-LIST-01, 02: a visually hidden `<h2>` (the page's heading), a `<ul>` with one `<li>` per
    text in the content's order, each with its year, kind label (`kinds[kind]`), `<h3>` title,
    authors and venue.
  - U2 WR-LIST-03: the author with `self` is the one name in `<b>`.
  - U3 WR-LIST-04: the note shows only on the text that has one.
  - U4 WR-LIST-05: a link inside the site reads `read`, same tab, `type="application/pdf"`,
    `hreflang="en"`.
  - U5 WR-LIST-06: a link outside the site reads its own label, `target="_blank"`,
    `rel="noopener noreferrer"`, `hreflang="en"`, a visually hidden " (`newTab`)" and an `↗` with
    `aria-hidden="true"`.
  - U6 WR-LIST-07, 09: on a German page each title has `lang="en"` and `translate="no"` (authors and
    venue `translate="no"`) and each text the `inEnglish` line; on an English page no `lang` on the
    title and no such line (D10).
  - U7 the Writing page shows `TextRows` after the head.
- **Acceptance** (`acceptance/publications.test.mjs`, on the build):
  - A WR-LIST-01, the outer test, declared first: on `/en/publications` the list follows the head, four
    `<h3>` titles in the agreed order.
  - A2 WR-LIST-02, 03, 10: each English text reads exactly year, kind, title, authors (own name in
    `<b>`), venue, the note and the link, nothing else; no abstract sentence on the page.
  - A3 WR-LIST-04: the ICE note in en, de, pt, on that text only.
  - A4 WR-LIST-05: the PDF link in each language, its attributes, and the file in the build.
  - A5 WR-LIST-06: the three outside links in each language, with the page language's `newTab`.
  - A6 WR-LIST-07, 08, 09: de and pt kinds and the language line; titles, authors, venues, years and
    targets the same as on `/en/publications`; titles `lang="en"` and `translate="no"`.
  - A7 WR-LIST-11: no training paper title or PDF on the three pages.
- **Protocol rows,** each a break in a copy of the built page, then restored: WR-LIST-P-01 (ConGu
  first; a fifth text, a training paper: A red), P-02 (the German title on `/de/publications`: A6 red),
  P-03 (a kind "Workshop paper" on `/de/publications`: A6 red), P-04 (the hidden new-tab words taken out
  of the FOOL link: A5 red), P-05 (the POPL abstract's first sentence under its text: A2 red).

Not in slice 2: no menu link, no sitemap entry, no nginx or browser checks (slice 3).

```mermaid
sequenceDiagram
    autonumber
    actor T as Tests
    box Real: compose.build.yml, Testcontainers in B1–B2
        participant DB as MySQL 8 (Flyway + seed R__writing.sql)
        participant API as Content API
    end
    participant F as fetch-content.mjs
    participant NG as ng build (prerender)
    participant P as dist/…/l/publications/index.html
    T->>API: B1, B2: GET publications/texts?lang=l
    API->>DB: select body where page=writing, section=texts, lang=l
    F->>API: GET publications/texts?lang=l, for l in en, de, pt
    API-->>F: 200 {inEnglish, read, newTab, kinds, items} or 404 → the build stops (S1)
    F->>NG: writing.json (@page-content/publications)
    NG->>P: TextRows (U1–U7): hidden h2, ul of four li, links
    T->>P: A, A2–A7, P rows
```

Session type. Convention: a role that a branch never calls just ends there.

```
G = Build → API : get(writing, texts, l) .
    API → Build : { ok200(texts_l) .
                    Build → Page : prerender(texts_l) .
                    Page → Visitor : list[ice2026, popl2010, fool2009, congu2007] .
                    Visitor → Page : { pdf(ice2026) . end ,
                                       out(popl2010, newTab_l) . end ,
                                       out(fool2009, newTab_l) . end ,
                                       out(congu2007, newTab_l) . end ,
                                       stay . end } ,
                    missing404 . Build → CI : fail(writing, texts, l) . end }
  ids, years, titles, authors, venues, targets: the same for every l

Build ↾   = API!get . API?{ ok200 . Page!prerender . end , missing404 . CI!fail . end }
Page ↾    = Build?prerender . Visitor!list[…] . Visitor?{ pdf . end , out(…) . end , stay . end }
Visitor ↾ = Page?list[…] . Page!{ pdf(ice2026) . end , out(popl2010) . end , out(fool2009) . end ,
                                  out(congu2007) . end , stay . end }
API ↾     = Build?get . Build!{ ok200 . end , missing404 . end }
```

| Arrow | Step in G | Rows |
|---|---|---|
| 1–2 test → API → DB | `get`, `ok200(texts_l)` | B1 (WR-LIST-13), B2 (WR-LIST-12) |
| 3–4 F → API | `get` × 3, `{ok200, missing404}` | S1 |
| 5–6 NG → P | `prerender(texts_l)` | U1–U7 |
| 7 T → P, the list | `list[ice2026, popl2010, fool2009, congu2007]` | A, A2, A3, A6, A7 |
| 7 T → P, the links | `{pdf(ice2026), out(…, newTab_l), stay}` | A4, A5, U4, U5 |
| forbidden: another order, a fifth text | `list[…]` fixed | WR-LIST-P-01 |
| forbidden: a title or venue translated | the same for every `l` | WR-LIST-P-02 |
| forbidden: `texts_en` labels on `l = de` | `ok200(texts_l)` | WR-LIST-P-03 |
| forbidden: `out` without `newTab_l` | `out(…, newTab_l)` | WR-LIST-P-04 |
| forbidden: a sentence not in the list's fields | `list[…]` carries only the fields | WR-LIST-P-05 |

The page is read-only: no repeat, stale-token or race rows.

**Done 2026-11-08** (`4e249c3` to `45358f5`). Red first, each for its own reason: A on slice 1's
build ("the list does not follow the head"); B1 `expected: 200 but was: 404` in en, de, pt; S1
"Missing expected rejection"; U1 no `<h2>` (after a stub); U2 no `<b>`; U3 no note; U4 no link; U5
no outside link; U6 no `lang` and no `translate="no"`; U7 no `APP-TEXT-ROWS`. Green at first and
shown to bite, each break in a built page restored from a copy (md5 checked): B2 (the service made
to read the English row: WR-LIST-12 red), A's WR-LIST-P-01 (ConGu first; a fifth text), A2 (the POPL
abstract under its text: WR-LIST-P-05, both A2 tests red; a co-author in `<b>`), A3 (the English
note on `pt`), A4 (`target="_blank"` on the German PDF link), A5 (WR-LIST-P-04), A6 (WR-LIST-P-02,
the German title; WR-LIST-P-03, "Workshop paper" on `de`), A7 (a training PDF on `pt`).

Found on the way: **SHELL-02** read every link with `hreflang` as a language link, and went red on
`/en/publications` once the papers carried `hreflang="en"` (as the spec asks). It now reads the links in
`LanguageLinks` only (`6b41de7`), shown to bite (PT on `/de/publications` to `/pt/home`). The other
readers of `hreflang` (SHELL-04's `siteLinks`, the footer, the phone bar) see no paper link.

Results: unit 263 passed, 5 skipped (41 files); scripts 12/12; `acceptance` 71/71;
`acceptance:nginx` 12/12; backend, one class at a time: `WritingSeedIntegrationTest` 6,
`ContentSectionIntegrationTest` 7; the build prerenders 26 routes, initial bundle 511.49 kB (as
slice 1: the list comes with its route). Not run: the other seed classes (every seed-profile test
loads all seed files, and `WritingSeedIntegrationTest` loaded them with the new one; their rows are
untouched), and the browser tests (slice 3).

Leftovers, not built:
- **The list at 390, 768 and 1280 px,** in light and dark, on the preview: styled from the spec
  (`text-rows.css`), not measured; its 44 px links and contrast are slice 3's browser checks
  (WR-PAGE-12, WR-LIST-14).
- **The Portuguese labels** (D9): the kinds, "Em inglês", "Ler (PDF)", "abre num novo separador"
  and the ICE note "Versão final · a publicar na EPTCS", for the developer's review on the preview.
- **SHELL-12** (`zc-nav-mobile.spec.ts`) failed in 3 of 11 whole-suite runs in slice 2 under a load of 8
  to 10, and passed on each rerun. `f0cf247` lengthened the browser test's wait, not this unit
  spec's: its `vi.waitFor` still waits the default 1 s. A longer wait there is the developer's call.
- **The local build lacks `404.html`** until it is copied as `build-site.yml` does;
  `acceptance:nginx` says so and stops. Not a bug, a step to remember.

## Slice 3: open the page

Test list (crossed off in the "Done" note below as each is committed):
- **Acceptance (build), the outer test first:** A WR-PAGE-06 on slice 2's build: the built `/de/home`'s
  main menu reads exactly Software → `/de/software`, Forschung → `/de/research`, Texte →
  `/de/publications`, Über mich → `/de/about`; en and pt the same (Writing, Textos). It replaces SW-PAGE-10's
  test in `software.test.mjs`, which pins the old five-link menu (D17).
- **Unit:**
  - U1 WR-PAGE-06, the desktop menu on a German page: Software, Forschung, Texte, Über mich, to
    `/de/…` (`ContentService.navItems`, a new key `nav.writing` in en, de, pt). The older unit tests
    that pin the old menu change with it (the desktop and phone menu specs, `ContentService`'s).
  - U2 the phone menu on a German page: Software, Forschung, Texte, Über mich, "⊥ Kontakt" (D16).
  - U3 WR-PAGE-07, on `/de/publications` the desktop menu's Texte link, and only it, has
    `aria-current="page"`; expected green at once (`routerLinkActive` is page-agnostic), shown to bite.
- **Acceptance (build), after the build:**
  - A2 WR-PAGE-07 on the built `/pt/publications`: Textos → `/pt/publications` is the one link marked current;
    WR-PAGE-P-03 by a second `aria-current` in a copy of the built page.
  - A3 WR-PAGE-04: the sitemap lists 21 pages, the three Writing pages among them (HOME-PAGE-07's test,
    18 → 21); HOME-PAGE-08 still holds; SW-PAGE-P-04's break moves to `/de/nope` in the built sitemap.
  - A's WR-PAGE-P-04: Forschung before Software, and Laufen put back, each a break in a copy of the
    built `/de/home`.
- **nginx (the web image):** N WR-PAGE-05, `/en/publications`, `/de/publications`, `/pt/publications` answer `200` with
  no redirect, `/de/publications/` answers `301` to `/de/publications`; HOME-PAGE-09's count moves to 21. No
  config change is expected (the pages are files, as the Software page's).
- **Browser** (`acceptance/browser/publications-page.test.mjs`, one Chromium, closed after): B1 WR-PAGE-11
  (390 px, en, de, pt: the page's width 390, nothing in `<main>` ends right of 390); B2 WR-PAGE-12 (390
  px: every link in `<main>` at least 44 px tall); B3 WR-PAGE-13 (`/de/publications` at 390 and 1280: Tab,
  Enter, focus on `<main>` on the same page); B4 WR-LIST-14 (`/en/publications` and `/de/publications` at 1280,
  light and dark: every text in the list at 4.5:1 or more), with the contrast reader of
  `shell-footer` and `software-band` shared, its third user (their leftover). SHELL-08 A1 and SHELL-05b
  in `shell-phone.test.mjs` change with the menu; then every browser file runs again, one at a time,
  because the menu is on every page.
- **SHELL-11** is covered when A, U1 and A2 are green.

```mermaid
sequenceDiagram
    autonumber
    actor V as Visitor (and the tests)
    participant M as Menu (ContentService.navItems, nav.*)
    participant P as dist/…/l/p/index.html
    participant S as sitemap.xml
    participant N as nginx (web image)
    participant C as Chromium (390, 1280; light, dark)
    M->>P: Software, Research, Writing, About; the current page marked (U1–U3, A, A2)
    V->>S: 21 pages, each built (A3)
    V->>N: GET /l/publications, /l/publications/ (N)
    N-->>V: 200, no redirect; /l/publications/ → 301 /l/publications
    V->>C: /l/publications: fits 390, links ≥ 44 px, Tab → skip link → main, list ≥ 4.5:1 (B1–B4)
```

Session type: the visitor's path from any page, in the convention of `shell.md` (a role that a branch
never calls just ends there). The menu's items change (Home and Running out, Writing in), so the
Visitor's choices change: a change of behaviour, not a refactor.

```
G = Page → Visitor : menu(items = [software, research, writing, about], current = p_l) .
    Visitor → Nginx : { get(/l/publications) . Nginx → Visitor : ok200(writingPage, lang l) . end ,
                        get(/l/publications/) . Nginx → Visitor : moved301(/l/publications) .
                            Visitor → Nginx : get(/l/publications) . Nginx → Visitor : ok200 . end ,
                        get(/l/q), q ∈ items∖{writing} . Nginx → Visitor : ok200 . end ,
                        stay . end }
  Crawler → Nginx : get(/sitemap.xml) . Nginx → Crawler : ok200(21 urls, each built) . end

Visitor ↾ = Page?menu(…) . Nginx!{ get(/l/publications) . Nginx?ok200 . end , get(/l/publications/) .
            Nginx?moved301 . Nginx!get . Nginx?ok200 . end , get(/l/q) . Nginx?ok200 . end , stay . end }
Nginx ↾   = Visitor?{ get(/l/publications) . Visitor!ok200 . end , get(/l/publications/) . Visitor!moved301 .
            Visitor?get . Visitor!ok200 . end , get(/l/q) . Visitor!ok200 . end , stay . end }
Page ↾    = Visitor!menu(items, current) . end
```

The phone menu's `menu(…)` is the same with `contact` last (D16), as SHELL-05b refines it.

| Arrow | Step in G | Rows |
|---|---|---|
| 1 M → P | `menu(items = [software, research, writing, about], current)` | U1, U2, A |
| 1, the current page | `current = p_l`, one page | U3, A2 |
| 2 sitemap | `Crawler … ok200(21 urls, each built)` | A3 |
| 3–4 nginx | `get(/l/publications)`, `ok200`; `get(/l/publications/)`, `moved301` | N |
| 5 the page in Chromium | `ok200(writingPage, lang l)` read on a phone, by keyboard, in light and dark | B1–B4 |
| forbidden: two current links | `current = p_l` | WR-PAGE-P-03 |
| forbidden: another order, Running back | `items` fixed | WR-PAGE-P-04 |
| forbidden: a sitemap URL not built | `each built` | SW-PAGE-P-04 (`/de/nope`) |
| forbidden: a link without the prefix | `items` are `/l/x` (SHELL-04) | WR-PAGE-P-02 (covered) |

The site is read-only: no repeat, stale-token or race rows.

**Done 2026-11-08; the page is open** (`18f83db` to `3078de7`). Red first, each for its own reason: A
WR-PAGE-06 on slice 2's build (the old menu: Startseite (current), Über mich, Software, Forschung,
Laufen); U1 `expected [ 'Startseite → /de/home', …(4) ] to deeply equal [ 'Software → /de/software',
…(3) ]`; A2 WR-PAGE-07 `[]` (no Textos link); A3 the three writing URLs missing from the sitemap;
HOME-PAGE-09 in nginx "the sitemap does not list the 21 pages". U2 has no red of its own: the phone
menu's tests went red with their old lists after U1's change, and their new lists were written after
it. Green at first and shown to bite, each break restored (md5 checked): U3 (`aria-current` bound to
Software alone: `expected []`), N WR-PAGE-05 (the built `pt/publications` moved out: `/pt/publications answers
404`), WR-PAGE-P-03 (a second `aria-current` on `pt/publications`: A2 red), WR-PAGE-P-04 (Forschung before
Software, and Laufen put back, in `de/home`: A red each time), SW-PAGE-P-04 (`/de/nope` in the built
sitemap: HOME-PAGE-08 red), and all ten browser rows, by breaks in copies of the built pages: B1 the
list 480 px wide (`ul.wr-texts__list 496`), B2 the links 20 px tall, B3 a link before the shell
(`'a break'` for the skip link), B4 the list `#bbb` in light (1.66) and `#444` in dark (1.88).

SHELL-11 is covered. Older tests that pinned the old menu changed with it: the desktop and phone menu
specs, `ContentService`'s (two tests on Home first and Contact last became one on the whole list),
SHELL-08 A1 and SHELL-05b in the browser, HOME-PAGE-07 (18 → 21) and HOME-PAGE-09's count; SW-PAGE-10's
acceptance test is WR-PAGE-06 now (D17). The desktop menu's `exact` match for Home went with Home
(SHELL-04's leftover). The contrast reader is shared (`acceptance/browser/contrast.mjs`) by the
footer, the band and the list.

Results: unit 263 passed, 5 skipped (41 files); scripts 12/12; `acceptance` 72/72;
`acceptance:nginx` 13/13; browser, one Chromium per file: `writing-page` 10/10, `shell-phone` 33/33,
`shell-keyboard` 45/45, `shell-footer` 6/6, `software-phone` 6/6, `software-band` 2/2, `software-shot`
2/2, `theme-paint` 5/5; the build prerenders 26 routes, initial bundle 511.34 kB. The backend and the
seed were not touched, so the build used slice 2's content snapshot (newer than the last backend
change) and no backend was started. Two whole-suite runs timed out at random under a load of 55 and
13 (other projects building); the run after the load fell was clean.

Leftovers, not built:
- **For the developer on the preview:** the menu at 768 and 1280 px with its four links and the ochre
  underline on Texte; the phone menu with five; the list and head at 390, 768 and 1280 px, light and
  dark (measured for width, 44 px and contrast, not looked at).
- **The Portuguese copy** (D9): "Textos" in the menu, "Publicações", the intro, the kinds, "Em
  inglês", "Ler (PDF)", "abre num novo separador", "Versão final · a publicar na EPTCS".
- **Home and Running are not in any menu now.** Home is the logo; Running is reachable from the
  sitemap and by its URL only, as decided.
- **WR-PAGE-05 on `next`** (`curl` after the push), by hand, as SW-PAGE-06.
- **The initial bundle** is 511.34 kB against the 500 kB warning budget.
- **SHELL-12's unit test** did not time out in this slice's clean runs (`850f997`'s 5 s wait).

## Decisions

Answered by the developer on 2026-11-08:

- **D11: a,** the stored list's shape as proposed below.
- **D12: a,** the texts come from the content API, like the Software page;
  `ContentService.publications` stays for the Research page until it links here.
- **The menu** changes in slice 3, as SHELL-11 says: Software, Forschung, Texte, Über mich; Home
  and Running leave the menu.
- **The cases** and the two added wordings (the ICE note, the POPL link) are agreed. The Portuguese
  copy is built as drafted and listed for the developer's review on the preview.
- **The three slices** as proposed: 1 frame and head, 2 the list, 3 open the page.

Taken in slice 3's plan on 2026-11-08, following SHELL-11 and the developer's menu (the developer
may change them):

- **D16. The phone menu** follows the desktop menu, Software, Research, Writing, About, and keeps
  Contact last with its `⊥` (SHELL-05b), because the phone bar has no contact button (SHELL-06).
  Writing's icon is Material's `article`.
- **D17. SW-PAGE-10's acceptance test** (the menu "still waits for Writing") is replaced by WR-PAGE-06,
  which holds Software before Research too; the menu reader moves to `acceptance/menu.mjs` for both
  page files.

Taken in slice 1's plan on 2026-11-08, following the spec (the developer may change it):

- **D13. One head for both pages.** The spec asks for the Software page's head "shared, not
  copied": it becomes `common/page-head/` (`PageHead`, input `head`), with its text type
  `PageHead` (`SoftwareHead` renamed, the same three fields). The Software page uses it first, as a
  refactor (its built HTML changes only in class names, `sw-head*` to `page-head*`), then the
  Writing page.

Taken in slice 2's plan on 2026-11-08, following the spec and the Software page (the developer may
change them):

- **D14. One component for the list,** `pages/publications/text-rows/` (`TextRows`, classes `wr-texts*`),
  as `WorkRows` on the Software page: it draws the section, the hidden `<h2>` and the `<ul>`, one
  `<li>` per text (the spec's `TextRow`). A separate `TextRow` component would put its own element
  inside the `<ul>`, which only an `<li>` may be. Its text types: `WritingTexts` (the section),
  `WritingText` (one text), `TextAuthor` (`name`, `self?`).
- **D15. The stored values D11 leaves open:** `venue` is one string, "short · full" as the spec's
  table writes it; `year` a number; `kind` one of `workshop`, `conference`, `report`; `external` a
  boolean; the English list stores `inEnglish` "In English", which the English page never shows (D10),
  so WR-LIST-13's "every label non-empty" holds in every language.

Agreed with the developer on 2026-11-08 (all six of ui-design-peer's recommendations):

- **D1. What counts as Writing:** the four papers now, and write-ups and essays as they come. The
  Research page later links to this list instead of keeping its own copy of the publications.
- **D2. The training papers** (`ContentService.facharbeiten`, F1 to F4, on the hidden
  `/paedagogik` page) stay out.
- **D3. Order:** newest first, one list: Session Type State Spaces Form Lattices (ICE 2026),
  Modular Session Types for Distributed Object-Oriented Programming (POPL 2010), Dynamic Interfaces
  (FOOL 2009), ConGu (DI/FCUL TR-07-7, 2007). The data is `ContentService.publications`.
- **D4. No sentence under a text** for now: no summary and no abstract.
- **D5. The Portuguese menu word and heading are "Textos"** (de "Texte", en "Writing"). The home
  mock-up's "escrita" is replaced.
- **D6. Every text links out, or to its PDF,** for now. A reading page for a text hosted on the site
  gets its own mock-up when the first such text exists.
- **D7. The Website v2 boards are not needed** for this page; it is designed from the repository.

Agreed with the developer on 2026-11-08, after seeing the screenshots (all three recommendations):

- **D8. Option 1, one quiet list.** Option 2 (lead plus list) stays in the mock-up, not built.
- **D9. The head as drafted:** eyebrow "Published work" / "Veröffentlichungen" / "Publicações", and
  the intro in the spec's copy table. The Portuguese copy is a draft nobody has read, built as
  drafted and reviewed on the preview.
- **D10. "Auf Englisch" / "Em inglês" on each text** of the German and Portuguese pages; nothing on
  the English page.
- The design hook's "overused font" warning on Fraunces stays as it is: Fraunces is the settled
  display face (`docs/design.md`).

Proposed by ui-design-peer on 2026-11-08 for the build (the developer may change them):

- **D11. `publications/texts`** is one object: `inEnglish`, `read`, `newTab`, `kinds` (`workshop`,
  `conference`, `report`), and `items`, an array in the page's order, each `id`, `year`, `kind`,
  `title`, `authors` (each `name`, and `self: true` on the author's own), `venue`, `note` (or none),
  `href`, `label` (or none: then `read`), `external`. Everything but the labels and the note is the
  same in every language, and a test holds it (WR-LIST-13). `publications/head` is `{eyebrow, heading,
  intro}`, and the title is built as `Alexandre Zua Caldeira — ${heading}` (D11 in `software.md`).
- **D12. The texts come from the content API,** like the Software page, not from
  `ContentService.publications`. `ContentService.publications` stays for the Research page and the
  home band's paper statements until the Research page links here (D1); then it goes.
