import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHero } from '@/components/site/PageHero';
import { PostCard } from '@/components/site/PostCard';
import { JsonLd } from '@/components/site/JsonLd';
import { fetchPosts } from '@/lib/data/queries';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';
import { m } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Blog',
  description:
    'Articles by Aniekan Israel on mindset, personal branding, design, websites, AI and building a life of purpose — written here and published around the web.',
  alternates: {
    canonical: m('/blog'),
    types: { 'application/rss+xml': [{ url: '/blog/rss.xml', title: 'Aniekan Israel — Blog' }] },
  },
};

export default async function BlogPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const { topic } = await searchParams;
  const all = await fetchPosts();
  const topics = Array.from(new Set(all.map((p) => p.topic)));
  const posts = topic ? all.filter((p) => p.topic === topic) : all;
  const [first, ...rest] = posts;

  const jsonLd = graph(
    {
      '@type': 'Blog',
      '@id': `${absUrl(m('/blog'))}#blog`,
      name: 'Aniekan Israel — Blog',
      url: absUrl(m('/blog')),
      author: { '@id': PERSON_ID },
      publisher: { '@id': PERSON_ID },
      blogPost: all
        .filter((p) => p.mode !== 'linkout')
        .slice(0, 20)
        .map((p) => ({ '@type': 'BlogPosting', headline: p.title, url: absUrl(m(`/blog/${p.slug}`)), datePublished: p.published_at })),
    },
    breadcrumbLd([{ name: 'Home', href: m('/') }, { name: 'Blog', href: m('/blog') }])
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        eyebrow="BLOG"
        title="Thoughts worth"
        accent="acting on."
        intro="Mindset, personal brand, design, websites and AI — what I’m learning while building. Some written here, some published around the web."
      />
      <section className="px-4 sm:px-6">
        <div className="mx-auto max-w-[1180px]">
          {topics.length > 1 && (
            <nav aria-label="Topics" className="-mx-4 mb-12 overflow-x-auto px-4 sm:mx-0 sm:px-0">
              <ul className="flex w-max gap-2">
                {[undefined, ...topics].map((t) => {
                  const on = t === topic;
                  return (
                    <li key={t ?? 'all'}>
                      <Link
                        href={t ? `${m('/blog')}?topic=${encodeURIComponent(t)}` : m('/blog')}
                        className={
                          on
                            ? 'block whitespace-nowrap rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-black'
                            : 'glass block whitespace-nowrap rounded-full px-5 py-2.5 text-sm text-white/75 hover:text-white'
                        }
                      >
                        {t ?? 'All'}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}

          {!first ? (
            <div className="glass rounded-[32px] p-10 text-center sm:p-16">
              <p className="font-display text-3xl font-bold text-white">The first article is on its way.</p>
              <p className="mt-3 text-white/60">
                Meanwhile, grab one of the{' '}
                <Link href={m('/resources')} className="text-white underline underline-offset-4">
                  100 free resources
                </Link>
                .
              </p>
            </div>
          ) : (
            <>
              <PostCard post={first} large />
              {rest.length > 0 && (
                <ul className="mt-20 grid grid-cols-1 gap-x-8 gap-y-16 md:grid-cols-2 lg:grid-cols-3">
                  {rest.map((p) => (
                    <li key={p.id}>
                      <PostCard post={p} />
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>
      </section>
    </>
  );
}
