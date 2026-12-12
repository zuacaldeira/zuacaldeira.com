import { Provider } from '@angular/core';
import { Language } from '../models/i18n';
import {
  ABOUT_CONTENT,
  BLOG_CONTENT,
  ContentSnapshot,
  HOME_CONTENT,
  HomeHero,
  SHARED_CONTENT,
  SharedPaper,
  SOFTWARE_CONTENT,
  PageHead,
  RESEARCH_CONTENT,
  SoftwareHow,
  SoftwareLead,
  SoftwareWork,
  PUBLICATIONS_CONTENT,
  PublicationTexts,
} from './content';

const heroIn = (lang: Language): HomeHero => ({
  headline: `headline ${lang}`,
  lede: `lede ${lang}`,
  workCta: `work ${lang}`,
  cvCta: `cv ${lang}`,
  paperCta: `paper ${lang}`,
  latticeLabel: `label ${lang}`,
  latticeCaption: `caption ${lang}`,
});

const softwareHeadIn = (lang: Language): PageHead => ({
  eyebrow: `eyebrow ${lang}`,
  heading: `heading ${lang}`,
  intro: `intro ${lang}`,
});

const publicationsHeadIn = (lang: Language): PageHead => ({
  eyebrow: `publications eyebrow ${lang}`,
  heading: `publications heading ${lang}`,
  intro: `publications intro ${lang}`,
});

const researchHeadIn = (lang: Language): PageHead => ({
  eyebrow: `research eyebrow ${lang}`,
  heading: `research heading ${lang}`,
  intro: `research intro ${lang}`,
});

// Two texts: a paper on the site with a note, and an article outside it with a co-author first.
const publicationTextsIn = (lang: Language): PublicationTexts => ({
  inEnglish: `in English ${lang}`,
  read: `read ${lang}`,
  newTab: `new tab ${lang}`,
  kinds: { workshop: `workshop ${lang}`, conference: `conference ${lang}`, report: `report ${lang}` },
  items: [
    {
      id: 'paper',
      year: 2026,
      kind: 'workshop',
      title: 'A Paper',
      authors: [{ name: 'A. Self', self: true }],
      venue: 'W 2026 · A Workshop',
      note: `note ${lang}`,
      href: '/assets/pdfs/paper.pdf',
      external: false,
    },
    {
      id: 'article',
      year: 2010,
      kind: 'conference',
      title: 'An Article',
      authors: [{ name: 'B. Other' }, { name: 'A. Z. Self', self: true }],
      venue: 'C 2010 · A Conference',
      href: 'https://example.org/article',
      label: 'example.org',
      external: true,
    },
  ],
});

const softwareLeadIn = (lang: Language): SoftwareLead => ({
  kicker: `kicker ${lang}`,
  title: `title ${lang}`,
  status: `status ${lang}`,
  labels: {
    question: `label question ${lang}`,
    built: `label built ${lang}`,
    protocol: `label protocol ${lang}`,
    live: `label live ${lang}`,
    result: `label result ${lang}`,
    stack: `label stack ${lang}`,
  },
  question: `question ${lang}`,
  built: `built ${lang}`,
  built2: `built2 ${lang}`,
  protocol: `protocol ${lang} \`&{…}\` and \`+{…}\``,
  runCaption: `runCaption ${lang}`,
  live: `\`reticulab serve\` live ${lang}`,
  result: `result ${lang}`,
  stack: 'Python · pytest',
  figure: `figure ${lang}`,
  shotAlt: `shotAlt ${lang}`,
  shotCaption: `shotCaption ${lang}`,
});

const softwareWorkIn = (lang: Language): SoftwareWork => ({
  heading: `work heading ${lang}`,
  rows: [
    {
      id: 'first',
      kicker: `kicker first ${lang}`,
      title: 'First',
      text: `text first ${lang}`,
      stack: 'Python',
      links: [{ label: `paper ${lang}`, href: '/assets/pdfs/paper.pdf' }],
    },
    {
      id: 'second',
      kicker: `kicker second ${lang}`,
      title: `Second ${lang}`,
      text: `text second ${lang}`,
      stack: 'Angular · Java',
      links: [
        { label: 'example.org', href: 'https://example.org' },
        { label: `repo ${lang}`, href: 'https://github.com/example/second' },
      ],
    },
  ],
});

const softwareHowIn = (lang: Language): SoftwareHow => ({
  heading: `how heading ${lang}`,
  steps: [1, 2, 3].map((n) => ({ title: `step ${n} ${lang}`, text: `sentence ${n} ${lang}` })),
  caption: `how caption ${lang}`,
});

const sharedPaperIn = (lang: Language): SharedPaper => ({
  eyebrow: `eyebrow ${lang}`,
  paperTitle: 'Paper Title',
  year: 2026,
  theorem: `theorem ${lang}`,
  definition: `definition ${lang}`,
  lemma: `lemma ${lang}`,
  proposition: `proposition ${lang}`,
  evidence: `evidence ${lang}`,
  read: `read ${lang}`,
  allResearch: `all research ${lang}`,
  more: `more ${lang}`,
  pdfUrl: '/assets/pdfs/paper.pdf',
  // The paper's four kinds, the theorem first (D3); names and texts the same in every language.
  statements: [
    { kind: 'theorem', number: 15, name: 'Name', text: 'For every S, a statement.' },
    { kind: 'definition', number: 6, name: 'Def', text: 'A definition.' },
    { kind: 'lemma', number: 8, name: 'Lem', text: 'A lemma.' },
    { kind: 'proposition', number: 18, name: 'Prop', text: 'A proposition.' },
  ],
});

const inEvery = <T>(make: (lang: Language) => T): Record<Language, T> => ({
  en: make('en'),
  de: make('de'),
  pt: make('pt'),
});

/** A stand-in for the build's snapshot (D25): every text names its field and language. */
export const TEST_CONTENT: ContentSnapshot = {
  home: { hero: inEvery(heroIn) },
  software: {
    head: inEvery(softwareHeadIn),
    lead: inEvery(softwareLeadIn),
    work: inEvery(softwareWorkIn),
    how: inEvery(softwareHowIn),
    proof: inEvery((lang) => ({ kicker: `proof kicker ${lang}` })),
  },
  publications: { head: inEvery(publicationsHeadIn), texts: inEvery(publicationTextsIn) },
  blog: {
    head: inEvery((lang) => ({
      eyebrow: `blog eyebrow ${lang}`,
      heading: `blog heading ${lang}`,
      intro: `blog intro ${lang}`,
    })),
    empty: inEvery((lang) => ({
      heading: `empty heading ${lang}`,
      text: `empty text ${lang}`,
      when: `empty when ${lang}`,
      papers: `empty papers ${lang}`,
      follow: `empty follow ${lang}`,
      newTab: `empty new tab ${lang}`,
      tiles: `empty tiles ${lang}`,
    })),
    // No posts in the default test content, so the empty card's specs hold (BLOG-EMPTY-01 to 03);
    // the list's specs give their own items (blog.spec.ts).
    posts: inEvery((lang) => ({
      topics: { learn: `learn ${lang}`, lab: `lab ${lang}` },
      minutes: `{n} min ${lang}`,
      inEnglish: `in English ${lang}`,
      linkedin: `linkedin ${lang}`,
      newTab: `new tab ${lang}`,
      sample: `sample ${lang}`,
      panelOne: `{n} post ${lang}`,
      panelMany: `{n} posts ${lang}`,
      post: {
        back: `back ${lang}`,
        toc: `toc ${lang}`,
        by: `by ${lang}`,
        discuss: `discuss ${lang}`,
        older: `older ${lang}`,
        newer: `newer ${lang}`,
      },
      items: [],
    })),
  },
  research: {
    head: inEvery(researchHeadIn),
    paper: inEvery((lang) => ({
      kind: `paper kind ${lang}`,
      note: `paper note ${lang}`,
      inEnglish: `in English ${lang}`,
      abstractLabel: `abstract label ${lang}`,
      author: 'Ann Author',
      venue: 'W 2026 · A Workshop',
      abstract: 'We prove a thing.',
    })),
    results: inEvery((lang) => ({ heading: `results heading ${lang}` })),
    checked: inEvery((lang) => ({
      heading: `checked heading ${lang}`,
      figures: ['108', '93', '15', 'Lean 4'].map((value) => ({ value, label: `label ${value} ${lang}` })),
    })),
    tool: inEvery((lang) => ({
      heading: `tool heading ${lang}`,
      kicker: `tool kicker ${lang}`,
      title: 'reticulateP',
      text: `tool text ${lang}`,
      stack: 'Python',
      link: { label: `tool link ${lang}`, href: `/${lang}/software` },
    })),
    more: inEvery((lang) => ({
      heading: `more heading ${lang}`,
      earlier: `earlier ${lang}`,
      newTab: `new tab ${lang}`,
      researchGate: { label: 'Profile', href: 'https://example.org/profile' },
    })),
  },
  about: {
    head: inEvery((lang) => ({
      eyebrow: `about eyebrow ${lang}`,
      heading: `about heading ${lang}`,
      intro: `about intro ${lang}`,
    })),
    route: inEvery((lang) => ({
      label: `route label ${lang}`,
      chapter: `chapter {n} ${lang}`,
      chapterOf: `chapter {n} of {total} ${lang}`,
      movedOn: `moved on ${lang}`,
      newTab: `new tab ${lang}`,
      // Two places stay as they are, two are translated, as in the seed.
      stops: [
        { id: 'piri', place: 'Piri' },
        { id: 'estremoz', place: 'Estremoz' },
        { id: 'lisbon', place: `Lisbon ${lang}` },
        { id: 'berlin', place: `Berlin ${lang}` },
      ],
    })),
  },
  shared: { paper: inEvery(sharedPaperIn) },
};

export const provideTestContent = (): Provider => [
  { provide: ABOUT_CONTENT, useValue: TEST_CONTENT.about },
  { provide: HOME_CONTENT, useValue: TEST_CONTENT.home },
  { provide: SOFTWARE_CONTENT, useValue: TEST_CONTENT.software },
  { provide: PUBLICATIONS_CONTENT, useValue: TEST_CONTENT.publications },
  { provide: BLOG_CONTENT, useValue: TEST_CONTENT.blog },
  { provide: RESEARCH_CONTENT, useValue: TEST_CONTENT.research },
  { provide: SHARED_CONTENT, useValue: TEST_CONTENT.shared },
];
