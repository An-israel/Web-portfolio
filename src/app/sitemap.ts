import type { MetadataRoute } from 'next';
import { fetchAllProjects, fetchBooks, fetchDesigns, fetchPosts } from '@/lib/data/queries';
import { SITE_URL } from '@/lib/site-config';
import { m, p } from '@/lib/links';
import { FREE_RESOURCES } from '@/lib/free-resources';

export const revalidate = 3600;

const abs = (href: string) => (/^https?:\/\//.test(href) ? href : `${SITE_URL}${href}`);

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [projects, designs, posts, books] = await Promise.all([fetchAllProjects(), fetchDesigns(), fetchPosts(), fetchBooks()]);
  const now = new Date();
  const page = (href: string, priority: number, changeFrequency: 'weekly' | 'monthly' = 'monthly') => ({
    url: abs(href),
    lastModified: now,
    changeFrequency,
    priority,
  });

  return [
    // anyisrael.com
    page(m('/'), 1, 'weekly'),
    page(m('/about'), 0.8),
    page(m('/coaching'), 0.8),
    page(m('/speaking'), 0.7),
    page(m('/resources'), 0.7, 'weekly'),
    page(m('/contact'), 0.7),
    page(m('/links'), 0.6, 'weekly'),
    page(m('/blog'), 0.8, 'weekly'),
    page(m('/books'), 0.8),
    ...books.map((b) => page(m(`/books/${b.slug}`), 0.9)),
    // Only articles whose home is this site (republished pieces point to their original).
    ...posts
      .filter((x) => x.mode === 'original')
      .map((x) => ({ ...page(m(`/blog/${x.slug}`), 0.7), lastModified: new Date(x.updated_at) })),
    ...FREE_RESOURCES.map((x) => page(m(`/resources/${x.slug}`), 0.6)),
    // portfolio
    page(p('/'), 1, 'weekly'),
    page(p('/services'), 0.9),
    page(p('/hire'), 0.9),
    page(p('/work'), 0.8, 'weekly'),
    page(p('/designs'), 0.8, 'weekly'),
    page(p('/courses'), 0.8),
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
