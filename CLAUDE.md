# CLAUDE.md — zuacaldeira.com

This is a personal website for Zua Caldeira, built with Angular 21 and deployed to a VPS.

The Angular app lives in `frontend/`; the Spring Boot content API in `backend/` (see `docs/tdd.md`).
The build takes its text from that API (see "Build & Dev Commands").
Run the commands below in `frontend/`. Paths in this file (`src/...`, `public/...`, `dist/...`)
are relative to `frontend/`.

## Build & Dev Commands

```bash
npm run content    # Content snapshot from the build's backend (needed before start/build)
npm start          # Dev server at http://localhost:4200
npm run build      # Production build (prerendered SSR output)
npm test           # Run tests (Vitest)
npm run watch      # Dev build with file watching
npm run serve:ssr:zuacaldeira-com  # Serve SSR build locally
```

Build output: `dist/zuacaldeira-com/browser/` (prerendered static HTML).

**Content snapshot.** `npm run content` (`scripts/fetch-content.mjs`) asks the content API for
every page, section and language and writes one file per page, `src/app/content/generated/<page>.json`
(git-ignored), and stops if a page, section or language is missing, or if any stored string still
holds a gap marker `[[` (D9 in `docs/examples/about.md`). Each page's route file (`pages/home/home.routes.ts`, `pages/software/software.routes.ts`,
`pages/publications/publications.routes.ts`, `pages/research/research.routes.ts`, `pages/about/about.routes.ts`)
imports its own as `@page-content/<page>` and provides it (`HOME_CONTENT`, `SOFTWARE_CONTENT`,
`PUBLICATIONS_CONTENT`, `RESEARCH_CONTENT`, `ABOUT_CONTENT`), so a
page downloads only its own text (D20, D21 in `docs/examples/software.md`). Text several pages read
is a page of its own, `shared` (`shared.json`, `@page-content/shared`, `SHARED_CONTENT`; today the
paper's labels at `shared/paper`, read by the shared `common/theorem-band/`, D30), provided by each
route that needs it. Without the files the build
fails. `tsconfig.spec.json` points `@page-content/*` at `src/app/content/testing/`, so the specs never
need the fetched files. The API
is the build's own backend, from the repo root: `docker compose -f compose.build.yml up --build
--wait` (MySQL and the API on `127.0.0.1:8081`, seeded from `backend/src/main/resources/db/seed`),
and `docker compose -f compose.build.yml down -v` after the build. `CONTENT_API` overrides the
URL. Specs never read the fetched files: they use `provideTestContent()` from
`content/content.testing.ts`.

## Architecture

- **Angular 21** with SSR prerendering (`@angular/ssr`), no runtime server — all routes prerendered to static HTML
- **Standalone components** throughout (no NgModules)
- **Lazy-loaded routes** via `loadComponent()` in `app.routes.ts`
- **Content:** the home hero (table `home_hero`) and the Software, Writing and Research pages
  (table `content_section`, one JSON object per page, section and language) come from the content
  API through the build's snapshot; the rest still lives in `src/app/data/` (one file per page, imported by its lazy page, so the
  initial bundle stays under its 500 kB budget, SHELL-18), `ContentService` (menu, address, profiles) and the i18n files.
  The Research page (`docs/examples/research.md`) is done: the simple shared head (no wall since
  D26), the paper card, its four statements on the theorem band (`shared/paper`'s, which the
  Research route provides too), how it was checked, the tool (the Software page's row, shared as
  `common/work-row/`), and more research. The About page (`docs/examples/about.md`) is being
  rebuilt in slices: the shared head, the route `<nav>` beside the four chapters' headings
  (`about/head`, `about/route`); the chapters' text waits for Zua's words. The hero's lattice wall is generated from
  `scripts/lattice-wall/lattices.json` by `render.py` (never hand-edit it;
  `scripts/lattice-wall.test.mjs` holds it). `.visually-hidden` is the site's one class
  for screen-reader-only words, in `styles.css`; a component's scoped copy reaches nothing outside it

### Folder Layout

```
src/app/
  common/           # Shared UI: navigation/, footer/, language-links/, theme-toggle/, section-header/
  pages/            # Route components: home/, about/, research/, work/, paedagogik/, running/, contact/
  data/             # Page data outside the content API, one file per page (SHELL-18)
  services/         # ThemeService, ContentService, I18nService
  models/           # TypeScript interfaces (including i18n.ts)
  i18n/             # Translation files: en.ts, de.ts, pt.ts
```

## Routing

Routes defined in `src/app/app.routes.ts`. All lazy-loaded:
- `/` is the prerendered English home itself, not a redirect (D1 in `docs/examples/home.md`)
- `/en/...`, `/de/...`, `/pt/...`: `home`, `about`, `software`, `research`, `publications` (`/l/writing` answers 301 to it, PUB-04), `running`,
  `contact` under each language prefix. The prefix sets the language, `<html lang>` and the `hreflang`
  alternates. The menu is software, research, publications, about (SHELL-11; `ContentService.navItems`,
  the phone menu adds Contact): Home and Running are in no menu. Its words are the `nav` keys in the
  i18n files, in lower case in en and pt and with German's capitals in de, never lowered by CSS
  (D45 in `docs/examples/shell.md`). Header, pages and footer share one 1200 px column
  (`--zc-max-width`, SHELL-14); the desktop menu stands at the right, beside `EN DE PT` `software`, `research` and `publications`
  (`docs/examples/software.md`, `research.md`, `publications.md`) are in the sitemap (21 pages). The menus
  mark the page you are on with `aria-current="page"` (D34). The three pages' heads are the shared
  `common/page-head/` (D13 in `publications.md`): eyebrow, `<h1>` and intro, nothing beside them (D26 in
  `research.md`).
- `/404` and `**`: the English 404 page; nginx serves its copy `404.html` with status 404
  (HOME-PAGE-06)
- The old paths (`/home`, `/about`, `/research`, `/running`, `/contact`) answer `301` to their
  English pages in nginx, not in Angular (HOME-PAGE-05)
- `public/sitemap.xml` is written by `npm run content` (`scripts/sitemap.mjs`, git-ignored): every
  page in en, de and pt, then every post that is not a sample at its English address, dated (S11 to
  S13 in `docs/examples/blog.md`); the acceptance tests check it against the build (HOME-PAGE-07, 08,
  BLOG-SITEMAP-05)
- Links inside the site keep the page's language: `pagePath(lang, page)` in `models/i18n.ts`
  makes `/de/about` from the current language and a page name (`NavItem.page`, `about`). Never
  write `routerLink="/about"`; the old path answers `301`. `/` and the 404 page are English, so
  their links go to `/en/...`. The acceptance tests check every built page's links (SHELL-04)
- The language links are the one exception: `LanguageLinks` (`common/language-links/`, `EN DE PT`
  in both bars, the names in the footer) leads to the same page in each language, with `hreflang`;
  `languageLinks(url)` in `models/i18n.ts` makes them from the router's URL, and the 404 page's lead
  to the three home pages (SHELL-01 to 03, SHELL-09)

`/work` and `/paedagogik` are **hidden** — their page components still live in `pages/work/` and
`pages/paedagogik/` (with tests), but the routes and the `ContentService.navItems` entries are
removed until the content is fine-tuned. Restore both to bring the pages back.

Server routes in `src/app/app.routes.server.ts` use `RenderMode.Prerender` for all paths (`**`).

## Key Services

**ThemeService** (`services/theme.service.ts`)
- Signal-based dark mode toggle
- SSR-safe with `isPlatformBrowser` guard
- Persists preference to `localStorage`
- Toggles `.dark-theme` class on `<html>`
- Before first paint, an inline script in `src/index.html`'s `<head>` sets `.dark-theme` by the same
  rule (the saved `zc-theme`, else the device's setting), so no page flashes light (THEME-10, D25).
  The rule is one table, `services/theme-rule.cases.json`, read by the service's spec and by
  `acceptance/theme.test.mjs`, which runs the built pages' head script: change both together

**ContentService** (`services/content.service.ts`)
- Static data provider — typed readonly arrays, no HTTP calls
- All site content (projects, experiences, etc.) defined inline

**I18nService** (`services/i18n.service.ts`)
- Signal-based language switching (`language` signal + computed `translations`)
- SSR-safe, persists to `localStorage`, auto-detects browser language

## Component Patterns

**ZcPage** (`common/navigation/zc-page/zc-page.ts`)
- Responsive layout wrapper used by all page components
- Uses `BreakpointObserver` to switch between `ZcNavMobile` and `ZcNavDesktop`

**General conventions:**
- All components are standalone (no NgModules)
- Component styles use plain CSS (`.css` files)
- SCSS is only used for the Material theme (`src/material-theme.scss`)

## Styling

**Design tokens** — CSS custom properties prefixed `--zc-*` defined in `src/styles.css`:
- Colors: `--zc-text-heading`, `--zc-bg-warm`, `--zc-accent`, etc. They are the living glaze's
  (`docs/examples/theme.md`): `npm run glaze` (`scripts/glaze-tokens.mjs`) writes the `:root` and
  `html.dark-theme` colour blocks between their `glaze:` marker comments from the table
  `services/glaze.json` through the engine `services/glaze.mjs` (the glaze at 12:30 and at 02:00).
  Never edit those lines by hand; THEME-16 in `npm run test:scripts` fails on it
- Spacing: `--zc-space-2` through `--zc-space-24`
- Typography: Fraunces (`--zc-font-heading`), Archivo (`--zc-font-body`), IBM Plex Mono
  (`--zc-font-mono`), each followed by the notation fonts Noto Sans Math and STIX Two Text, which
  `index.html` loads only for the symbols the pages show (SHELL-13, 13b in `docs/examples/shell.md`:
  a new symbol goes into that link's `text=`)

**Material 3 theme** — `src/material-theme.scss`:
- No palette: every `--mat-sys-*` colour is a `--zc-*` token (`mat.theme-overrides`, D9, D14, D15
  in `docs/examples/theme.md`), so Material follows the glaze. THEME-17 (`acceptance/theme.test.mjs`,
  `scripts/material.test.mjs`) fails on a palette or a colour literal
- Restyle a component through its live `--mat-<component>-*` token, never `--mdc-*` (read by nothing
  in Material 21; THEME-19 fails on one). The page's ground and ink are `styles.css`'s `body`
- Typography: the site's tokens, `--zc-font-body` for plain text, `--zc-font-heading` for display
  (toolbar, card titles), never Inter (D43, D44 in `docs/examples/shell.md`)
- Dark theme via `.dark-theme` class on `<html>`; the tokens change there, Material with them

## Internationalization (i18n)

**I18nService** (`services/i18n.service.ts`)
- Signal-based language switching with computed `translations` signal
- SSR-safe with `isPlatformBrowser` guard
- Persists preference to `localStorage` (`zc-lang` key)
- The route's language prefix sets the language (`setLanguage`); browser detection and the saved
  preference are off while `TRANSLATIONS_ENABLED` is `false`
- `language` signal holds current `Language`, `translations` signal holds current `Translations` object

**Type-safe translations** via the `Translations` interface in `models/i18n.ts`
- The site's languages are English, German and Portuguese (`en`, `de`, `pt`), each a full
  translation with its own URL prefix; there is no fallback to English. French is not supported.
  `Language` and `LANGUAGES` (`models/i18n.ts`) are the one list, used by the routes and the
  content snapshot too (I18N-02 in `docs/examples/i18n.md`)
- **Language rules and glossary:** `docs/language.md` (pt-PT, "du" and "tu" to the reader, the
  agreed terms). Read it before writing de or pt copy. `acceptance/language.test.mjs` reads every
  built de and pt page for the forms it forbids, from the JSON block in that file (LANG-01 to 05)
- Translation files live in `src/app/i18n/` — one file per language exporting a `Translations` object
- Covers all sections: nav, hero, about, research, work, paedagogik, running, contact, footer, common labels
- Content arrays (`projects`, `facharbeiten`) are also translated

## Testing

**Vitest** via `@angular/build:unit-test` — run with `npm test`.

- Test files use `*.spec.ts` convention, colocated with source files
- Vitest globals enabled (`describe`, `it`, `expect`, `vi` available without imports)
- `tsconfig.spec.json` extends base config with `vitest/globals` types
- CI runs the backend's and the frontend's tests before the build in `.github/workflows/build-site.yml`
- `npm run test:scripts` runs the build scripts' tests; `npm run acceptance` reads the built site

**Test patterns:**
- Services: use `TestBed.inject()` with `PLATFORM_ID` override for SSR tests
- Components with logic: use `TestBed.createComponent()` with `NO_ERRORS_SCHEMA` to skip template resolution of child components
- Components with router: add `provideRouter([])` to providers
- `window.matchMedia`: must be mocked in `beforeEach` (jsdom doesn't provide it)
- `localStorage`: leaks between test files — explicitly set language/theme in tests rather than assuming defaults
- Input components (`@Input`): set inputs before `detectChanges()`

**Coverage:** 47 test files, 286 tests, 5 of them skipped while `TRANSLATIONS_ENABLED` is `false` (2026-11-15) covering App component, all 3 services, all 22 components, and app routes.

## TypeScript

Strict mode with all extra checks enabled (`tsconfig.json`):
- `strict`, `noImplicitOverride`, `noPropertyAccessFromIndexSignature`, `noImplicitReturns`, `noFallthroughCasesInSwitch`
- Angular: `strictTemplates`, `strictInjectionParameters`, `strictInputAccessModifiers`
- Target: ES2022, TypeScript ~5.9

## Formatting

Prettier config is in `package.json`:
- `printWidth: 100`
- `singleQuote: true`
- HTML files use `angular` parser

## Deployment

- **One build for both sites:** `.github/workflows/build-site.yml` (a reusable workflow) runs the
  backend's tests (`./mvnw verify`), the frontend's (`npm test`, `npm run test:scripts`), starts
  `compose.build.yml`, takes the snapshot (`npm run content`), builds with
  `ng build --configuration production`, removes `CNAME`, copies the prerendered 404 page
  (`404/index.html`) to `404.html` for nginx (HOME-PAGE-06), writes the preview's `robots.txt` when
  asked, runs `npm run acceptance` and `npm run acceptance:nginx` (the web image's nginx config in
  Docker, on the prepared site), and uploads the site as the artifact `site`
- **Live site:** `.github/workflows/deploy.yml` triggers on push to `main` (or `workflow_dispatch`),
  calls the build, then rsyncs the `site` artifact (with `--delete`) over SSH to the VPS at
  `/var/www/zuacaldeira.com/` as user `deploy-zuacaldeira`
- Secrets: `DEPLOY_SSH_KEY`, `DEPLOY_HOST`
- Finishes with a `curl` check that `https://zuacaldeira.com` responds
- `public/CNAME` is a leftover from GitHub Pages; the rsync excludes it
- The live nginx site is kept in `infra/live/nginx-site.conf` (installed by hand as
  `/etc/nginx/sites-available/zuacaldeira.com`; all `add_header` at server level)
- **Preview site:** on push to `next`, `.github/workflows/deploy-next.yml` calls the build with
  `preview: true` (`robots.txt` with `Disallow: /`), packs the artifact into the web image
  (`frontend/Dockerfile`, nginx only), pushes it to
  `ghcr.io/zuacaldeira/zuacaldeira.com-web`, and has the VPS pull and restart it on `127.0.0.1:3130`
  behind the host nginx (https://next.zuacaldeira.com). Server files in `infra/next/`, setup and
  rollback in `docs/deploy-next.md`. Merge `next` into `main` to ship.
- Node 22 in CI
