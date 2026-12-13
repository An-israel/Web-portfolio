import type { Metadata } from 'next';
import { Suspense } from 'react';
import { HireForm } from '@/components/site/HireForm';
import { fetchSiteSettings } from '@/lib/data/queries';
import { p } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Start a Project',
  description:
    'Tell SwiftCreator what you need: a website live in 24 hours, a brand identity, ads, an online store or a web app. Fast replies.',
  alternates: { canonical: p('/hire') },
};

export default async function HirePage() {
  const settings = await fetchSiteSettings();
  return (
    <Suspense fallback={<div className="min-h-screen" />}>
      <HireForm settings={settings} />
    </Suspense>
  );
}
