import { InjectionToken } from '@angular/core';
import { Language } from '../models/i18n';

/** One language's home hero, as `GET /api/content/home/hero?lang=xx` answers it (D3). */
export interface HomeHero {
  readonly headline: string;
  readonly lede: string;
  readonly workCta: string;
  readonly cvCta: string;
  readonly paperCta: string;
  readonly latticeLabel: string;
  readonly latticeCaption: string;
}

/**
 * One language's page head, `GET /api/content/<page>/head?lang=xx` (D11 in software.md), for the
 * Software, Writing and Research pages (D13 in publications.md).
 */
export interface PageHead {
  readonly eyebrow: string;
  readonly heading: string;
  readonly intro: string;
}

/** One language's lead case study of the Software page (D19); notation between backticks (D18). */
export interface SoftwareLead {
  readonly kicker: string;
  readonly title: string;
  readonly status: string;
  readonly labels: {
    readonly question: string;
    readonly built: string;
    readonly protocol: string;
    readonly live: string;
    readonly result: string;
    readonly stack: string;
  };
  readonly question: string;
  readonly built: string;
  readonly built2: string;
  readonly protocol: string;
  readonly runCaption: string;
  readonly live: string;
  readonly result: string;
  readonly stack: string;
  /** The Run figure's name and caption (D22). */
  readonly figure: string;
  readonly shotAlt: string;
  readonly shotCaption: string;
}

/** A link of a piece of work: inside the site (a file) or outside it (D26, D27). */
export interface WorkLink {
  readonly label: string;
  readonly href: string;
}

/** One piece of "More work" (D26): names, stacks and targets are the same in every language. */
export interface WorkRow {
  readonly id: string;
  readonly kicker: string;
  readonly title: string;
  readonly text: string;
  readonly stack: string;
  readonly links: readonly WorkLink[];
}

/** One language's "More work" of the Software page, its rows in the page's order (D26). */
export interface SoftwareWork {
  readonly heading: string;
  readonly rows: readonly WorkRow[];
}

/** One language's "How I work" (D28): three steps in the page's order, and the type's caption. */
export interface SoftwareHow {
  readonly heading: string;
  readonly steps: readonly { readonly title: string; readonly text: string }[];
  readonly caption: string;
}

/** A statement quoted from the paper: notation, the same in every language (HOME-PAPER-04, D31). */
export interface PaperStatement {
  /** `theorem`, `definition`, `lemma` or `proposition`; a string, as the snapshot's JSON types it. */
  readonly kind: string;
  readonly number: number;
  readonly name?: string;
  readonly text: string;
}

/** One language's labels of the paper, shared by pages (`shared/paper`, HOME-PAPER-09, D30). */
export interface SharedPaper {
  readonly eyebrow: string;
  readonly paperTitle: string;
  readonly year: number;
  readonly theorem: string;
  readonly definition: string;
  readonly lemma: string;
  readonly proposition: string;
  readonly evidence: string;
  readonly read: string;
  readonly allResearch: string;
  readonly more: string;
  readonly pdfUrl: string;
  readonly statements: readonly PaperStatement[];
}

/** Text several pages read, `@page-content/shared` (D30). */
export interface SharedContent {
  readonly paper: Readonly<Record<Language, SharedPaper>>;
}

/** The home page's text, `@page-content/home` (D21). */
export interface HomeContent {
  readonly hero: Readonly<Record<Language, HomeHero>>;
}

/** The Software page's text, `@page-content/software` (D21). */
export interface SoftwareContent {
  readonly head: Readonly<Record<Language, PageHead>>;
  readonly lead: Readonly<Record<Language, SoftwareLead>>;
  readonly work: Readonly<Record<Language, SoftwareWork>>;
  readonly how: Readonly<Record<Language, SoftwareHow>>;
  /** The proof band's own line (D30). */
  readonly proof: Readonly<Record<Language, { readonly kicker: string }>>;
}

/** An author of a text, as published; `self` marks the site's author (WR-LIST-03). */
export interface TextAuthor {
  readonly name: string;
  readonly self?: boolean;
}

/**
 * One text of the Publications page (D11, D15 in publications.md): all but the note is the same in every
 * language. A link inside the site reads the list's `read`; one outside reads its own `label`.
 */
export interface PublicationText {
  readonly id: string;
  readonly year: number;
  /** `workshop`, `conference` or `report`; a string, as the snapshot's JSON types it. */
  readonly kind: string;
  readonly title: string;
  readonly authors: readonly TextAuthor[];
  readonly venue: string;
  readonly note?: string;
  readonly href: string;
  readonly label?: string;
  readonly external: boolean;
}

/** One language's list of the Publications page, `publications/texts` (D11 in publications.md). */
export interface PublicationTexts {
  readonly inEnglish: string;
  readonly read: string;
  readonly newTab: string;
  readonly kinds: Readonly<Record<string, string>>;
  readonly items: readonly PublicationText[];
}

/** The Publications page's text, `@page-content/publications` (D21 in software.md; publications.md). */
export interface PublicationsContent {
  readonly head: Readonly<Record<Language, PageHead>>;
  readonly texts: Readonly<Record<Language, PublicationTexts>>;
}

/**
 * One language's paper card, `research/paper` (D2 in research.md): its labels, and the paper's
 * author, venue and abstract, the same in every language (the abstract in English, R2). Title, year,
 * PDF and read label are `shared/paper`'s.
 */
export interface ResearchPaper {
  readonly kind: string;
  readonly note: string;
  readonly inEnglish: string;
  readonly abstractLabel: string;
  readonly author: string;
  readonly venue: string;
  readonly abstract: string;
}

/** The Research page's text, `@page-content/research` (D2 in research.md). */
export interface ResearchContent {
  readonly head: Readonly<Record<Language, PageHead>>;
  readonly paper: Readonly<Record<Language, ResearchPaper>>;
  /** What it proves: its heading; the statements are `shared/paper`'s (D3). */
  readonly results: Readonly<Record<Language, { readonly heading: string }>>;
  readonly checked: Readonly<Record<Language, ResearchChecked>>;
  readonly tool: Readonly<Record<Language, ResearchTool>>;
  readonly more: Readonly<Record<Language, ResearchMore>>;
}

/**
 * One language's closing row, `research/more` (D2): the earlier papers' words (the page makes the
 * link to the Publications page, D22) and ResearchGate, the one profile (Q3), which opens a new tab.
 */
export interface ResearchMore {
  readonly heading: string;
  readonly earlier: string;
  readonly newTab: string;
  readonly researchGate: WorkLink;
}

/**
 * One language's tool, `research/tool` (D2): reticulateP in the Software row's terms, its text the
 * Software row's word for word (D6), one link inside the site in the page's language (D22).
 */
export interface ResearchTool {
  readonly heading: string;
  readonly kicker: string;
  readonly title: string;
  readonly text: string;
  readonly stack: string;
  readonly link: WorkLink;
}

/**
 * One language's "How it was checked", `research/checked` (D2): the paper's four figures, their
 * values the same in every language (no rung note since D26).
 */
export interface ResearchChecked {
  readonly heading: string;
  readonly figures: readonly { readonly value: string; readonly label: string }[];
}

/** A stop of the About page's route: its chapter's id, the same in every language, and its place. */
export interface AboutStop {
  readonly id: string;
  readonly place: string;
}

/**
 * One language's route of the About page, `about/route` (D1, D10 in about.md): its labels, with
 * `{n}` and `{total}` to fill in, and the four stops in route order.
 */
export interface AboutRoute {
  readonly label: string;
  readonly chapter: string;
  readonly chapterOf: string;
  readonly movedOn: string;
  readonly newTab: string;
  readonly stops: readonly AboutStop[];
}

/** The About page's text, `@page-content/about` (D1 in about.md); the chapters join in slice 3. */
export interface AboutContent {
  readonly head: Readonly<Record<Language, PageHead>>;
  readonly route: Readonly<Record<Language, AboutRoute>>;
}

/** One language's empty Blog page, `blog/empty` (BLOG-EMPTY-01 to 03 in blog.md). */
export interface BlogEmpty {
  readonly heading: string;
  readonly text: string;
  readonly when: string;
  readonly papers: string;
  readonly follow: string;
  readonly newTab: string;
  readonly tiles: string;
}

/** One post in the list, English in every language (BLOG-LIST-01 to 08, S4 in blog.md). */
export interface BlogPost {
  readonly slug: string;
  /** ISO date, shown only through `postDate` (BLOG-LIST-02). */
  readonly date: string;
  readonly topic: 'learn' | 'lab';
  readonly title: string;
  readonly summary: string;
  readonly minutes: number;
  readonly linkedin: string | null;
  /** The preview's sample post, tagged on the page and refused by production's build (S1, S2). */
  readonly sample?: boolean;
  /** The text, as blocks (S5, S8): paragraphs, section headings, quotes, code and figures, English. */
  readonly body: readonly PostBlock[];
}

/** One block of a post's text (BLOG-POST-07, BLOG-BODY-01 to 04; S5, S8 in blog.md). */
export type PostBlock =
  | { readonly type: 'p'; readonly text: string }
  | { readonly type: 'h2'; readonly id: string; readonly text: string }
  | { readonly type: 'quote'; readonly text: string; readonly source?: string }
  | { readonly type: 'code'; readonly text: string }
  | {
      readonly type: 'figure';
      /** A file under `/blog/<slug>/` in `public/` (S10), checked by the snapshot. */
      readonly src: string;
      readonly alt: string;
      readonly width: number;
      readonly height: number;
      readonly caption?: string;
    };

/** The post page's labels (BLOG-POST-05 to 10). */
export interface PostLabels {
  readonly back: string;
  readonly toc: string;
  readonly by: string;
  readonly discuss: string;
  readonly older: string;
  readonly newer: string;
}

/** One language's list of posts, `blog/posts`: the labels in that language, the posts in English. */
export interface BlogPosts {
  readonly topics: Readonly<Record<BlogPost['topic'], string>>;
  /** `{n}` stands for the minutes. */
  readonly minutes: string;
  readonly inEnglish: string;
  readonly linkedin: string;
  readonly newTab: string;
  readonly sample: string;
  /** The panel's name and legend for one post and for several; `{n}` stands for the count. */
  readonly panelOne: string;
  readonly panelMany: string;
  readonly post: PostLabels;
  /** Newest first. */
  readonly items: readonly BlogPost[];
}

/** The Blog page's text, `@page-content/blog` (docs/examples/blog.md). */
export interface BlogContent {
  readonly head: Readonly<Record<Language, PageHead>>;
  readonly empty: Readonly<Record<Language, BlogEmpty>>;
  readonly posts: Readonly<Record<Language, BlogPosts>>;
}

/** The content the build took from the API before prerendering (D25: scripts/fetch-content.mjs). */
export interface ContentSnapshot {
  readonly home: HomeContent;
  readonly software: SoftwareContent;
  readonly publications: PublicationsContent;
  readonly blog: BlogContent;
  readonly research: ResearchContent;
  readonly about: AboutContent;
  readonly shared: SharedContent;
}

/**
 * Each page's text, provided by its route from `@page-content/<page>`, so a page downloads only
 * its own (D20, D21); specs provide theirs with `provideTestContent()`.
 */
export const HOME_CONTENT = new InjectionToken<HomeContent>('HOME_CONTENT');
export const SOFTWARE_CONTENT = new InjectionToken<SoftwareContent>('SOFTWARE_CONTENT');
export const PUBLICATIONS_CONTENT = new InjectionToken<PublicationsContent>('PUBLICATIONS_CONTENT');
export const BLOG_CONTENT = new InjectionToken<BlogContent>('BLOG_CONTENT');
export const RESEARCH_CONTENT = new InjectionToken<ResearchContent>('RESEARCH_CONTENT');
export const ABOUT_CONTENT = new InjectionToken<AboutContent>('ABOUT_CONTENT');
/** Text several pages read, provided by each route that needs it (D30). */
export const SHARED_CONTENT = new InjectionToken<SharedContent>('SHARED_CONTENT');
