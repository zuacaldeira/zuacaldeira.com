import { Race } from '../models/models';

// SHELL-18: this page's data lives beside its page, out of the shell's first load.
export const RACES: readonly Race[] = [
  {
    name: 'Berlin Half Marathon',
    date: '2026-04-05',
    distance: '21.1 km',
    location: 'Berlin',
    upcoming: true,
  },
  {
    name: 'Berliner Firmenlauf',
    date: '2026-05-28',
    distance: '5.5 km',
    location: 'Berlin, Tiergarten',
    upcoming: true,
  },
  {
    name: 'Berlin Marathon',
    date: '2026-09-27',
    distance: '42.195 km',
    location: 'Berlin',
    upcoming: true,
  },
  {
    name: 'Silvesterlauf Berlin',
    date: '2025-12-31',
    distance: '10 km',
    location: 'Berlin',
    result: '48:32',
    upcoming: false,
  },
  {
    name: 'Berliner Halbmarathon',
    date: '2025-04-06',
    distance: '21.1 km',
    location: 'Berlin',
    result: '1:52:15',
    upcoming: false,
  },
];
