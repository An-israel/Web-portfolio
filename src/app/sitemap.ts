import type { MetadataRoute } from 'next';
import { fetchAllProjects, fetchDesigns } from '@/lib/data/queries';
import { SITE_URL } from '@/lib/site-config';
import { p } from '@/lib/links';

export const revalidate = 3600;

const abs = (href: string) => (/^https?:\/\//.test(href) ? href : `${SITE_URL}${href}`);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, designs] = await Promise.all([fetchAllProjects(), fetchDesigns()]);
  const now = new Date();
  const page = (href: string, priority: number, changeFrequency: 'weekly' | 'monthly' = 'monthly') => ({
    url: abs(href),
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    page(p('/'), 1, 'weekly'),
    page(p('/services'), 0.9),
    page(p('/hire'), 0.9),
    page(p('/work'), 0.8, 'weekly'),
    page(p('/designs'), 0.8, 'weekly'),
    page(p('/courses'), 0.8),
    page(p('/about'), 0.7),
    ...projects.map((x) => ({
      ...page(p(`/work/${x.slug}`), 0.6),
      lastModified: x.updated_at ? new Date(x.updated_at) : now,
    })),
    ...designs.map((d) => ({
      ...page(p(`/designs/${d.slug}`), 0.6),
      lastModified: d.updated_at ? new Date(d.updated_at) : now,
    })),
  ];
}
