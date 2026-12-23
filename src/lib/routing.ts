import { ADMIN_URL, p } from '@/lib/links';

// ------------------------------------------------------------
// Host-based routing for the two sites in one app:
//   anyisrael.com            → personal site (+ /admin)
//   portfolio.anyisrael.com  → app/portfolio/* at clean paths
//   admin.anyisrael.com      → app/admin/* at clean paths
// Pure function so it can be unit-tested; src/proxy.ts applies it.
// ------------------------------------------------------------

export type RouteDecision =
  | { kind: 'next' }
  | { kind: 'rewrite'; path: string }
  | { kind: 'redirect'; to: string; status: 307 | 308 };

export const isPortfolioHost = (host: string) => /^portfolio\./i.test(host);
export const isAdminHost = (host: string) => /^admin\./i.test(host);

const ADMIN_PATH = /^\/admin(\/|$)/;
const stripAdmin = (pathname: string) => pathname.slice('/admin'.length) || '/';

// Old addresses (before the split) that now live on the portfolio.
const LEGACY = /^\/(work|designs|services|hire|brief)(\/|$)/;
// Pages that belong to the personal site (anyisrael.com).
const PERSONAL = /^\/(about|coaching|speaking|resources|contact|links|go|out|blog|books|prompter)(\/|$)/;

/**
 * @param adminUrl  NEXT_PUBLIC_ADMIN_URL (e.g. https://admin.anyisrael.com). When set,
 *                  /admin/* on the other hosts forwards there. Passed in for tests.
 */
export function decideRoute(host: string, pathname: string, adminUrl: string = ADMIN_URL): RouteDecision {
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || /\.[a-z0-9]+$/i.test(pathname)) {
    return { kind: 'next' };
  }

  if (isAdminHost(host)) {
    // Old-style /admin/... links: tidy them up once admin links are clean (env set),
    // otherwise serve them as they are so nothing breaks before the switch.
    if (ADMIN_PATH.test(pathname)) {
      return adminUrl ? { kind: 'redirect', to: stripAdmin(pathname), status: 308 } : { kind: 'next' };
    }
    return { kind: 'rewrite', path: pathname === '/' ? '/admin' : `/admin${pathname}` };
  }

  // The admin has its own address — send /admin/... there from the public sites.
  if (adminUrl && ADMIN_PATH.test(pathname)) {
    return { kind: 'redirect', to: `${adminUrl}${stripAdmin(pathname) === '/' ? '' : stripAdmin(pathname)}`, status: 308 };
  }

  if (isPortfolioHost(host)) {
    if (ADMIN_PATH.test(pathname)) return { kind: 'next' };
    if (PERSONAL.test(pathname)) {
      return { kind: 'redirect', to: `https://${host.replace(/^portfolio\./i, '').replace(/:\d+$/, '')}${pathname}`, status: 308 };
    }
    if (pathname === '/portfolio' || pathname.startsWith('/portfolio/')) {
      return { kind: 'redirect', to: pathname.slice('/portfolio'.length) || '/', status: 308 };
    }
    return { kind: 'rewrite', path: pathname === '/' ? '/portfolio' : `/portfolio${pathname}` };
  }

  // Main host.
  if (LEGACY.test(pathname)) return { kind: 'redirect', to: p(pathname), status: 308 };
  // The portfolio's About page merged into the personal About.
  if (pathname === '/portfolio/about') return { kind: 'redirect', to: '/about', status: 308 };
  return { kind: 'next' };
}
