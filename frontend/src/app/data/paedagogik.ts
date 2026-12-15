import { Facharbeit, Praesentation } from '../models/models';

// SHELL-18: this page's data lives beside its page, out of the shell's first load.
export const FACHARBEITEN: readonly Facharbeit[] = [
  {
    title: 'Schriftliche Reflexion — Berufliche Identität',
    subject: 'LF1 — Berufliche Identität',
    year: 2025,
    description:
      'Written reflection on professional identity as part of the educator training program.',
    pdfUrl: '/assets/pdfs/reflexion-berufliche-identitaet.pdf',
  },
  {
    title: 'Bronfenbrenner — Lebenswelten und Diversität',
    subject: 'LF3 — Lebenswelten und Diversität',
    year: 2024,
    description:
      "SOL paper on Bronfenbrenner's ecological systems theory in the context of diverse living environments.",
    pdfUrl: '/assets/pdfs/bronfenbrenner-lebenswelten.pdf',
  },
  {
    title: 'Filmzusammenfassung — Anthroposophie (V1)',
    subject: 'LF Waldorf — Anthroposophie',
    year: 2025,
    description:
      'Film reflection and summary on anthroposophy in the context of Waldorf pedagogy.',
    pdfUrl: '/assets/pdfs/filmzusammenfassung-anthroposophie-v1.pdf',
  },
  {
    title: 'Filmzusammenfassung — Anthroposophie (V2)',
    subject: 'LF Waldorf — Anthroposophie',
    year: 2025,
    description:
      'Revised film reflection and summary on anthroposophy in the context of Waldorf pedagogy.',
    pdfUrl: '/assets/pdfs/filmzusammenfassung-anthroposophie-v2.pdf',
  },
];

export const PRAESENTATIONEN: readonly Praesentation[] = [];
