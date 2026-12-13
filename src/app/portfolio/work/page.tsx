import type { Metadata } from 'next';
import { PageHero } from '@/components/site/PageHero';
import { FilteredShowcase } from '@/components/site/FilteredShowcase';
import { fetchAllProjects } from '@/lib/data/queries';
import { showcaseImages } from '@/lib/showcase';
import { p } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Work',
  description: 'Websites, online stores and web apps — designed and built end to end by SwiftCreator.',
  alternates: { canonical: p('/work') },
};

export default async function WorkIndexPage() {
  const projects = await fetchAllProjects();
  const items = projects.map((x) => ({
    key: x.id,
    href: p(`/work/${x.slug}`),
    title: x.title,
    eyebrow: `${x.category}${x.year ? ` · ${x.year}` : ''}`,
    summary: x.one_liner,
    images: showcaseImages(x.cover_image_url, x.gallery_urls),
    tags: x.stack,
    category: x.category,
  }));

  return (
    <>
      <PageHero
        eyebrow="SELECTED WORK"
        title="Products, not"
        accent="promises."
        intro="Client websites, online stores and products we’ve designed and built end to end. Every one of them is live."
      />
      <FilteredShowcase
        items={items}
        labels={{ 'Client Website': 'Client websites', 'AI Product': 'AI products', Platform: 'Platforms' }}
      />
    </>
  );
}
