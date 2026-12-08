// ------------------------------------------------------------
// Where each site lives. Until the domain is connected, the
// portfolio is served at /portfolio on the same host. Once
// portfolio.anyisrael.com is live, set NEXT_PUBLIC_PORTFOLIO_URL
// (and NEXT_PUBLIC_MAIN_URL) and every link follows.
// ------------------------------------------------------------

const trim = (s: string) => s.replace(/\/+$/, '');

export const PORTFOLIO_BASE = trim(process.env.NEXT_PUBLIC_PORTFOLIO_URL || '/portfolio');
export const MAIN_BASE = trim(process.env.NEXT_PUBLIC_MAIN_URL || '');

/** A link to a portfolio page, e.g. p('/work') → /portfolio/work or https://portfolio.anyisrael.com/work. */
export function p(path = '/'): string {
  if (path === '/' || path === '') return PORTFOLIO_BASE || '/';
  return `${PORTFOLIO_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}

/** A link to a page on the main (personal) site. */
export function m(path = '/'): string {
  return `${MAIN_BASE}${path.startsWith('/') ? path : `/${path}`}` || '/';
}

/** Absolute URL for a portfolio path — for links that leave the site (WhatsApp, emails). */
export function absolutePortfolioUrl(path: string, origin: string): string {
  const href = p(path);
  return /^https?:\/\//.test(href) ? href : `${origin}${href}`;
}
