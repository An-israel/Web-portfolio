import { m, p } from '@/lib/links';

// Navigation for each site (plain module: usable from server and client components).

export interface NavLink {
  href: string;
  label: string;
}

/** Portfolio (portfolio.anyisrael.com) navigation. */
export const PORTFOLIO_NAV: NavLink[] = [
  { href: p('/work'), label: 'Work' },
  { href: p('/designs'), label: 'Designs' },
  { href: p('/services'), label: 'Services' },
  { href: p('/courses'), label: 'Courses' },
  { href: `${p('/')}#founder`, label: 'About' },
];

/** Personal site (anyisrael.com) navigation. */
export const SITE_NAV: NavLink[] = [
  { href: m('/about'), label: 'About' },
  { href: m('/coaching'), label: 'Coaching' },
  { href: m('/speaking'), label: 'Speaking' },
  { href: m('/resources'), label: 'Resources' },
  { href: m('/blog'), label: 'Blog' },
  { href: m('/books'), label: 'Books' },
  { href: p('/'), label: 'SwiftCreator' },
];
