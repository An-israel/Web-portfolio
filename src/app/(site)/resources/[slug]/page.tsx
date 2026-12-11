import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, ArrowRight, Check, FileText } from 'lucide-react';
import { MonoLabel } from '@/components/site/MonoLabel';
import { JsonLd } from '@/components/site/JsonLd';
import { ResourceDownloadButton } from '@/components/site/ResourceDownloadButton';
import { FREE_RESOURCES, categoryLabel, findFreeResource } from '@/lib/free-resources';
import { FREE_RESOURCE_DETAILS } from '@/lib/free-resources-details';
import { PERSON_ID, absUrl, breadcrumbLd, graph, metaDescription } from '@/lib/seo';
import { m } from '@/lib/links';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return FREE_RESOURCES.map((x) => ({ slug: x.slug }));
}


export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const x = findFreeResource(slug);
  if (!x) return {};
  const d = FREE_RESOURCE_DETAILS[slug];
  const description = d?.seo ?? metaDescription(`${x.subtitle}. ${d?.intro ?? ''}`);
  return {
    title: `${x.title} — Free PDF`,
    description,
    alternates: { canonical: m(`/resources/${slug}`) },
    openGraph: {
      type: 'article',
      title: `${x.title} — free PDF by Aniekan Israel`,
      description,
      url: m(`/resources/${slug}`),
      images: [{ url: x.cover, width: 800, height: 1000, alt: x.title }],
    },
    twitter: { card: 'summary_large_image', title: `${x.title} — Free PDF`, description, images: [x.cover] },
  };
}

export default async function ResourcePage({ params }: Props) {
  const { slug } = await params;
  const x = findFreeResource(slug);
  if (!x) notFound();
  const d = FREE_RESOURCE_DETAILS[slug];
  const related = FREE_RESOURCES.filter((r) => r.category === x.category && r.slug !== x.slug)
    .sort((a, b) => Math.abs(a.n - x.n) - Math.abs(b.n - x.n))
    .slice(0, 4);
  const excerpt = d.kind === 'excerpt';
  const kindLabel = excerpt ? 'book excerpt' : d.prompts ? 'prompt pack' : 'guide';
  const facts = [
    `${d.pages}-page PDF`,
    d.prompts && !excerpt ? `${d.prompts} copy-paste ${d.prompts === 1 ? 'prompt' : 'prompts'}` : null,
    d.steps ? `${d.steps} step-by-step ${d.steps === 1 ? 'action' : 'actions'}` : null,
    'Free — instant download',
  ].filter(Boolean) as string[];

  const jsonLd = graph(
    {
      '@type': ['CreativeWork', 'DigitalDocument'],
      '@id': `${absUrl(m(`/resources/${slug}`))}#resource`,
      name: x.title,
      headline: x.title,
      alternativeHeadline: x.subtitle,
      description: `${x.subtitle}. ${d.intro}`,
      url: absUrl(m(`/resources/${slug}`)),
      image: absUrl(x.cover),
      inLanguage: 'en',
      isAccessibleForFree: true,
      encodingFormat: 'application/pdf',
      numberOfPages: d.pages,
      learningResourceType: excerpt ? 'Book excerpt' : d.prompts ? 'Prompt pack' : 'Guide',
      about: categoryLabel(x.category),
      keywords: [categoryLabel(x.category), ...d.outline.slice(0, 5)].join(', '),
      author: { '@id': PERSON_ID },
      publisher: { '@id': PERSON_ID },
      offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD', availability: 'https://schema.org/InStock' },
    },
    breadcrumbLd([
      { name: 'Home', href: m('/') },
      { name: 'Free resources', href: m('/resources') },
      { name: x.title, href: m(`/resources/${slug}`) },
    ])
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <article className="px-4 sm:px-6 pt-32 sm:pt-40">
        <div className="mx-auto max-w-[1180px]">
          <nav aria-label="Breadcrumb" className="mb-10">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">
              <li>
                <Link href={m('/resources')} className="inline-flex items-center gap-1.5 hover:text-white">
                  <ArrowLeft className="h-3.5 w-3.5" /> Free resources
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="text-white/70">{categoryLabel(x.category)}</li>
            </ol>
          </nav>

          <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <div className="relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-[28px] border border-white/10 shadow-[0_40px_120px_-40px_rgba(255,0,0,0.45)]">
                <Image src={x.cover} alt={`${x.title} — cover`} fill priority sizes="(max-width: 1024px) 90vw, 420px" className="object-cover" />
              </div>
            </div>

            <div>
              <MonoLabel className="text-[var(--red)]">
                FREE PDF · {categoryLabel(x.category).toUpperCase()} · NO. {String(x.n).padStart(3, '0')}
              </MonoLabel>
              <h1 className="mt-5 font-display text-[clamp(2.4rem,5vw,4.25rem)] font-bold leading-[0.98] tracking-[-0.035em] text-white">
                {x.title}
              </h1>
              <p className="mt-5 text-xl leading-relaxed text-white/75">{x.subtitle}.</p>

              <ul className="mt-7 flex flex-wrap gap-2">
                {facts.map((f) => (
                  <li key={f} className="rounded-full border border-white/15 px-3.5 py-1.5 text-xs text-white/80">
                    {f}
                  </li>
                ))}
              </ul>

              <div className="mt-9 flex flex-wrap items-center gap-4">
                <ResourceDownloadButton slug={x.slug} />
                <span className="text-sm text-white/50">Leave your name and email — it downloads straight away.</span>
              </div>

              <section className="mt-14" aria-labelledby="about">
                <h2 id="about" className="font-display text-2xl font-bold tracking-tight text-white">
                  About this {kindLabel}
                </h2>
                <p className="mt-4 text-lg leading-relaxed text-white/70">{d.intro}</p>
                {d.book && (
                  <Link
                    href={m(`/books/${d.book}`)}
                    className="mt-5 inline-flex items-center gap-2 font-semibold text-white underline underline-offset-4 hover:text-[var(--red)]"
                  >
                    Get the full book <ArrowRight className="h-4 w-4" />
                  </Link>
                )}
              </section>

              {d.outline.length > 0 && (
                <section className="mt-12" aria-labelledby="inside">
                  <h2 id="inside" className="font-display text-2xl font-bold tracking-tight text-white">
                    What’s inside
                  </h2>
                  <ul className="mt-5 space-y-3">
                    {d.outline.map((h) => (
                      <li key={h} className="flex items-start gap-3">
                        <span className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-[var(--red)]">
                          <Check className="h-3 w-3 text-white" />
                        </span>
                        <span className="font-mono text-[13px] uppercase tracking-[0.06em] text-white/85">{h}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <section className="mt-12 glass rounded-[24px] p-6 sm:p-8" aria-labelledby="who">
                <h2 id="who" className="flex items-center gap-2 font-display text-xl font-bold text-white">
                  <FileText className="h-5 w-5 text-[var(--red)]" /> Who it’s for
                </h2>
                <p className="mt-3 leading-relaxed text-white/70">
                  Creators, freelancers and ambitious young builders who want practical, no-fluff help with{' '}
                  {categoryLabel(x.category).toLowerCase()}. Made by{' '}
                  <Link href={m('/about')} className="text-white underline underline-offset-4 hover:text-[var(--red)]">
                    Aniekan Israel
                  </Link>{' '}
                  — designer, mindset coach and speaker.
                </p>
              </section>
            </div>
          </div>

          {related.length > 0 && (
            <section className="mt-28" aria-labelledby="related">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <h2 id="related" className="font-display text-3xl font-bold tracking-tight text-white">
                  More free {categoryLabel(x.category).toLowerCase()} resources
                </h2>
                <Link href={m('/resources')} className="btn-ghost">
                  All {FREE_RESOURCES.length} resources
                </Link>
              </div>
              <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link href={m(`/resources/${r.slug}`)} className="group block">
                      <div className="relative aspect-[4/5] overflow-hidden rounded-[20px] border border-white/10 transition-all duration-500 group-hover:-translate-y-1 group-hover:border-[var(--red)]/60">
                        <Image src={r.cover} alt="" fill sizes="(max-width: 1024px) 50vw, 280px" className="object-cover" />
                      </div>
                      <p className="mt-3 text-sm font-semibold leading-snug text-white">{r.title}</p>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
