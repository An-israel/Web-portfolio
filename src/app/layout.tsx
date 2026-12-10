import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/next';
import { SITE_URL } from '@/lib/site-config';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: 'Aniekan Israel — Websites, Brands & Web Apps',
    template: '%s — Aniekan Israel',
  },
  description:
    'Designer and full-stack engineer in Lagos, working globally. I design brands and build fast, modern websites, online stores and web apps for businesses — end to end.',
  metadataBase: new URL(SITE_URL),
  applicationName: 'Aniekan Israel',
  authors: [{ name: 'Aniekan Israel' }],
  creator: 'Aniekan Israel',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: SITE_URL,
    siteName: 'Aniekan Israel',
    title: 'Aniekan Israel — Websites, Brands & Web Apps',
    description:
      'Brand design, websites, online stores and web apps — designed and built end to end by Aniekan Israel.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Aniekan Israel — Websites, Brands & Web Apps',
    description: 'Brand design, websites and web apps — designed and built end to end. Lagos / remote.',
  },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <head>
        {/* The Latin files cover almost every page — fetch them straight away. */}
        {['inter', 'inter-tight', 'jetbrains-mono'].map((f) => (
          <link key={f} rel="preload" href={`/fonts/${f}-latin-wght-normal.woff2`} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
      </head>
      <body className="min-h-full flex flex-col bg-[var(--obsidian)] text-[var(--mist)]">
        {children}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
