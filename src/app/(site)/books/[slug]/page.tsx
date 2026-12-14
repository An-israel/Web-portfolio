import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowUpRight, Check, ShieldCheck, Smartphone, Zap } from 'lucide-react';
import { MonoLabel } from '@/components/site/MonoLabel';
import { JsonLd } from '@/components/site/JsonLd';
import { fetchBookBySlug, fetchBooks, fetchSiteSettings } from '@/lib/data/queries';
import { splitLines, splitPairs } from '@/lib/data/books';
import { PERSON_ID, absUrl, breadcrumbLd, graph, metaDescription } from '@/lib/seo';
import { m } from '@/lib/links';
import type { Book } from '@/types';

export const revalidate = 60;
export async function generateStaticParams() {
  return (await fetchBooks()).map((b) => ({ slug: b.slug }));
}

type Props = { params: Promise<{ slug: string }> };

const short = (s: string, n = 158) => (s.length <= n ? s : `${s.slice(0, n - 1).replace(/\s+\S*$/, '')}…`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const b = await fetchBookBySlug(slug);
  if (!b) return {};
  const description = metaDescription(
    `${b.subtitle ? b.subtitle + '.' : ''} ${b.tagline ?? ''} ${b.price_text ? `${b.price_text} ${b.format ?? 'book'} by ${b.author}.` : ''}`
  );
  return {
    title: `${b.title} — Book by ${b.author}`,
    description,
    alternates: { canonical: m(`/books/${b.slug}`) },
    openGraph: {
      type: 'book',
      title: `${b.title} — ${b.subtitle ?? 'a book by ' + b.author}`,
      description,
      url: m(`/books/${b.slug}`),
      ...(b.cover_url ? { images: [{ url: b.cover_url, alt: `${b.title} book cover` }] } : {}),
    },
    twitter: { card: 'summary_large_image', title: b.title, description, ...(b.cover_url ? { images: [b.cover_url] } : {}) },
  };
}

function faqs(b: Book): [string, string][] {
  return [
    [
      `What is “${b.title}” about?`,
      short(`${b.subtitle ? b.subtitle + '. ' : ''}${splitLines(b.description)[0] ?? b.tagline ?? ''}`, 400),
    ],
    [
      'Who is this book for?',
      `For ambitious young people and professionals who feel behind, have more potential than results, or keep starting and stopping — and want a practical way to change how they think and act.`,
    ],
    [
      'How do I get the book after paying?',
      `Click “Buy now” to open the secure ${hostOf(b.buy_url)} checkout. After payment you get instant access to the ${b.format ?? 'book'}, and the download link is sent to your email.`,
    ],
    ['Can I read it on my phone?', `Yes. ${b.format?.includes('PDF') ? 'It is a PDF, so it opens' : 'It opens'} on any phone, tablet or computer.`],
    [
      'Is this just motivation?',
      'No. Every chapter ends with reflection questions and action steps, and the book closes with practical worksheets you fill in and revisit every few months.',
    ],
  ];
}

function hostOf(url: string) {
  try {
    const h = new URL(url).hostname.replace(/^www\./, '');
    return h.charAt(0).toUpperCase() + h.split('.')[0].slice(1);
  } catch {
    return 'store';
  }
}

export default async function BookPage({ params }: Props) {
  const { slug } = await params;
  const [b, s] = await Promise.all([fetchBookBySlug(slug), fetchSiteSettings()]);
  if (!b) notFound();

  const outcomes = splitPairs(b.outcomes);
  const audience = splitLines(b.audience);
  const description = splitLines(b.description);
  const contents = splitLines(b.contents);
  const store = hostOf(b.buy_url);
  const buyLabel = b.price_text ? `Buy now — ${b.price_text}` : `Buy on ${store}`;
  const qa = faqs(b);
  // Buy clicks go through /out so Admin → Downloads & clicks can count them.
  const buyHref = m(`/out/book/${b.slug}`);
  const url = absUrl(m(`/books/${b.slug}`));

  const jsonLd = graph(
    {
      '@type': 'Book',
      '@id': `${url}#book`,
      name: b.title,
      alternativeHeadline: b.subtitle ?? undefined,
      description: b.tagline ?? undefined,
      url,
      image: b.cover_url ? absUrl(b.cover_url) : undefined,
      author: { '@id': PERSON_ID },
      publisher: { '@id': PERSON_ID },
      inLanguage: 'en',
      bookFormat: /paper|hard/i.test(b.format ?? '') ? 'https://schema.org/Paperback' : 'https://schema.org/EBook',
      numberOfPages: b.pages ?? undefined,
      genre: ['Self-help', 'Personal development', 'Mindset'],
      offers: {
        '@type': 'Offer',
        url: b.buy_url,
        ...(b.price_amount ? { price: b.price_amount, priceCurrency: b.currency } : {}),
        availability: 'https://schema.org/InStock',
        seller: { '@id': PERSON_ID },
      },
    },
    {
      '@type': 'FAQPage',
      mainEntity: qa.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
    },
    breadcrumbLd([
      { name: 'Home', href: m('/') },
      { name: 'Books', href: m('/books') },
      { name: b.title, href: m(`/books/${b.slug}`) },
    ])
  );

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* ---------- HERO ---------- */}
      <section className="px-4 sm:px-6 pt-32 sm:pt-40">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-12 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-20">
          <div className="relative mx-auto w-full max-w-[380px] lg:order-2 lg:max-w-[440px]">
            <div className="absolute -inset-10 bg-[radial-gradient(circle_at_50%_40%,rgba(255,0,0,0.35),transparent_65%)] blur-2xl" aria-hidden="true" />
            {b.cover_url && (
              <div className="relative aspect-[1000/1358] overflow-hidden rounded-[6px_18px_18px_6px] shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9),-12px_0_0_-6px_rgba(255,255,255,0.06)] ring-1 ring-white/10">
                <Image src={b.cover_url} alt={`${b.title} by ${b.author} — book cover`} fill priority sizes="(max-width: 1024px) 80vw, 440px" className="object-cover" />
                <span className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/30 to-transparent" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="lg:order-1">
            <MonoLabel className="text-[var(--red)]">THE BOOK · {b.author.toUpperCase()}</MonoLabel>
            <h1 className="mt-5 font-display text-[clamp(2.8rem,6.5vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white">{b.title}</h1>
            {b.subtitle && <p className="mt-4 font-display text-xl font-semibold text-white/85 sm:text-2xl">{b.subtitle}</p>}
            {b.tagline && <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">{b.tagline}</p>}

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              {b.price_text && <p className="font-display text-4xl font-bold text-white">{b.price_text}</p>}
              <BuyButton href={buyHref} label={buyLabel} big />
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
              <li className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-[var(--red)]" /> Instant download</li>
              <li className="flex items-center gap-1.5"><Smartphone className="h-4 w-4 text-[var(--red)]" /> {b.format ?? 'eBook'}{b.pages ? ` · ${b.pages} pages` : ''}</li>
              <li className="flex items-center gap-1.5"><ShieldCheck className="h-4 w-4 text-[var(--red)]" /> Secure checkout on {store}</li>
            </ul>
          </div>
        </div>
      </section>

      {/* ---------- IS THIS YOU ---------- */}
      {audience.length > 0 && (
        <section className="px-4 sm:px-6 pt-32">
          <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-20">
            <div>
              <MonoLabel className="text-[var(--mist)]">WHO IT’S FOR</MonoLabel>
              <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1] tracking-[-0.035em] text-white">
                This book is for you if…
              </h2>
            </div>
            <ul className="space-y-3">
              {audience.map((a) => (
                <li key={a} className="glass flex items-start gap-4 rounded-2xl px-5 py-4">
                  <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[var(--red)]"><Check className="h-3.5 w-3.5 text-white" /></span>
                  <span className="text-lg text-white/85">{a}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* ---------- WHAT IT IS ---------- */}
      {description.length > 0 && (
        <section className="px-4 sm:px-6 pt-32">
          <div className="mx-auto max-w-[820px] space-y-6 text-xl leading-relaxed text-white/75">
            {description.map((p, i) => (
              <p key={i} className={i === 0 ? 'font-display text-[clamp(1.6rem,3vw,2.25rem)] font-semibold leading-snug text-white' : ''}>
                {p}
              </p>
            ))}
          </div>
        </section>
      )}

      {/* ---------- OUTCOMES ---------- */}
      {outcomes.length > 0 && (
        <section className="px-4 sm:px-6 pt-32">
          <div className="mx-auto max-w-[1180px]">
            <MonoLabel className="text-[var(--mist)]">WHAT YOU’LL LEARN</MonoLabel>
            <h2 className="mt-4 max-w-3xl font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1] tracking-[-0.035em] text-white">
              {outcomes.length} shifts that change how you think — and what you get.
            </h2>
            <ol className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {outcomes.map(([t, d], i) => (
                <li key={t} className="glass rounded-[24px] p-7">
                  <span className="font-display text-3xl font-bold text-[var(--red)]">{i + 1}</span>
                  <h3 className="mt-3 font-display text-xl font-bold text-white">{t}</h3>
                  {d && <p className="mt-2 leading-relaxed text-white/65">{d}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ---------- QUOTE ---------- */}
      {b.quote && (
        <section className="px-4 sm:px-6 pt-32">
          <figure className="mx-auto max-w-[980px] text-center">
            <blockquote className="font-display text-[clamp(2rem,5vw,4rem)] font-bold leading-[1.05] tracking-[-0.03em] text-white">“{b.quote}”</blockquote>
            <figcaption className="mt-6 font-mono text-xs uppercase tracking-[0.2em] text-white/50">From the dedication</figcaption>
          </figure>
        </section>
      )}

      {/* ---------- CONTENTS ---------- */}
      {contents.length > 0 && (
        <section className="px-4 sm:px-6 pt-32">
          <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <div>
              <MonoLabel className="text-[var(--mist)]">INSIDE THE BOOK</MonoLabel>
              <h2 className="mt-4 font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1] tracking-[-0.035em] text-white">What’s inside</h2>
              <p className="mt-5 text-lg text-white/65">Every chapter ends with reflection questions and action steps. Reading without action is entertainment; reading with action is transformation.</p>
            </div>
            <div className="glass rounded-[28px] p-6 sm:p-9">
              {contents.map((line, i) =>
                line.startsWith('# ') ? (
                  <h3 key={i} className="mt-7 font-mono text-[12px] uppercase tracking-[0.16em] text-[var(--red)] first:mt-0">{line.slice(2)}</h3>
                ) : (
                  <p key={i} className="mt-3 border-b border-white/10 pb-3 text-white/85 last:border-0">{line}</p>
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* ---------- AUTHOR ---------- */}
      <section className="px-4 sm:px-6 pt-32">
        <div className="glass mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-8 rounded-[32px] p-6 sm:grid-cols-[180px_minmax(0,1fr)] sm:p-10">
          <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-full border border-white/15 sm:w-full">
            <Image src={s.profile_image_url || '/photos/aniekan-red-shirt.webp'} alt={b.author} fill sizes="180px" className="object-cover" />
          </div>
          <div>
            <MonoLabel className="text-[var(--mist)]">ABOUT THE AUTHOR</MonoLabel>
            <h2 className="mt-3 font-display text-3xl font-bold text-white">{b.author}</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/70">
              Designer, mindset coach and speaker helping ambitious young people transform their mindset, build profitable skills and create lives of purpose and impact. He writes as someone a few steps ahead — figuring it out aloud and showing you the map as it unfolds.
            </p>
            <Link href={m('/about')} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white underline underline-offset-4 hover:text-[var(--red)]">
              More about Aniekan <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="px-4 sm:px-6 pt-32">
        <div className="mx-auto max-w-[820px]">
          <h2 className="font-display text-[clamp(2rem,4vw,3rem)] font-bold tracking-[-0.03em] text-white">Questions</h2>
          <div className="mt-8 divide-y divide-white/10 border-y border-white/10">
            {qa.map(([q, a]) => (
              <details key={q} className="group py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-white">
                  {q}
                  <span className="text-2xl text-[var(--red)] transition-transform group-open:rotate-45" aria-hidden="true">+</span>
                </summary>
                <p className="mt-3 leading-relaxed text-white/70">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FINAL CTA ---------- */}
      <section className="px-4 sm:px-6 pt-32 pb-24 sm:pb-8">
        <div className="mx-auto max-w-[980px] rounded-[32px] border border-[var(--red)]/40 bg-[radial-gradient(circle_at_50%_0%,rgba(255,0,0,0.22),transparent_70%)] p-8 text-center sm:p-14">
          <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1] tracking-[-0.035em] text-white">You did not pick this up to stay the same.</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">Get {b.title} today{b.price_text ? ` for ${b.price_text}` : ''} and start the rewiring tonight.</p>
          <div className="mt-8 flex justify-center"><BuyButton href={buyHref} label={buyLabel} big /></div>
        </div>
      </section>

      {/* Sticky buy bar on phones */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black/85 px-4 pt-3 backdrop-blur-md sm:hidden" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
        <a href={buyHref} target="_blank" rel="noopener nofollow" className="btn-primary w-full justify-center">
          {buyLabel} <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </>
  );
}

function BuyButton({ href, label, big }: { href: string; label: string; big?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener nofollow" className={big ? 'btn-primary !px-8 !py-4 !text-base' : 'btn-primary'}>
      {label} <ArrowUpRight className="h-4 w-4" />
    </a>
  );
}
