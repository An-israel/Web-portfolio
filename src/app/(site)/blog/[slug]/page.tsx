import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { JsonLd } from '@/components/site/JsonLd';
import { PostCard } from '@/components/site/PostCard';
import { PostEngagement } from '@/components/site/PostEngagement';
import { fetchPostBySlug, fetchPosts, fetchSiteSettings } from '@/lib/data/queries';
import { formatPostDate, outletOf, readingMinutes, summaryOf, stripHtml } from '@/lib/blog';
import { cleanPostHtml } from '@/lib/server/sanitize';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';
import { m } from '@/lib/links';

export const revalidate = 60;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const post = await fetchPostBySlug(slug);
  if (!post || post.mode === 'linkout') return {};
  const description = summaryOf(post);
  // Republished pieces point search engines at the original, so neither copy is penalised.
  const canonical = post.mode === 'republish' && post.original_url ? post.original_url : m(`/blog/${post.slug}`);
  return {
    title: post.seo_title || post.title,
    description,
    alternates: { canonical },
    authors: [{ name: 'Aniekan Israel', url: absUrl(m('/about')) }],
    openGraph: {
      type: 'article',
      title: post.seo_title || post.title,
      description,
      url: m(`/blog/${post.slug}`),
      publishedTime: post.published_at,
      modifiedTime: post.updated_at,
      authors: ['Aniekan Israel'],
      section: post.topic,
      ...(post.cover_url ? { images: [{ url: post.cover_url, alt: post.title }] } : {}),
    },
    twitter: {
      card: 'summary_large_image',
      title: post.seo_title || post.title,
      description,
      creator: '@an_yisrael',
      ...(post.cover_url ? { images: [post.cover_url] } : {}),
    },
  };
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params;
  const [post, all, settings] = await Promise.all([fetchPostBySlug(slug), fetchPosts(), fetchSiteSettings()]);
  if (!post) notFound();
  // "Link to another site" posts have no page here — send visitors to the original.
  if (post.mode === 'linkout' && post.original_url) redirect(post.original_url);

  const html = cleanPostHtml(post.body_html);
  const url = absUrl(m(`/blog/${post.slug}`));
  const related = all.filter((p) => p.id !== post.id).sort((a, b) => Number(b.topic === post.topic) - Number(a.topic === post.topic)).slice(0, 3);
  const shareText = encodeURIComponent(`${post.title} — by @an_yisrael`);

  const jsonLd = graph(
    {
      '@type': 'BlogPosting',
      '@id': `${url}#article`,
      headline: post.title,
      description: summaryOf(post),
      url,
      mainEntityOfPage: url,
      datePublished: post.published_at,
      dateModified: post.updated_at,
      inLanguage: 'en',
      articleSection: post.topic,
      wordCount: stripHtml(post.body_html).split(' ').length,
      image: post.cover_url ? absUrl(post.cover_url) : absUrl(settings.me_hero_photo || '/photos/aniekan-red-shirt.webp'),
      author: { '@id': PERSON_ID },
      publisher: { '@id': PERSON_ID },
      ...(post.mode === 'republish' && post.original_url
        ? { isBasedOn: post.original_url, sameAs: post.original_url }
        : {}),
    },
    breadcrumbLd([
      { name: 'Home', href: m('/') },
      { name: 'Blog', href: m('/blog') },
      { name: post.title, href: m(`/blog/${post.slug}`) },
    ])
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="px-4 sm:px-6 pt-32 sm:pt-40">
        <header className="mx-auto max-w-[760px]">
          <Link href={m('/blog')} className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/55 hover:text-white">
            <ArrowLeft className="h-3.5 w-3.5" /> Blog
          </Link>
          <p className="mt-8 font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--red)]">
            {post.topic} · <time dateTime={post.published_at}>{formatPostDate(post.published_at)}</time> · {readingMinutes(post.body_html)} min read
          </p>
          <h1 className="mt-4 font-display text-[clamp(2.4rem,6vw,4.5rem)] font-bold leading-[1.02] tracking-[-0.035em] text-white">{post.title}</h1>
          {post.excerpt && <p className="mt-6 text-xl leading-relaxed text-white/70">{post.excerpt}</p>}
          <div className="mt-8 flex items-center gap-3">
            <div className="relative h-11 w-11 overflow-hidden rounded-full border border-white/15">
              <Image src={settings.profile_image_url || '/photos/aniekan-red-shirt.webp'} alt="" fill sizes="44px" className="object-cover" />
            </div>
            <p className="text-sm text-white/70">
              By{' '}
              <Link href={m('/about')} rel="author" className="font-semibold text-white hover:text-[var(--red)]">
                Aniekan Israel
              </Link>
            </p>
          </div>
          {post.mode === 'republish' && post.original_url && (
            <p className="mt-8 rounded-2xl border border-white/15 px-5 py-4 text-sm text-white/75">
              Originally published on{' '}
              <a href={post.original_url} target="_blank" rel="noopener" className="font-semibold text-white underline underline-offset-4 hover:text-[var(--red)]">
                {outletOf(post)}
              </a>
              {' '}on {formatPostDate(post.published_at)}.
            </p>
          )}
        </header>

        {post.cover_url && (
          <div className="relative mx-auto mt-12 aspect-[16/9] max-w-[1080px] overflow-hidden rounded-[28px] border border-white/10">
            <Image src={post.cover_url} alt="" fill priority sizes="(max-width: 1080px) 100vw, 1080px" className="object-cover" />
          </div>
        )}

        <div className="post-body mx-auto mt-14 max-w-[720px]" dangerouslySetInnerHTML={{ __html: html }} />

        <footer className="mx-auto mt-16 max-w-[720px] border-t border-white/15 pt-8">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="text-white/55">Share:</span>
            <a className="btn-ghost !py-2" target="_blank" rel="noopener" href={`https://x.com/intent/post?text=${shareText}&url=${encodeURIComponent(url)}`}>
              X
            </a>
            <a className="btn-ghost !py-2" target="_blank" rel="noopener" href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`}>
              LinkedIn
            </a>
            <a className="btn-ghost !py-2" target="_blank" rel="noopener" href={`https://wa.me/?text=${shareText}%20${encodeURIComponent(url)}`}>
              WhatsApp
            </a>
          </div>
          <PostEngagement slug={post.slug} />
          <div className="glass mt-10 rounded-[24px] p-6 sm:p-8">
            <p className="font-display text-2xl font-bold text-white">Want help putting this into action?</p>
            <p className="mt-2 text-white/65">Book a consultation, or grab one of 100 free resources.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link href={m('/contact?topic=Coaching')} className="btn-primary">
                Book a consultation <ArrowUpRight className="h-4 w-4" />
              </Link>
              <Link href={m('/resources')} className="btn-ghost">
                Free resources
              </Link>
            </div>
          </div>
        </footer>
      </article>

      {related.length > 0 && (
        <section className="px-4 sm:px-6 pt-28" aria-labelledby="more">
          <div className="mx-auto max-w-[1180px]">
            <h2 id="more" className="font-display text-3xl font-bold tracking-tight text-white">
              Keep reading
            </h2>
            <ul className="mt-10 grid grid-cols-1 gap-x-8 gap-y-14 md:grid-cols-3">
              {related.map((p) => (
                <li key={p.id}>
                  <PostCard post={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
