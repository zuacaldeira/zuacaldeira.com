import { Injectable } from '@angular/core';
import { NavItem, SocialLink } from '../models/models';

@Injectable({
  providedIn: 'root',
})
export class ContentService {
  readonly navItems: readonly NavItem[] = [
    // SHELL-11: Software, Research, Publications, Blog, About; Home and Running are not in the menu (D13 in
    // software.md). Contact is the desktop bar's button and the phone menu's last link (D16 in publications.md).
    { label: 'Software', page: 'software', icon: 'code' },
    { label: 'Research', page: 'research', icon: 'science' },
    { label: 'Publications', page: 'publications', icon: 'library_books' },
    // BLOG-PAGE-03: the fifth page, between Publications and About (docs/examples/blog.md).
    { label: 'Blog', page: 'blog', icon: 'edit_note' },
    { label: 'About', page: 'about', icon: 'person' },
    // Work and Pädagogik are hidden until their content is fine-tuned; see app.routes.ts.
    { label: 'Contact', page: 'contact', icon: 'mail' },
  ];

  readonly email = 'hello@zuacaldeira.com';

  readonly socialLinks: readonly SocialLink[] = [
    {
      platform: 'GitHub',
      url: 'https://github.com/zuacaldeira',
      icon: 'code',
      label: 'GitHub Profile',
    },
    {
      platform: 'LinkedIn',
      url: 'https://linkedin.com/in/zuacaldeira',
      icon: 'work',
      label: 'LinkedIn Profile',
    },
    {
      platform: 'Strava',
      url: 'https://www.strava.com/athletes/zuacaldeira',
      icon: 'directions_run',
      label: 'Strava Profile',
    },
    {
      platform: 'Email',
      url: `mailto:${this.email}`,
      icon: 'mail',
      label: 'Send Email',
    },
  ];
}
