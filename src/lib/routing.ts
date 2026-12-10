import { p } from '@/lib/links';

// ------------------------------------------------------------
// Host-based routing for the two sites in one app:
//   anyisrael.com            → personal site (+ /admin)
//   portfolio.anyisrael.com  → app/portfolio/* at clean paths
// Pure function so it can be unit-tested; src/proxy.ts applies it.
// ------------------------------------------------------------

export type RouteDecision =
  | { kind: 'next' }
  | { kind: 'rewrite'; path: string }
  | { kind: 'redirect'; to: string; status: 307 | 308 };

export const isPortfolioHost = (host: string) => /^portfolio\./i.test(host);

// Old addresses (before the split) that now live on the portfolio.
const LEGACY = /^\/(work|designs|services|hire|brief)(\/|$)/;
// Pages that belong to the personal site (anyisrael.com).
const PERSONAL = /^\/(about|coaching|speaking|resources|contact|links|go)(\/|$)/;

export function decideRoute(host: string, pathname: string): RouteDecision {
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || /\.[a-z0-9]+$/i.test(pathname)) {
    return { kind: 'next' };
  }

  if (isPortfolioHost(host)) {
    if (pathname.startsWith('/admin')) return { kind: 'next' };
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
