import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { SITE_URL } from '@/lib/site-config';
import { fetchSiteSettings } from '@/lib/data/queries';
import { JsonLd } from '@/components/site/JsonLd';
import { graph, personLd, websiteLd } from '@/lib/seo';
import './globals.css';

const DEFAULT_TITLE = 'Aniekan Israel — Designer, Mindset Coach & Speaker';
const DEFAULT_DESCRIPTION =
  'Aniekan Israel helps ambitious young people transform their mindset, build profitable skills and create lives of purpose — coaching, speaking and free resources.';

export async function generateMetadata(): Promise<Metadata> {
  const s = await fetchSiteSettings();
  return {
    title: { default: DEFAULT_TITLE, template: '%s — Aniekan Israel' },
    description: DEFAULT_DESCRIPTION,
    metadataBase: new URL(SITE_URL),
    applicationName: 'Aniekan Israel',
    authors: [{ name: 'Aniekan Israel', url: SITE_URL }],
    creator: 'Aniekan Israel',
    publisher: 'Aniekan Israel',
    keywords: [
      'Aniekan Israel',
      'an_yisrael',
      'mindset coach Nigeria',
      'motivational speaker Nigeria',
      'brand designer Nigeria',
      'web designer Lagos',
      'free resources for creators',
      'AI prompts for creators',
    ],
    openGraph: {
      type: 'website',
      locale: 'en_US',
      url: SITE_URL,
      siteName: 'Aniekan Israel',
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
    },
    twitter: {
      card: 'summary_large_image',
      title: DEFAULT_TITLE,
      description: DEFAULT_DESCRIPTION,
      creator: '@an_yisrael',
      site: '@an_yisrael',
    },
    robots: { index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1 },
    alternates: {
      types: { 'application/rss+xml': [{ url: '/blog/rss.xml', title: 'Aniekan Israel — Blog' }] },
    },
    verification: {
      ...(s.google_site_verification ? { google: s.google_site_verification } : {}),
      ...(s.bing_site_verification ? { other: { 'msvalidate.01': s.bing_site_verification } } : {}),
    },
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const settings = await fetchSiteSettings();
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* The Latin files cover almost every page — fetch them straight away. */}
        {['inter', 'inter-tight', 'jetbrains-mono'].map((f) => (
          <link key={f} rel="preload" href={`/fonts/${f}-latin-wght-normal.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
      </head>
      <body className="min-h-full flex flex-col bg-[var(--obsidian)] text-[var(--mist)]">
        {/* Who this site is about — every page's structured data points to this Person. */}
        <JsonLd data={graph(personLd(settings), websiteLd())} />
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
