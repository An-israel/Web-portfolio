import type { Metadata } from 'next';
import { fetchLinkItems, fetchSiteSettings } from '@/lib/data/queries';
import { m } from '@/lib/links';
import { PageViewLogger } from '@/components/site/PageViewLogger';
import { LinksView } from '@/components/links/LinksView';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const s = await fetchSiteSettings();
  return {
    title: 'Links',
    description: s.links_bio,
    alternates: { canonical: m('/links') || '/links' },
    openGraph: { title: 'Aniekan Israel — Links', description: s.links_bio },
  };
}

export default async function LinksPage() {
  const [s, items] = await Promise.all([fetchSiteSettings(), fetchLinkItems()]);
  return (
    <>
      <LinksView s={s} items={items} />
      <PageViewLogger />
    </>
  );
}
