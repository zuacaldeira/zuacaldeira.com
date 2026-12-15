import { PortfolioProject } from '../models/models';

// SHELL-18: this page's data lives beside its page, out of the shell's first load.
export const PROJECTS: readonly PortfolioProject[] = [
  {
    title: 'Casa Azul Website',
    description:
      'Official website for Kita Casa Azul, a bilingual Portuguese-German kindergarten in Berlin. Built with Angular 21, Angular Material, and SSR prerendering.',
    tags: ['Angular', 'Material', 'SSR', 'TypeScript'],
    repoUrl: 'https://github.com/zuacaldeira/ca-website',
    liveUrl: 'https://casa-azul-berlin.de',
  },
  {
    title: 'Kita Dienstplan',
    description:
      'Shift-planning application for the Casa Azul kindergarten team. Angular frontend with Spring Boot backend, featuring dark mode and role-based access.',
    tags: ['Angular', 'Spring Boot', 'Java', 'PostgreSQL'],
    repoUrl: 'https://github.com/zuacaldeira/kita-dienstplan',
  },
  {
    title: 'Embassy of Angola Berlin',
    description:
      'Web presence for the Embassy of Angola in Berlin. Professional informational site serving the Angolan diaspora community in Germany.',
    tags: ['Web Development', 'Angular', 'i18n'],
  },
  {
    title: 'zuacaldeira.com',
    description:
      'This personal website — built with Angular 21, Material 3, SSR prerendering, and deployed on GitHub Pages.',
    tags: ['Angular', 'Material 3', 'SSR', 'GitHub Pages'],
    repoUrl: 'https://github.com/zuacaldeira/zuacaldeira.com',
    liveUrl: 'https://zuacaldeira.com',
  },
];
