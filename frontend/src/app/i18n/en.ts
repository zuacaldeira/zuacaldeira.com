import { Translations } from '../models/i18n';

export const en: Translations = {
  nav: {
    home: 'Home',
    // The menu's words, in lower case as the mock-ups write them (D45 in docs/examples/shell.md).
    about: 'about',
    software: 'software',
    research: 'research',
    publications: 'publications',
    blog: 'blog',
    work: 'Work',
    paedagogik: 'Pädagogik',
    running: 'Running',
    contact: 'Contact',
  },
  hero: {
    greeting: "Hi, I'm",
    tagline: 'Researcher. Developer. Educator. Runner.',
    location: 'Piri → Estremoz → Lisbon → Berlin',
    aboutCta: 'About me',
    contactCta: 'Get in touch',
  },
  work: {
    title: 'Work',
    subtitle: 'Software projects — Angular, Spring Boot, and the Casa Azul ecosystem.',
  },
  paedagogik: {
    title: 'Pädagogik',
    subtitle:
      'Erzieher in Ausbildung at Freie Fachschule Berlin — academic work and presentations.',
    intro:
      "I'm currently completing my training as a state-recognized educator (<em>Erzieher</em>) at the <strong>Freie Fachschule für Sozialpädagogik Berlin</strong>. Below you'll find my academic papers and presentations from the program.",
    tabFacharbeiten: 'Facharbeiten',
    tabPraesentationen: 'Präsentationen',
  },
  running: {
    title: 'Running',
    subtitle: "Training and racing through Berlin's seasons.",
    upcomingHeading: 'Upcoming Races',
    completedHeading: 'Completed',
    stravaButton: 'Follow on Strava',
    upcoming: 'Upcoming',
  },
  contact: {
    title: 'Contact',
    subtitle: "Let's connect — reach out through any of these channels.",
  },
  footer: {
    end: 'every protocol ends here',
    heading: 'Let’s talk about your system.',
    availability:
      'Open to software engineering and research roles, and to collaborations on protocols, verification and agent systems.',
    cv: 'CV (PDF)',
    city: 'Berlin',
  },
  common: {
    source: 'Source',
    live: 'Live',
    pdf: 'PDF',
    skipToContent: 'Skip to main content',
    menu: 'Menu',
    closeMenu: 'Close menu',
    openMenu: 'Open menu',
    language: 'Language',
    mainNav: 'Main',
    contactCta: 'write to me',
  },
  notFound: {
    title: 'Page not found',
    text: 'This path ends at the bottom: there is no page here.',
    back: 'Back to the home page',
  },
  paper: {
    eyebrow: 'From the paper',
    kinds: { definition: 'Definition', lemma: 'Lemma', theorem: 'Theorem', proposition: 'Proposition' },
    read: 'Read the paper (PDF)',
  },
  projects: [
    {
      description:
        'Official website for Kita Casa Azul, a bilingual Portuguese-German kindergarten in Berlin. Built with Angular 21, Angular Material, and SSR prerendering.',
    },
    {
      description:
        'Shift-planning application for the Casa Azul kindergarten team. Angular frontend with Spring Boot backend, featuring dark mode and role-based access.',
    },
    {
      description:
        'Web presence for the Embassy of Angola in Berlin. Professional informational site serving the Angolan diaspora community in Germany.',
    },
    {
      description:
        'This personal website — built with Angular 21, Material 3, SSR prerendering, and deployed on GitHub Pages.',
    },
  ],
  facharbeiten: [
    {
      description:
        'Written reflection on professional identity as part of the educator training program.',
    },
    {
      description:
        "SOL paper on Bronfenbrenner's ecological systems theory in the context of diverse living environments.",
    },
    {
      description:
        'Film reflection and summary on anthroposophy in the context of Waldorf pedagogy.',
    },
    {
      description:
        'Revised film reflection and summary on anthroposophy in the context of Waldorf pedagogy.',
    },
  ],
};
