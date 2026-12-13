# Examples: Blog page

Status: **option A of `docs/mockups/blog/blog-spec.md` (tiles + one list), taken on 2026-12-07 by
the session in Zua's seat** ("no one waits on Zua"; the mock-up's recommendation), with the spec's
"Defaults for Zua", each of which Zua may change: (a) one summary sentence under a post, (b) a post
lives on the site at `/l/blog/<slug>` and links to LinkedIn, (c) one list with a topic label,
(d) de and pt pages translate the labels only, posts stay English. Zua's decisions it starts from
(07.12.2026): formal material (Publications) and fluid material (Blog) live apart; the Blog is a
page in the menu; no session writes or publishes a post: Zua writes each one with Claude and
publishes it, and the site only gives posts their place. Never on the site: unpublished JLAMP
results (before 28.02.2027), client names or protocols.

The Blog page in three languages, at `/en/blog`, `/de/blog`, `/pt/blog`. Design: `blog-spec.md`,
option A, screenshots beside it. Not in this file: header, language links and footer
(`shell.md`), the colours (`theme.md`), Publications (`publications.md`).

## Who reads it (from `blog-spec.md`)

- **Hiring managers** (phone, a minute): that he keeps learning and shipping, week by week.
- **Teams building AI agents:** the lab's posts, the monitor at work.
- **Researchers:** the learning posts; the papers one click away on Publications.

## Slices

1. **The page, empty** (BLOG-01, this file's cases below): route, head, the empty state with its
   untiled panel, the menu's fifth item, the header that holds five items, the sitemap, nginx,
   Publications' intro pointing to the blog. No posts exist; nothing waits on the site.
2. **The list** (BLOG-02, built 2026-12-12 with one sample post, Zua 11.12.: "build Blog slice 2
   now with one clearly marked sample post on next.zuacaldeira.com, preview only; my first post
   replaces it"): `blog/posts` in the content API, one row per post (date, topic, title, summary,
   reading time, "Also on LinkedIn"), the panel's tiles, the empty state only when there are none
   (`BLOG-LIST-nn`, `BLOG-TILES-nn`, `BLOG-SAMPLE-nn`, section "Slice 2" below).
3. **A post's page** (later): `/l/blog/<slug>`, canonical to `/en/blog/<slug>`, the rail, older
   and newer (`BLOG-POST-nn`).

## 1. Page frame

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-PAGE-01 | The Blog page exists in all three languages. | the blog content in en, de and pt | the site is built | `/en/blog/index.html`, `/de/…`, `/pt/…` with `<html lang>` en, de, pt; alternates for en, de, pt and `x-default` to `https://zuacaldeira.com/{l}/blog` | yes (build, unit, 2026-12-07) |
| BLOG-PAGE-02 | The browser tab names the page. | the built pages | `<title>` is read | "Alexandre Zua Caldeira — Blog" in every language | yes (build, unit, 2026-12-07) |
| BLOG-PAGE-03 | The menu has five pages, Blog fourth, in the reader's language. | the built `/de/home` | the main navigation is read | Software, Forschung, Publikationen, Blog, Über mich, to `/de/{software,research,publications,blog,about}`; en software, research, publications, blog, about; pt software, investigação, publicações, blog, sobre | yes (build, unit (desktop and phone menus), 2026-12-07) |
| BLOG-PAGE-04 | The header marks Blog as the page you are on. | the built `/pt/blog` | the main navigation is read | its blog link carries `aria-current="page"`, no other link does | yes (build, 2026-12-07) |
| BLOG-PAGE-05 | The sitemap lists the Blog page. | the built site | `sitemap.xml` is read | 24 URLs, `/{en,de,pt}/blog` among them, each a built page | yes (build, nginx, 2026-12-07) |
| BLOG-PAGE-06 | In the web server, the page opens straight away. | the web image's nginx | `/de/blog`, `/de/blog/` | `200` with no redirect; with the slash one `301` to `/de/blog` | yes (nginx, 2026-12-07) |
| BLOG-PAGE-07 | The page downloads only its own text. | the built `/en/blog` | the files it loads at once are read | its own intro among them; not the Publications intro, not the home hero's sentence | yes (build, unit, 2026-12-07) |
| BLOG-PAGE-08 | A missing German text stops the build. | no `blog/head` for de | the snapshot is taken | it fails naming page `blog`, section `head`, language `de` | yes (the snapshot script, 2026-12-07) |
| BLOG-PAGE-P-01 | A menu in another order, or without Blog, is refused. | the built `/de/home` | Blog stands before Publikationen, or is missing | BLOG-PAGE-03 goes red | yes (break in the build: Blog taken out of /de/home, 2026-12-07) |

## 2. Head

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-HEAD-01 | The page opens with its name and what it holds. | the built `/en/blog` | the head is read | eyebrow "Notes, about once a week", one `<h1>` "Blog", the intro "What I am learning, and what the lab is trying out. Shorter and less finished than the papers, which are under Publications." | yes (build, 2026-12-07) |
| BLOG-HEAD-02 | The German page reads in German. | `/de/blog` | the head is read | "Notizen, etwa einmal pro Woche", "Blog", the de intro of the copy table | yes (build, unit, 2026-12-07) |
| BLOG-HEAD-03 | The Portuguese page reads in Portuguese. | `/pt/blog` | the head is read | "Notas, mais ou menos uma por semana", "Blog", the pt intro | yes (build, 2026-12-07) |
| BLOG-HEAD-04 | A fresh database gives the head and the empty state in every language, none empty. | an empty MySQL with Flyway and the `seed` profile | `GET /api/content/blog/{head,empty}?lang=l` | 200 with the copy table's words, each field non-empty | yes (backend, Testcontainers, 2026-12-07) |
| BLOG-HEAD-P-01 | English on the German page is refused. | `/de/blog` | the English intro is put in | BLOG-HEAD-02 goes red | yes (break in the build: the English intro on /de/blog, 2026-12-07) |

## 3. The empty state (no posts yet)

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-EMPTY-01 | With no posts, the page says so, kindly, in its language. | no posts | `/en/blog` is read | a card after the head: `<h2>` "No posts yet", "The first one is on its way. After that, about one a week: what I am learning, and what the lab is trying out.", "Weekly, from December 2026"; de "Noch keine Beiträge", pt "Ainda não há posts"; no list of posts on the page | yes (build, unit, 2026-12-07) |
| BLOG-EMPTY-02 | The card leads to the papers and to LinkedIn. | the same | its links are read | "Read the papers" → `/l/publications`, same tab; "Follow on LinkedIn" → `https://linkedin.com/in/zuacaldeira`, `target="_blank"`, `rel="noopener noreferrer"`, a hidden "(opens in a new tab)" in the page's language, the `↗` `aria-hidden` | yes (build, unit, 2026-12-07) |
| BLOG-EMPTY-03 | The untiled panel is a picture, not content. | the same | the head's panel is read | one "next" tile and five ghost tiles, the whole drawing `aria-hidden="true"`; the legend "One tile per post" (de "Eine Kachel pro Beitrag", pt "Um azulejo por post") | yes (build, unit, 2026-12-07) |
| BLOG-PUB-01 | Publications points to the blog. | `/l/publications` | its intro is read | it ends "Shorter notes are on the blog." (de "Kürzere Notizen stehen im Blog.", pt "As notas mais curtas estão no blog.") | yes (build, backend, 2026-12-07) |

## In the browser (`npm run acceptance:browser`)

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-SHELL-01 | On a tablet held upright, the menu is the phone's. | `/de/blog` at 768 × 1024 | the header is read | the menu button shows, the desktop bar's links do not (blog-spec "The desktop header with five items", option 1) | yes (browser, unit, 2026-12-07) |
| BLOG-SHELL-02 | From 840 px the desktop bar holds all five pages in one row inside the column. | `/de/blog` at 840, 980, 1024, 1100 | the bar is measured | every control in one row, none overlapping, the bar's right edge at the column's | yes (browser, 2026-12-07) |
| BLOG-PAGE-09 | The page fits a phone, every link easy to tap. | 390 px, en, de, pt | measured | no horizontal scroll; every link in `<main>` at least 44 px tall | yes (browser, 2026-12-07) |
| BLOG-EMPTY-04 | The card's text reads in light and dark. | `/en/blog`, `/de/blog` at 1280 | measured | 4.5:1 or more | yes (browser, light and dark, 2026-12-07) |

The shell's cases that measured the desktop bar at 768 (SHELL-14's 768 row, SHELL-15b, LOGO-04) move
to 840, the first width that keeps the desktop bar; their 768 now shows the phone bar.

## Diagram: slice 1

```mermaid
sequenceDiagram
    autonumber
    actor T as Tests
    box Real: Testcontainers in the backend tests
        participant DB as MySQL 8 (seed R__blog.sql)
        participant API as Content API
    end
    participant F as fetch-content.mjs
    participant NG as ng build (prerender)
    participant P as /l/blog/index.html
    actor V as Visitor
    T->>API: GET blog/head, blog/empty ?lang=l
    F->>API: the same for en, de, pt
    API-->>F: 200, or 404 → the build stops (BLOG-PAGE-08)
    F->>NG: blog.json (@page-content/blog)
    NG->>P: head, empty card, untiled panel, five-item menu
    V->>P: GET /l/blog
    P-->>V: { papers → /l/publications , linkedin ↗ (new tab) , stay }
```

Session type (the visitor's path), in the convention of `shell.md`:

```
G = Build → API : get(blog, s, l) .
    API → Build : { ok200(s_l) .
                    Build → Page : prerender(head_l, empty_l) .
                    Page → Visitor : page(lang l, h1 Blog, empty_l) .
                    Visitor → Page : { papers . end , linkedin(newTab_l) . end , stay . end } ,
                    missing404 . Build → CI : fail(blog, s, l) . end }

Visitor ↾ = Page?page(…) . Page!{ papers . end , linkedin(newTab_l) . end , stay . end }
```

| Arrow | Step in G | Rows |
|---|---|---|
| test/F → API | `get`, `{ok200, missing404}` | BLOG-HEAD-04, BLOG-PAGE-08 |
| NG → P | `prerender(head_l, empty_l)` | BLOG-PAGE-01 to 05, 07; BLOG-HEAD-01 to 03; BLOG-EMPTY-01, 03 |
| the visitor's choice | `{papers, linkedin(newTab_l), stay}` | BLOG-EMPTY-02 |
| forbidden: `head_en` on `l = de` | `ok200(s_l)` | BLOG-HEAD-P-01 |
| forbidden: menu without blog or reordered | the shell's menu | BLOG-PAGE-P-01 |

The page is read-only: no repeat, stale-token or race rows.

## Slice 1: test list

- **Backend:** B1 BLOG-HEAD-04 (`BlogSeedIntegrationTest`, the seed's `blog/head` and `blog/empty`).
- **Script:** S1 BLOG-PAGE-08 (the snapshot asks for `blog/head`, `blog/empty`; a missing de stops it).
- **Unit:** U1 the route `/de/blog` shows `APP-BLOG`, `SITE_PAGES` holds `blog`; U2 the title; U3 the
  head from `BLOG_CONTENT`; U4 the empty card's heading, text, line and links (BLOG-EMPTY-01, 02);
  U5 the panel `aria-hidden`, six tiles, the legend (BLOG-EMPTY-03); U6 the menu's five items
  (`ContentService`, the desktop and phone menus); U7 `ZcPage` shows the phone bar for
  `TabletPortrait` too.
- **Acceptance** (`acceptance/blog.test.mjs`, the outer test first: A BLOG-HEAD-02 on `/de/blog`),
  then BLOG-PAGE-01 to 05, 07, BLOG-HEAD-01, 03, BLOG-EMPTY-01 to 03, BLOG-PUB-01 (in
  `publications.test.mjs`), the menus in the other tests (five items).
- **nginx:** BLOG-PAGE-06. **Browser:** BLOG-SHELL-01, 02, BLOG-PAGE-09, BLOG-EMPTY-04, the moved
  shell cases.
- **Protocol rows:** BLOG-PAGE-P-01, BLOG-HEAD-P-01, each shown red by a break in a copy of the
  built page, then restored.

**Done 2026-12-07.** Red first, each for its own reason: the acceptance file on `next`'s build (11 of
11: no `/l/blog`, four menu items, 21 URLs); `BlogSeedIntegrationTest` 6 of 6 (404) and the
Publications intro 3 of 8; the snapshot script's two BLOG-PAGE-08 tests; the unit specs on a stub
(the page, the five menu items, `ZcPage`'s `TabletPortrait`). The protocol rows were shown red by a
break in a copy of the built page, then restored. Results: unit 48 files green; scripts 37;
`acceptance` and `acceptance:nginx` 174; backend `BlogSeedIntegrationTest` 6,
`PublicationsSeedIntegrationTest` 8; the whole browser suite 233 (the shell's 768 rows moved to
840: SHELL-14, SHELL-15b, LOGO-04). Built pages beside the mock-up in
`docs/mockups/blog/built/` (en 1280 light and dark, en 390, de 768 with the phone bar, de 840 with
five pages in the bar).

Departures from the mock-up, taken by the session (Zua may change): the Blog intro is plain text, not
the mock-up's inline link to Publications (the shared head carries no links; the empty card's
"Read the papers" leads there); the panel's tiles are not links yet (no posts).

# Slice 2: the list (BLOG-02)

Decided by the session (no one waits on Zua; Zua may change each):
- **S1 The sample post.** One post, `sample: true`, slug `sample-post`, topic Lab, dated 2026-12-11,
  title "Sample post: how a post will look here", summary "A placeholder on the preview only: it
  shows a post's row and tile until the first real post replaces it.", 1 min, LinkedIn the profile
  link. It says nothing about the work, no client, no result. Its row carries a "Sample" tag
  (de "Beispiel", pt "Exemplo") in the site's tokens (the mock-up's red tag was an annotation).
- **S2 Preview only, by the build.** The snapshot script refuses a sample post unless the build
  says it is a preview (`ALLOW_SAMPLE_POSTS=1`, set by `build-site.yml` when `preview` is true).
  So `main`'s build stops while the sample is in the seed, naming it: the sample cannot go live by
  a merge, and Zua's first post replaces it in `R__blog.sql`.
- **S3 Not links yet.** A post's page is slice 3; until it is built, the row's title and the tile
  are not links (no link to a page that answers 404). Slice 3 makes both links and adds the
  row-and-tile hover of the spec.
- **S4 Posts are one list per language** in the content API (`blog/posts?lang=l`: the labels in
  `l`, the posts in English, as Publications' `texts`).

## 4. The list

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-LIST-01 | With posts, the page lists them, newest first, and no empty card. | posts dated 2026-12-18 and 2026-12-11 | the page is rendered | a section with a visually hidden `<h2>` (the page's heading) and a `<ul>`, one `<li class="post">` per post, 18.12 first; no `blog-empty` || yes (build, unit, 2026-12-12) |
| BLOG-LIST-02 | A row shows the date in the reader's language. | a post dated 2027-01-08 | its row is read on en, de, pt | `<time datetime="2027-01-08">` reading "8 Jan 2027", "8. Jan. 2027", "8 jan. 2027"; never the ISO date as text || yes (build, unit, 2026-12-12) |
| BLOG-LIST-03 | A row says its topic in words, with its glyph. | a Lab post and a Learning post | the rows are read on de | "Labor", "Lernen" (en Lab, Learning; pt Laboratório, Aprendizagem), each after an `aria-hidden` glyph || yes (build, unit, 2026-12-12) |
| BLOG-LIST-04 | A row shows the title and one sentence. | the sample post | its row is read on /de/blog | `<h3>` with the title and `<p>` with the summary, both `lang="en"`; on /en/blog no `lang` on them || yes (build, unit, 2026-12-12) |
| BLOG-LIST-05 | A row says how long the post takes to read, and that it is English. | a 7-minute post | its side is read | "7 min read" / "7 Min. Lesezeit" / "7 min de leitura"; on de and pt also "Auf Englisch" / "Em inglês", on en not || yes (build, unit, 2026-12-12) |
| BLOG-LIST-06 | A post on LinkedIn links there, in a new tab, said in words. | a post with a LinkedIn URL | its side is read on pt | "Também no LinkedIn" → the URL, `target="_blank"`, `rel="noopener noreferrer"`, a hidden "(abre num novo separador)", the `↗` `aria-hidden` || yes (build, unit, 2026-12-12) |
| BLOG-LIST-07 | A post without LinkedIn has no LinkedIn link. | a post without a LinkedIn URL | its row is read | no link in its side || yes (build, unit, 2026-12-12) |
| BLOG-LIST-08 | The fresh database gives the posts in every language. | an empty MySQL with the `seed` profile | `GET /api/content/blog/posts?lang=l` | 200: the labels in `l`, one item, the sample post, English in every language || yes (backend, script, 2026-12-12) |

## 5. The tiles

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-TILES-01 | One tile per post, newest first, then the "next" tile. | two posts, Lab then Learning | the panel is read | a `<ul>` named "2 posts, one tile each" (de "2 Beiträge, je eine Kachel", pt "2 posts, um azulejo cada"), a Lab tile, a Learning tile, then the "next" tile `aria-hidden`; no ghost tiles || yes (build, unit, 2026-12-12) |
| BLOG-TILES-02 | Each tile is named by its post. | the same | a tile is read | `aria-label` "<title> (<date in the page's format>)", `role="img"` || yes (build, unit, 2026-12-12) |
| BLOG-TILES-03 | The panel shows the newest eleven at most. | twelve posts | the panel is read | eleven post tiles and the "next" tile; the list still has twelve rows || yes (unit, 2026-12-12) |
| BLOG-TILES-04 | The legend says the count and what the two glyphs mean. | posts | the legend is read on en | "1 posts, one tile each" is never shown: "1 post, one tile" for one; then "Learning" and "Lab", each after its glyph || yes (build, unit, 2026-12-12) |
| BLOG-TILES-05 | Without motion wanted, the tiles are simply there. | `prefers-reduced-motion: reduce` | the page is loaded | no tile animates (browser) || yes (browser, 2026-12-12) |

## 6. The sample

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-SAMPLE-01 | The sample post says it is a sample. | the sample post | its row is read on en, de, pt | a "Sample" / "Beispiel" / "Exemplo" tag beside its topic || yes (build, unit, 2026-12-12) |
| BLOG-SAMPLE-02 | A real post has no sample tag. | a post without `sample` | its row is read | no tag || yes (build, unit, 2026-12-12) |
| BLOG-SAMPLE-03 | The production build refuses the sample. | the seed with the sample post | the snapshot is taken without `ALLOW_SAMPLE_POSTS=1` | it fails: "Sample post sample-post in blog/posts: the preview only (ALLOW_SAMPLE_POSTS=1); replace it with a real post before building for production" || yes (script; the real API: production refused, preview taken, 2026-12-12) |
| BLOG-SAMPLE-04 | The preview build takes it. | the same | with `ALLOW_SAMPLE_POSTS=1` | the snapshot holds the sample post || yes (script; the real API: production refused, preview taken, 2026-12-12) |
| BLOG-SAMPLE-05 | Only the preview's workflow allows samples. | `build-site.yml` | read | `ALLOW_SAMPLE_POSTS` is set only from `inputs.preview` || yes (script, 2026-12-12) |
| BLOG-SAMPLE-P-01 | A sample without its tag is refused. | the built `/en/blog` | the tag is taken out of the sample's row | BLOG-SAMPLE-01 goes red || yes (break in the build: the tag taken out of /en/blog, 2026-12-12) |

## In the browser, slice 2

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-LIST-09 | The list fits a phone. | `/de/blog` at 390 | measured | no horizontal scroll; every link in `<main>` at least 44 px || yes (browser, 2026-12-12) |
| BLOG-LIST-10 | The row's text reads in light and dark. | `/en/blog` at 1280 | measured | date, topic, title, summary, reading time and tag at 4.5:1 or more || yes (browser, light and dark, 2026-12-12) |

BLOG-EMPTY-01 to 03 stay as cases; with the sample in the seed they are checked by the unit specs
(content without posts), and the built pages hold the one-post state (BLOG-LIST-01).

## Diagram: slice 2

```mermaid
sequenceDiagram
    autonumber
    participant API as Content API (seed R__blog.sql)
    participant F as fetch-content.mjs
    participant NG as ng build (prerender)
    participant P as /l/blog
    F->>API: GET blog/posts ?lang=l
    API-->>F: labels_l, posts (English)
    alt a sample post and no ALLOW_SAMPLE_POSTS
        F-->>F: fail(sample-post) (BLOG-SAMPLE-03)
    else
        F->>NG: blog.json with posts
        NG->>P: { posts = [] : empty card , posts ≠ [] : tiles + rows }
    end
```

```
G = Build → API : get(blog, posts, l) .
    API → Build : ok200(labels_l, posts) .
    Build → Build : { sampleRefused . Build → CI : fail(slug) . end ,
                      accepted . Build → Page : prerender .
                      Page → Visitor : { empty(card_l) . end ,
                                         list(tiles ≤ 11, rows = posts) . end } }
```

| Step in G | Rows |
|---|---|
| `ok200(labels_l, posts)` | BLOG-LIST-08 |
| `sampleRefused`, `accepted` | BLOG-SAMPLE-03, 04, 05 |
| `empty(card_l)` | BLOG-EMPTY-01 to 03 (unit) |
| `list(…)` | BLOG-LIST-01 to 07, BLOG-TILES-01 to 04, BLOG-SAMPLE-01, 02 |
| forbidden: a sample without its tag | BLOG-SAMPLE-P-01 |

## Slice 2: test list

- **Acceptance** (outer first, `acceptance/blog.test.mjs`): A BLOG-LIST-01 on `/en/blog` (one row,
  no empty card), then BLOG-LIST-02 to 06, BLOG-TILES-01, 02, 04, BLOG-SAMPLE-01 on en, de, pt.
- **Backend:** B1 BLOG-LIST-08 (`BlogSeedIntegrationTest`).
- **Script:** S1 BLOG-SAMPLE-03, S2 BLOG-SAMPLE-04 (`fetch-content.test.mjs`), S3 BLOG-SAMPLE-05.
- **Unit:** U1 `formatPostDate` en, de, pt (BLOG-LIST-02); U2 rows newest first, no empty card
  (BLOG-LIST-01); U3 topic, title, summary, `lang` (03, 04); U4 side: minutes, language line,
  LinkedIn or none (05 to 07); U5 tiles, at most 11, names, legend singular and plural (TILES-01
  to 04); U6 sample tag or none (SAMPLE-01, 02); U7 empty card when no posts (EMPTY-01 to 03 kept).
- **Browser:** BLOG-LIST-09, 10, BLOG-TILES-05.
- **Protocol row:** BLOG-SAMPLE-P-01 by a break in a copy of the built page.

**Done 2026-12-12.** Red first, each for its own reason: the scripts 5 of 24; the unit specs 14 of 19
on a stub (the five slice-1 specs held); `BlogSeedIntegrationTest` 3 of 9 (no `blog/posts`); the
acceptance file on the test commit's build with the branch's snapshot 4 of 12 (no list). Green:
scripts 41, blog specs 19, the whole unit suite 303 (one timing check, SHELL-12, failed under the
client turn's load and passed alone twice), backend 9, `acceptance` 159, `acceptance:browser` 234,
`acceptance:nginx` 16. Against the real API, the snapshot without `ALLOW_SAMPLE_POSTS` stopped
naming `sample-post`. Built pages beside the mock-up in `docs/mockups/blog/built/list-*.png`;
departures: S1's tag in the site's tokens, S3's titles and tiles not yet links.


# Slice 3: a post's page (BLOG-03)

Decided by the session (no one waits on Zua; Zua may change each):
- **S5 The body as blocks, not Markdown, for now.** A post's `body` is a list of blocks, each a
  paragraph (`p`) or a section heading (`h2`, with its `id`), rendered by Angular as text (no HTML
  from the content, nothing to sanitise, no new dependency). Quotes, code and figures join when a
  post needs them; a Markdown step in the snapshot can replace the blocks later.
- **S6 Posts are not in the sitemap yet.** The sample is a sample, and the sitemap is a static
  file; it is generated from the posts with Zua's first post (`BLOG-POST-SITEMAP`, open).
- **S7 Hover in one direction.** A tile lifts on hover and focus; the row-and-tile wash of the spec
  waits (it needs a script for a handful of posts).
- The sample post gets a short body that says it is a sample and what a post page holds; nothing
  about the work.

## 7. The post page

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-POST-01 | Every post has a page in every language. | the sample post | the site is built | `/en/blog/sample-post/index.html`, `/de/…`, `/pt/…`, `<html lang>` en, de, pt || yes (build, unit, 2026-12-12) |
| BLOG-POST-02 | The browser tab names the post. | the same | `<title>` is read | "Sample post: how a post will look here — Alexandre Zua Caldeira" || yes (build, unit, 2026-12-12) |
| BLOG-POST-03 | Search engines see one text, the English page. | `/de/blog/sample-post` | the head is read | one `<link rel="canonical" href="https://zuacaldeira.com/en/blog/sample-post">`; the same on en and pt || yes (build, unit, 2026-12-12) |
| BLOG-POST-04 | The menu still says you are in the Blog. | `/pt/blog/sample-post` | the menu is read | blog `aria-current="page"`, no other || yes (build, unit, 2026-12-12) |
| BLOG-POST-05 | The page opens with a way back, the date, the topic and the reading time. | `/de/blog/sample-post` | the head is read | "← Alle Beiträge" → `/de/blog` (44 px), then `<time datetime="2026-12-11">` "11. Dezember 2026", "Labor", "1 Min. Lesezeit"; en "11 December 2026", pt "11 de dezembro de 2026"; the sample's tag || yes (build, unit, 2026-12-12) |
| BLOG-POST-06 | Then the title, the summary and who wrote it. | the same | read | one `<h1>` with the title and the summary as the lede, both `lang="en"` on de and pt; "Von Alexandre Zua Caldeira" (en "By", pt "Por") with "Auch auf LinkedIn ↗" beside it (new tab, said in words) when the post has a URL; "Auf Englisch" on de and pt || yes (build, unit, 2026-12-12) |
| BLOG-POST-07 | The text is the post's, in English. | the same | `<article>` is read | the body's blocks in order, paragraphs as `<p>`, headings as `<h2 id>`; the article `lang="en"` on de and pt || yes (build, unit, 2026-12-12) |
| BLOG-POST-08 | From 900 px a rail lists the post's sections. | a post with two `h2` blocks | the page is read | a `<nav>` named "Auf dieser Seite" (en "On this page", pt "Nesta página"), one link per `h2` to `#<id>`, each 44 px; no rail when the post has no `h2` || yes (build, unit, browser at 1280, 2026-12-12) |
| BLOG-POST-09 | The page ends with LinkedIn and the other posts. | a post with a LinkedIn URL, between an older and a newer one | the end is read | "Comment on LinkedIn ↗" (new tab, said in words); a card for the older post ("Older", its title, → its page), one for the newer ("Newer"), and "All posts → Blog" → `/l/blog` || yes (unit; build for the one post, 2026-12-12) |
| BLOG-POST-10 | The newest and the oldest post have one neighbour card. | one post | the end is read | no older, no newer card; "All posts" stays || yes (build, unit, 2026-12-12) |
| BLOG-POST-11 | In the web server a post opens straight away. | the web image's nginx | `/de/blog/sample-post`, with a slash | `200` with no redirect; with the slash one `301` || yes (nginx, 2026-12-12) |
| BLOG-POST-13 | The language links of a post lead to the same post. | `/de/blog/sample-post` | EN, DE, PT are read | `/en/blog/sample-post`, `/de/…` (current), `/pt/…`; found on the first build, where they led to `/l/blog` || yes (build, unit, 2026-12-12) |
| BLOG-POST-12 | A post page fits a phone and reads in light and dark. | `/de/blog/sample-post` at 390; `/en/…` at 1280 light and dark | measured | no horizontal scroll, links 44 px; text 4.5:1 or more || yes (browser, light and dark, 2026-12-12) |

## 8. The list links its posts (S3 lifted)

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-LIST-11 | A row's title is the link to its post. | the sample post on /pt/blog | its title is read | `<h3><a href="/pt/blog/sample-post">` with the title, 44 px || yes (build, unit, 2026-12-12) |
| BLOG-TILES-06 | A tile is a link to its post, named by it. | the same | the tile is read | `<a href="/pt/blog/sample-post" aria-label="<title> (<date>)">`, lifting on hover and focus (not under reduced motion) || yes (build, unit, 2026-12-12) |

## Slice 3: test list

- **Acceptance** (outer first, `acceptance/blog-post.test.mjs`): A BLOG-POST-05 on
  `/de/blog/sample-post`, then BLOG-POST-01 to 04, 06, 07, 10 and BLOG-LIST-11, BLOG-TILES-06 on the
  list (BLOG-LIST-09's phone count grows to three links).
- **Backend:** B1 the sample post's body in `BlogSeedIntegrationTest`.
- **Unit:** U1 `postDate` long form en, de, pt; U2 the post page's head (05, 06); U3 the article's
  blocks (07); U4 the rail or none (08); U5 the end: LinkedIn, older, newer, all posts (09, 10);
  U6 canonical set and removed on leaving; U7 the list's links (LIST-11, TILES-06); U8 the prerender
  params (every post in every language).
- **nginx:** BLOG-POST-11. **Browser:** BLOG-POST-12.

**Done 2026-12-12.** Red first: the acceptance file on slice 2's build 9 of 9; the unit specs 16 of 33
on stubs; `BlogSeedIntegrationTest` 3 of 9 on the test commit (no body, no post labels). The first
build found three things the specs had not: the language links of a post led to `/l/blog`
(BLOG-POST-13, red in a unit spec, then fixed), the site's fonts hold no `←` (SHELL-13b; the back
arrow is drawn), and the page's own `<footer>` misled SHELL-07 (now a `<section>`); SHELL-02 and
SHELL-04 now walk every built post page too. Compared with the mock-up before the push: the head's
tile, LinkedIn beside the byline and the end in the text's column were added. Green: unit 319
(SHELL-12, a focus timing check, timed out in the full run under the client turn's load and passed
alone), backend 9, `acceptance` 169, `acceptance:browser` 237, `acceptance:nginx` 17. Built pages in
`docs/mockups/blog/built/post-*.png` and `list-*.png`. Left out (Zua may ask for them): the rail's
current-section mark and the row-and-tile wash (both need a script, S7), arrows on the Older and
Newer cards, posts in the sitemap (S6), quotes, code and figures in a body (S5).



# Slice 4: quotes, code and figures in a post (BLOG-04)

Asked by the PM for light turn 6 (12.12.2026), S5's default: no Zua input needed. Decided by the
session (Zua may change each):
- **S8 Three more block types, still blocks.** `quote` (`text`, optional `source`), `code` (`text`)
  and `figure` (`src`, `alt`, `width`, `height`, optional `caption`), each rendered by Angular as
  text, as S5 left it: no HTML from the content, no Markdown, no highlighter, no new dependency.
- **S9 Code wraps, it does not scroll.** A code block keeps its line breaks and wraps long lines
  (`pre-wrap`), so a phone never scrolls sideways and the block needs no focusable scroll region.
- **S10 A post's pictures live in the site.** A figure's `src` is a path under `/blog/<slug>/`, a
  file in `frontend/public/blog/<slug>/`; it carries its size (no layout shift) and its `alt`. The
  snapshot refuses a figure that breaks any of this, and any block type the page cannot show.
- The sample post gets one quote, one code block and one figure (a drawing of a post page, an SVG
  that reads on light and dark), so the preview shows them; nothing about the work.

## 9. Quotes, code and figures

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-BODY-01 | A quote stands apart, with where it is from. | a `quote` block with a source | the article is read | `<figure class="post-page__quote"><blockquote><p>` the text, then `<figcaption>` the source; without a source no `<figcaption>` || yes (unit, build, 2026-12-12) |
| BLOG-BODY-02 | Code keeps its lines and its spacing. | a `code` block of two lines, one indented | the article is read | `<pre class="post-page__code"><code>` with the text exactly, line break and spaces kept || yes (unit, build, 2026-12-12) |
| BLOG-BODY-03 | A figure shows its picture with a description and a caption. | a `figure` block | the article is read | `<figure class="post-page__figure">`, `<img>` with its `src`, `alt`, `width`, `height`, `loading="lazy"`, then `<figcaption>` the caption; without a caption none || yes (unit, build, 2026-12-12) |
| BLOG-BODY-04 | The blocks stay in the post's order, and the rail still lists only sections. | a body p, quote, h2, code, figure | the page is read | the article's children in that order; the rail one link, the `h2` || yes (unit, 2026-12-12) |
| BLOG-BODY-05 | A block the page cannot show stops the build. | a post with a block of type `table` | the snapshot is taken | it fails naming the post, the block's number and its type || yes (the snapshot script, 2026-12-12) |
| BLOG-BODY-06 | A figure without its description, its size or its picture stops the build. | a figure with an empty `alt`; one without `width`; one whose `src` is not under `/blog/<slug>/`; one whose file is missing | the snapshot is taken | each fails naming the post and what is wrong || yes (the snapshot script, 2026-12-12) |
| BLOG-BODY-07 | The sample shows one of each on the preview. | the built `/de/blog/sample-post` | the article is read | its blocks in order: p, h2, p, quote, code, figure, h2, p; the figure's image is in the build || yes (build, backend, 2026-12-12) |
| BLOG-BODY-08 | On a phone nothing scrolls sideways, and a quote, code and the caption read in light and dark. | `/de/blog/sample-post` at 390; `/en/…` at 1280 light and dark | measured | no horizontal scroll, the figure no wider than the column; every text 4.5:1 or more || yes (browser, light and dark, 2026-12-12) |
| BLOG-BODY-P-01 | Code that loses its indentation is refused. | the same | the `<code>`'s spaces are collapsed | BLOG-BODY-02 goes red || yes (break in the unit spec: spaces collapsed, 2026-12-12) |

## Slice 4: test list

- **Acceptance** (outer first): A BLOG-BODY-07 in `acceptance/blog-post.test.mjs` (BLOG-POST-07's
  block list grows with it).
- **Scripts:** S1 an unknown block type (05); S2 a figure without `alt`, without a size, outside
  `/blog/<slug>/`, its file missing (06); S3 the sample's own figure passes.
- **Unit:** U1 quote with and without source (01); U2 code kept exactly (02, P-01); U3 figure with and
  without caption (03); U4 order and rail (04).
- **Backend:** B1 the sample's body in `BlogSeedIntegrationTest`.
- **Browser:** BLOG-BODY-08 in `acceptance/browser/blog-page.test.mjs`.

**Done 2026-12-12.** Red first: unit 5 of 16 on the stub, scripts 6 of 31, acceptance 2 of 11 on
slice 3's build. Green: unit 326 (whole frontend suite; SHELL-12 held under this turn's load), scripts
48, backend `BlogSeedIntegrationTest` 9 and `PublicationsSeedIntegrationTest` 8 (the first run of
every IT found a stale `R__writing.sql` in a local `target/classes`, left from PUB-01's rename; gone
with it, not in the source), `acceptance` 170 on a local production build, `acceptance/browser/
blog-page` 12. Built pages in `docs/mockups/blog/built/blocks-*.png`. The sketch is an SVG with
its own paper and hex colours (an asset, not a component), so it reads the same in light and dark.
`post-page.css` was over its 4 kB budget before this slice (a warning); now 5.7 kB.


# Slice 5: posts in the sitemap, the rail's mark, the row and its tile (BLOG-05)

Asked by the PM for light turn 7 (13.12.2026): S6 and S7 as the defaults left in slice 3, no Zua
input needed. Decided by the session (Zua may change each):
- **S11 The sitemap is written from the snapshot.** `npm run content` writes `public/sitemap.xml`
  (now git-ignored): the 24 pages as before (their list moves from the hand-written file into
  `scripts/sitemap.mjs`), then one URL per post. This lifts D43's "hand-written" for the sitemap;
  HOME-PAGE-08 still ties every URL to a built page.
- **S12 A post is in the sitemap once, at its English address,** the page the canonical names
  (BLOG-POST-03); its date is the URL's `<lastmod>`. The de and pt pages of a post are not listed.
- **S13 A sample post is never in the sitemap,** not even on the preview: it is not a page to be
  found. So the preview's sitemap keeps its 24 URLs until Zua's first post.
- **S14 The rail marks the section being read:** the last `h2` whose top has passed a line 96 px
  under the window's top (the sticky header and the headings' `scroll-margin-top`); none before the
  first; the last when the page is scrolled to its end. The link gets `aria-current="location"` and
  the ochre left rule the hover already draws. Without JavaScript nothing is marked.
- **S15 A row and its tile answer each other** on hover and focus, as `blog-spec.md` draws it: the
  row is washed (`--post-wash`, `--zc-azul-wash` at half strength, fading to the right: the full
  wash leaves the ochre topic at 4.24:1 in Cobalto, half keeps every glaze at 4.58:1 or more) and the
  tile lifts. Angular binds it, no
  separate script. Under reduced motion the wash stays and nothing lifts.

## 10. Posts in the sitemap

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-SITEMAP-01 | Every post is in the sitemap once, at its English address, with its date. | posts `second` (2027-01-08) and `first` (2027-01-01), newest first | the sitemap is written | after the 24 pages `https://zuacaldeira.com/en/blog/second` with `<lastmod>2027-01-08</lastmod>`, then `…/en/blog/first` with `2027-01-01`; no `/de/blog/…`, no `/pt/blog/…` || yes (the sitemap script, 2026-12-13) |
| BLOG-SITEMAP-02 | A sample post is not in the sitemap. | the sample post and `first` | the sitemap is written | `…/en/blog/first` only; nothing with `sample-post` || yes (the sitemap script, 2026-12-13) |
| BLOG-SITEMAP-03 | Without posts the sitemap holds the 24 pages, as before. | no posts | the sitemap is written | the 24 URLs of BLOG-PAGE-05, en, de, pt in that order, no `<lastmod>` || yes (the sitemap script, 2026-12-13) |
| BLOG-SITEMAP-04 | Taking the snapshot writes the sitemap into the site. | the content API with the sample post | `npm run content` runs | `public/sitemap.xml` is written, a valid `urlset`; the built one is the same file || yes (the snapshot script, build, 2026-12-13) |
| BLOG-SITEMAP-05 | The built sitemap lists the pages and every post that is not a sample, each a built page. | the built site | `sitemap.xml` is read | the 24 pages plus `/en/blog/<slug>` of every non-sample post in the snapshot; HOME-PAGE-08 holds || yes (build; the posts part waits for a real post, 2026-12-13) |
| BLOG-SITEMAP-P-01 | A sample in the sitemap is refused. | the same | the sample is let through | BLOG-SITEMAP-02 goes red || yes (break in the script: the sample let through, 2026-12-13) |

## 11. The rail marks where you are

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-RAIL-01 | Before the first section, no section is marked. | headings at 400 and 1200 px below the line | the section is worked out | none || yes (unit, 2026-12-13) |
| BLOG-RAIL-02 | A section is marked once its heading has passed the line. | headings at −300 and 200 px | the same | the first || yes (unit, 2026-12-13) |
| BLOG-RAIL-03 | Of the headings passed, the last one is marked. | headings at −900, −40 and 600 px | the same | the second || yes (unit, 2026-12-13) |
| BLOG-RAIL-04 | At the end of the page the last section is marked, even if its heading never reached the line. | headings at −900 and 300 px, the page scrolled to its end | the same | the second || yes (unit, 2026-12-13) |
| BLOG-RAIL-05 | The marked link says so to a screen reader; only one is marked. | a post with two sections, the second current | the rail is read | its second link has `aria-current="location"`, the first none || yes (unit, 2026-12-13) |
| BLOG-RAIL-06 | Without a script the rail marks nothing. | the built `/en/blog/sample-post` | the rail is read | no `aria-current` in the rail || yes (build, 2026-12-13) |
| BLOG-RAIL-07 | In a browser, scrolling to a section marks it. | `/en/blog/sample-post` at 1280 | the second section's heading is scrolled to the top | that rail link is `aria-current="location"` with a 3 px ochre rule at its left; back at the top none || yes (browser, 2026-12-13) |
| BLOG-RAIL-P-01 | Marking every passed section is refused. | the same | the rule "the last passed" becomes "the first passed" | BLOG-RAIL-03 goes red || yes (break in the unit: the first passed instead of the last, 2026-12-13) |

## 12. A row and its tile answer each other

| ID | In plain words | Given | When | Then | Covered |
|----|----------------|-------|------|------|---------|
| BLOG-WASH-01 | Pointing at a row washes it and lifts its tile. | two posts on /en/blog | the pointer enters the second row | that row and its tile carry `is-on`; the first row and tile not || yes (unit, 2026-12-13) |
| BLOG-WASH-02 | Pointing at a tile washes its row. | the same | the pointer enters the first tile | the first row and tile carry `is-on` || yes (unit, 2026-12-13) |
| BLOG-WASH-03 | Focus does the same, for the keyboard. | the same | the second row's title link gets focus, then the first tile | the second row and tile `is-on`, then only the first || yes (unit, 2026-12-13) |
| BLOG-WASH-04 | Leaving undoes it. | a row `is-on` | the pointer leaves, or focus leaves | no row and no tile `is-on` || yes (unit, 2026-12-13) |
| BLOG-WASH-05 | In a browser the row turns washed and the tile lifts; under reduced motion it only washes. | `/en/blog` at 1280 | the pointer rests on the sample's row | the row's background is not plain, the tile's transform is not `none`; with reduced motion the background changes and the transform stays `none` || yes (browser, both motions, 2026-12-13) |
| BLOG-WASH-06 | A washed row still reads. | the same, light and dark | the row is washed | every text in it at 4.5:1 or more || yes (browser, light and dark, 2026-12-13) |

## Slice 5: test list

- **Acceptance** (outer first): A BLOG-SITEMAP-05 in `acceptance/home.test.mjs` (HOME-PAGE-07's
  expected list grows with the posts), then BLOG-RAIL-06 in `acceptance/blog-post.test.mjs`.
- **Scripts:** S1 BLOG-SITEMAP-01, S2 02, S3 03 (`scripts/sitemap.test.mjs`); S4 BLOG-SITEMAP-04
  (`fetch-content.test.mjs`: the script's run writes the file).
- **Unit:** U1 `currentSection` (BLOG-RAIL-01 to 04); U2 the rail's `aria-current` (05); U3 row and
  tile on pointer and focus (BLOG-WASH-01 to 04).
- **Browser:** BLOG-RAIL-07, BLOG-WASH-05, 06 in `acceptance/browser/blog-page.test.mjs`.
- **Protocol rows:** BLOG-SITEMAP-P-01, BLOG-RAIL-P-01 by a break, once, then restored.
- **The budget** (PM, turn 7): `post-page.css` was 5.7 kB against a 4 kB warning. The article's
  blocks move into their own component, `PostBody`, with their styles; no change on the page
  (the unit and browser checks of slices 3 and 4 hold).

**Done 2026-12-13.** Red first: scripts 5 of 53, unit 10 of 52 on stubs, acceptance 1 (the sitemap
still in git), browser 4 of 5 on slice 4's build (the light wash at full strength measured 4.24:1,
which set S15's half strength). Green: scripts 53, the whole unit suite 339 (5 skipped, as before),
`acceptance` 173, `acceptance/browser/blog-page` 17, `acceptance:nginx` 17, on a local preview build
(`ALLOW_SAMPLE_POSTS=1`). The rail's browser check first read the mark mid-way through the site's
smooth scroll; it now jumps. **The budget:** `next`'s build warned for `post-page.css` 5.72 kB and
`blog.css` 5.70 kB; the article is `PostBody`, the rail and its scrolling `PostRail`, the panel
`PostTiles` (blog-spec.md's name) and the empty card `BlogEmpty`, each with its styles, and neither
page warns now. The tiles get the list's signal as an input: a `model()` added 1.33 kB to the initial
bundle, which was already 1.65 kB over its 500 kB warning on `next` and stays there (not this
slice's). Built pages in `docs/mockups/blog/built/wash-*.png` and `rail-*.png`: as the mock-up, the
wash lighter (S15).
