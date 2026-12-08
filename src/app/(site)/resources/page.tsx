import type { Metadata } from 'next';
import { Reveal } from '@/components/site/Reveal';
import { PageHero } from '@/components/site/PageHero';
import { ResourceGrid } from '@/components/site/ResourceGrid';
import { fetchResources } from '@/lib/data/queries';
import { m } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Resources',
  description: 'Free and premium resources from Aniekan Israel to help you master mindset, skills and strategy.',
  alternates: { canonical: m('/resources') },
};

export default async function ResourcesPage() {
  const resources = await fetchResources();
  return (
    <>
      <PageHero
        eyebrow="RESOURCES"
        title="Tools to help you"
        accent="start."
        intro="Guides, templates and programmes to help you master your mindset, build profitable skills and grow your brand — many of them free."
      />
      <section className="px-4 sm:px-6">
        <div className="mx-auto max-w-[1280px]">
          {resources.length === 0 ? (
            <Reveal className="glass rounded-[32px] p-10 sm:p-16 text-center">
              <p className="font-display text-3xl font-bold text-white">New resources are on the way.</p>
            </Reveal>
          ) : (
            <ResourceGrid items={resources} />
          )}
        </div>
      </section>
    </>
  );
}
