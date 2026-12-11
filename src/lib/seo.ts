// ------------------------------------------------------------
// Structured data (schema.org JSON-LD) shared by every page.
// Search engines and AI answer engines read this to understand who
// Aniekan Israel is, and which pages are courses, events, resources,
// articles… Every page points to the same Person (@id) so they add up.
// ------------------------------------------------------------
import { SITE_URL } from '@/lib/site-config';
import { m } from '@/lib/links';
import type { SiteSettings } from '@/types';

/** Absolute URL for any internal link (works with or without the custom domains). */
export const absUrl = (href: string) => (/^https?:\/\//.test(href) ? href : `${SITE_URL}${href.startsWith('/') ? '' : '/'}${href}`);

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export const PERSON_DESCRIPTION =
  'Aniekan Israel is a Nigerian designer, mindset coach and speaker who helps ambitious young people transform their mindset, build profitable skills and create lives of purpose and impact. He also designs brands and builds websites and web apps for businesses.';

export function socialProfiles(s: SiteSettings): string[] {
  return [s.instagram_url, s.tiktok_url, s.x_url, s.youtube_url, s.linkedin_url, s.facebook_url, s.github_url].filter(
    (x): x is string => Boolean(x)
  );
}

export function personLd(s: SiteSettings) {
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: 'Aniekan Israel',
    alternateName: ['an_yisrael', 'Any Israel'],
    url: absUrl(m('/')),
    image: absUrl(s.me_hero_photo || '/photos/aniekan-red-shirt.webp'),
    description: PERSON_DESCRIPTION,
    jobTitle: ['Designer', 'Mindset Coach', 'Speaker', 'Web Developer'],
    nationality: { '@type': 'Country', name: 'Nigeria' },
    address: { '@type': 'PostalAddress', addressCountry: 'NG' },
    email: `mailto:${s.email}`,
    knowsAbout: [
      'Mindset coaching',
      'Personal development',
      'Public speaking',
      'Brand identity design',
      'Graphic design',
      'Web design',
      'Web development',
      'Next.js',
      'AI tools for creators',
      'Content creation',
      'Video editing',
      'Personal branding',
    ],
    sameAs: socialProfiles(s),
  };
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    name: 'Aniekan Israel',
    alternateName: 'anyisrael.com',
    url: absUrl(m('/')),
    inLanguage: 'en',
    publisher: { '@id': PERSON_ID },
  };
}

export function breadcrumbLd(items: { name: string; href: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: absUrl(it.href) })),
  };
}

/** Wrap one or more nodes as a JSON-LD @graph. */
export const graph = (...nodes: object[]) => ({ '@context': 'https://schema.org', '@graph': nodes });

/**
 * A search-result description (≤ max chars) built from whole sentences, so Google
 * never shows a sentence cut off mid-way. Sentences are added while they fit; only
 * if the very first one is too long is it trimmed at a word boundary.
 */
export function metaDescription(text: string, max = 158): string {
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!?]+[.!?]+["”’)]*|[^.!?]+$/g) ?? [];
  let out = '';
  for (const raw of sentences) {
    const s = raw.trim();
    const next = out ? `${out} ${s}` : s;
    if (next.length > max) break;
    out = next;
  }
  if (out) return out;
  const t = text.trim();
  return t.length <= max ? t : `${t.slice(0, max - 1).replace(/[\s,;:—–-]+\S*$/, '')}…`;
}
