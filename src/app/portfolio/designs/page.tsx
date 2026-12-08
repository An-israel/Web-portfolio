import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { FilteredShowcase } from '@/components/site/FilteredShowcase';
import { fetchDesigns } from '@/lib/data/queries';
import { showcaseImages } from '@/lib/showcase';
import { p } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Designs',
  description: 'Brand identities, posters, social campaigns and interfaces designed by Aniekan Israel.',
  alternates: { canonical: p('/designs') },
};

export default async function DesignsPage() {
  const designs = await fetchDesigns();
  const items = designs.map((d) => ({
    key: d.id,
    href: p(`/designs/${d.slug}`),
    title: d.title,
    eyebrow: [d.category, d.client, d.year].filter(Boolean).join(' · '),
    summary: d.summary,
    images: showcaseImages(d.cover_image_url, d.gallery_urls),
    tags: d.tools,
    category: d.category,
  }));

  return (
    <>
      <PageHero
        eyebrow="DESIGN WORK"
        title="The craft, up"
        accent="close."
        intro="Brand systems, posters, social campaigns and interfaces — with the story and the specs behind each piece."
      />
      <FilteredShowcase items={items} />
    </>
  );
}
