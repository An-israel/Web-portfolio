import type { Metadata } from 'next';
import { JsonLd } from '@/components/site/JsonLd';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';
import Link from 'next/link';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { MonoLabel } from '@/components/site/MonoLabel';
import { Paragraphs } from '@/components/site/Paragraphs';
import { Reveal } from '@/components/site/Reveal';
import { fetchDesignBySlug, fetchDesigns } from '@/lib/data/queries';
import { showcaseImages } from '@/lib/showcase';
import { p } from '@/lib/links';

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Rendered on first visit, then cached; admin saves refresh it.
export const revalidate = 60;

// None prebuilt: each page is rendered on its first visit, then cached (ISR).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const design = await fetchDesignBySlug(slug);
  if (!design) return { title: 'Not found' };
  return {
    title: `${design.title} — Design`,
    description: design.summary || `${design.category} design by Aniekan Israel.`,
    alternates: { canonical: p(`/designs/${design.slug}`) },
  };
}

export default async function DesignDetail({ params }: PageProps) {
  const { slug } = await params;
  const [design, all] = await Promise.all([fetchDesignBySlug(slug), fetchDesigns()]);
  if (!design) notFound();

  const images = [design.cover_image_url, ...design.gallery_urls].filter((x): x is string => !!x);
  const idx = all.findIndex((d) => d.slug === design.slug);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  const meta = [
    ['Category', design.category],
    ['Client', design.client],
    ['Year', design.year],
    ['Dimensions', design.dimensions],
    ['Tools', design.tools.join(', ')],
  ].filter(([, v]) => v) as [string, string][];

  const jsonLd = graph(
    {
      '@type': 'VisualArtwork',
      name: design.title,
      description: design.summary || design.title,
      url: absUrl(p(`/designs/${design.slug}`)),
      image: images.map((x) => absUrl(x)),
      creator: { '@id': PERSON_ID },
      artform: 'Graphic design',
      genre: design.category,
      dateCreated: design.year || undefined,
    },
    breadcrumbLd([
      { name: 'Portfolio', href: p('/') },
      { name: 'Designs', href: p('/designs') },
      { name: design.title, href: p(`/designs/${design.slug}`) },
    ])
  );

  return (
    <article className="px-4 sm:px-6 pt-36 sm:pt-44 pb-12">
      <JsonLd data={jsonLd} />
      <div className="mx-auto max-w-[1280px]">
        <Link href={p('/designs')} className="group inline-flex items-center gap-2 text-sm text-[var(--mist)] hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> All designs
        </Link>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-10 items-end">
          <div>
            <MonoLabel className="text-[var(--mist)]">
              <span className="text-[var(--red)]">●</span> {design.category.toUpperCase()}
            </MonoLabel>
            <h1 className="mt-5 font-display text-[clamp(3rem,8vw,7rem)] font-bold leading-[0.92] tracking-[-0.04em] text-white">
              {design.title}
            </h1>
            {design.summary && <p className="mt-6 text-lg sm:text-xl text-[var(--mist)] max-w-2xl leading-relaxed">{design.summary}</p>}
          </div>
          <dl className="glass rounded-[28px] p-6 sm:p-8 grid grid-cols-2 gap-6">
            {meta.map(([k, v]) => (
              <div key={k} className={k === 'Tools' ? 'col-span-2' : undefined}>
                <dt className="text-xs uppercase tracking-[0.16em] text-[var(--mist)]">{k}</dt>
                <dd className="mt-1.5 text-white font-medium">{v}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Every image, large and uncropped */}
        <div className="mt-14 space-y-6 sm:space-y-8">
          {images.map((src, i) => (
            <Reveal key={src}>
              <div className="overflow-hidden rounded-[28px] sm:rounded-[36px] border border-[var(--glass-border)] bg-[#0a0a0a]">
                <Image
                  src={src}
                  alt={`${design.title} — ${i + 1}`}
                  width={2400}
                  height={1800}
                  sizes="(max-width: 1280px) 100vw, 1280px"
                  priority={i === 0}
                  className="w-full h-auto"
                />
              </div>
            </Reveal>
          ))}
        </div>

        {design.story && (
          <Reveal className="mt-10 glass rounded-[28px] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 md:gap-12">
            <div>
              <MonoLabel className="text-[var(--red)]">THE STORY</MonoLabel>
              <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white">Behind the piece.</h2>
            </div>
            <div className="space-y-5 text-lg text-white/75 leading-relaxed max-w-[65ch]">
              <Paragraphs text={design.story} />
            </div>
          </Reveal>
        )}

        {next && next.slug !== design.slug && (
          <Reveal className="mt-24">
            <Link href={p(`/designs/${next.slug}`)} className="glass glass-hover group grid grid-cols-1 sm:grid-cols-[1fr_auto] items-center gap-8 rounded-[36px] p-8 sm:p-12">
              <div>
                <MonoLabel className="text-[var(--mist)]">NEXT DESIGN</MonoLabel>
                <p className="mt-4 font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-none tracking-[-0.04em] text-white group-hover:text-[var(--red)] transition-colors">
                  {next.title}
                </p>
              </div>
              {showcaseImages(next.cover_image_url, next.gallery_urls)[0] ? (
                <div className="relative h-40 w-full sm:w-64 overflow-hidden rounded-2xl">
                  <Image src={showcaseImages(next.cover_image_url, next.gallery_urls)[0]} alt="" fill sizes="256px" className="object-cover" />
                </div>
              ) : (
                <ArrowUpRight className="w-10 h-10 text-white" />
              )}
            </Link>
          </Reveal>
        )}
      </div>
    </article>
  );
}
