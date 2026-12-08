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

export function decideRoute(host: string, pathname: string): RouteDecision {
  if (pathname.startsWith('/_next') || pathname.startsWith('/api') || /\.[a-z0-9]+$/i.test(pathname)) {
    return { kind: 'next' };
  }

  if (isPortfolioHost(host)) {
    if (pathname.startsWith('/admin')) return { kind: 'next' };
    if (pathname === '/portfolio' || pathname.startsWith('/portfolio/')) {
      return { kind: 'redirect', to: pathname.slice('/portfolio'.length) || '/', status: 308 };
    }
    return { kind: 'rewrite', path: pathname === '/' ? '/portfolio' : `/portfolio${pathname}` };
  }

  // Main host.
  if (LEGACY.test(pathname)) return { kind: 'redirect', to: p(pathname), status: 308 };
  if (pathname === '/coaching') return { kind: 'redirect', to: p('/courses'), status: 307 };
  // Until the personal pages ship (phase 2), the home page and About open the portfolio.
  if (pathname === '/') return { kind: 'redirect', to: p('/'), status: 307 };
  if (pathname === '/about') return { kind: 'redirect', to: p('/about'), status: 307 };
  return { kind: 'next' };
}
