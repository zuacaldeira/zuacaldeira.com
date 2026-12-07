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
2. **The list** (later, with the first post Zua publishes): `blog/posts` in the content API, one
   row per post (date, topic, title link, summary, reading time, "Also on LinkedIn"), the panel's
   tiles, the empty state only when there are none (`BLOG-LIST-nn`, `BLOG-TILES-nn`).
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
