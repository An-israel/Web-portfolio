import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHero } from '@/components/site/PageHero';
import { ResourceGrid } from '@/components/site/ResourceGrid';
import { SectionHead } from '@/components/site/SectionHead';
import { FreeResourceLibrary } from '@/components/site/FreeResourceLibrary';
import { ResourceCards } from '@/components/site/ResourceCards';
import { fetchResources } from '@/lib/data/queries';
import { FREE_RESOURCES } from '@/lib/free-resources';
import { m } from '@/lib/links';
import { JsonLd } from '@/components/site/JsonLd';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Free Resources',
  description: `${FREE_RESOURCES.length} free guides, prompts, templates and checklists from Aniekan Israel — AI, design, video, websites and mindset.`,
  alternates: { canonical: m('/resources') },
};

export default async function ResourcesPage() {
  // Anything added under Admin → Resources (e.g. paid products) shows after the free library.
  const extra = await fetchResources();
  const jsonLd = graph(
    {
      '@type': 'CollectionPage',
      name: `${FREE_RESOURCES.length} free resources by Aniekan Israel`,
      url: absUrl(m('/resources')),
      author: { '@id': PERSON_ID },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: FREE_RESOURCES.length,
        itemListElement: FREE_RESOURCES.map((x, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          url: absUrl(m(`/resources/${x.slug}`)),
          name: x.title,
        })),
      },
    },
    breadcrumbLd([{ name: 'Home', href: m('/') }, { name: 'Free resources', href: m('/resources') }])
  );
  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        eyebrow={`${FREE_RESOURCES.length} FREE RESOURCES`}
        title="Tools to help you"
        accent="start."
        intro="Prompts, guides, templates and checklists for AI, design, video, websites and mindset. Pick one, leave your email, and it downloads straight away."
      />
      <section className="px-4 sm:px-6">
        <div className="mx-auto max-w-[1280px]">
          <Suspense fallback={<ResourceCards items={FREE_RESOURCES} />}>
            <FreeResourceLibrary />
          </Suspense>
        </div>
      </section>
      {extra.length > 0 && (
        <section className="px-4 sm:px-6 pt-32">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="MORE" title="Books, programmes" accent="& more." />
            <ResourceGrid items={extra} />
          </div>
        </section>
      )}
    </>
  );
}
