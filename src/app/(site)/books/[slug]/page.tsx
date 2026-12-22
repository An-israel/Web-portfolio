import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Check, ShieldCheck, Smartphone, Zap } from 'lucide-react';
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

// Wording that depends on the book. Unknown books get the general version.
type BookCopy = {
  who: string;
  notJustQ: string;
  notJustA: string;
  outcomesHeading: (n: number) => string;
  insideNote: string;
  quoteLabel: string;
  ctaTitle: string;
  ctaTail: string;
  genre: string[];
};
const MINDSET_COPY: BookCopy = {
  who: 'For ambitious young people and professionals who feel behind, have more potential than results, or keep starting and stopping — and want a practical way to change how they think and act.',
  notJustQ: 'Is this just motivation?',
  notJustA: 'No. Every chapter ends with reflection questions and action steps, and the book closes with practical worksheets you fill in and revisit every few months.',
  outcomesHeading: (n) => `${n} shifts that change how you think — and what you get.`,
  insideNote: 'Every chapter ends with reflection questions and action steps. Reading without action is entertainment; reading with action is transformation.',
  quoteLabel: 'From the dedication',
  ctaTitle: 'You did not pick this up to stay the same.',
  ctaTail: 'and start the rewiring tonight.',
  genre: ['Self-help', 'Personal development', 'Mindset'],
};
const BOOK_COPY: Record<string, BookCopy> = {
  'are-you-the-problem': MINDSET_COPY,
  'the-speed-advantage': {
    who: 'For anyone with a skill or a business — designers, writers, video editors, tailors, bakers, tutors, salon owners, students with a side hustle — who wants to use AI to deliver faster and better, and get paid for it.',
    notJustQ: 'Is this just theory about AI?',
    notJustA: 'No. It is built to be tested this week: every chapter has TRY THIS NOW steps, copy-paste prompts and the common mistakes to avoid, and the book ends with a day-by-day plan for your first 30 days.',
    outcomesHeading: (n) => `${n} things you will be able to do by the last page.`,
    insideNote: 'Every chapter has TRY THIS NOW boxes, copy-paste prompts and the common mistakes to avoid. Do the boxes — don’t just read them.',
    quoteLabel: 'From the book',
    ctaTitle: 'Speed at professional quality is the advantage.',
    ctaTail: 'and use it on your next job.',
    genre: ['Business', 'Artificial intelligence', 'Freelancing'],
  },
};
const copyFor = (b: Book) => BOOK_COPY[b.slug] ?? MINDSET_COPY;

function faqs(b: Book): [string, string][] {
  const c = copyFor(b);
  return [
    [
      `What is “${b.title}” about?`,
      short(`${b.subtitle ? b.subtitle + '. ' : ''}${splitLines(b.description)[0] ?? b.tagline ?? ''}`, 400),
    ],
    [
      'Who is this book for?',
      c.who,
    ],
    [
      'How do I get the book after paying?',
      `Click “Buy now” to open the secure ${hostOf(b.buy_url)} checkout. After payment you get instant access to the ${b.format ?? 'book'}, and the download link is sent to your email.`,
    ],
    ['Can I read it on my phone?', `Yes. ${b.format?.includes('PDF') ? 'It is a PDF, so it opens' : 'It opens'} on any phone, tablet or computer.`],
    [c.notJustQ, c.notJustA],
  ];
}

function hostOf(url: string) {
  try {
    // design.selar.com → Selar, www.amazon.com → Amazon
    const parts = new URL(url).hostname.split('.');
    const name = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
    return name.charAt(0).toUpperCase() + name.slice(1);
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
  const copy = copyFor(b);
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
      genre: copy.genre,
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
            {b.cover_url && (
              <div className="relative aspect-[1000/1358] overflow-hidden rounded-[6px_18px_18px_6px] shadow-[0_50px_120px_-30px_rgba(0,0,0,0.9),-12px_0_0_-6px_rgba(255,255,255,0.06)] ring-1 ring-white/10">
                <Image src={b.cover_url} alt={`${b.title} by ${b.author} — book cover`} fill priority sizes="(max-width: 1024px) 80vw, 440px" className="object-cover" />
                <span className="absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-black/30 to-transparent" aria-hidden="true" />
              </div>
            )}
          </div>

          <div className="lg:order-1">
            <h1 className="font-display text-[clamp(2.8rem,6.5vw,5.5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white">{b.title}</h1>
            {b.subtitle && <p className="mt-4 font-display text-xl font-semibold text-white/85 sm:text-2xl">{b.subtitle}</p>}
            <p className="mt-2 text-[var(--mist)]">by {b.author}</p>
            {b.tagline && <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/70">{b.tagline}</p>}

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              {b.price_text && <p className="font-display text-4xl font-bold text-white">{b.price_text}</p>}
              <BuyButton href={buyHref} label={buyLabel} big />
            </div>
            <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-white/60">
              <li className="flex items-center gap-1.5"><Zap className="h-4 w-4 text-[var(--red)]" /> Instant download</li>
              <li className="flex items-center gap-1.5"><Smartphone className="h-4 w-4 text-[var(--red)]" /> {b.format ?? 'eBook'}{b.pages ? `, ${b.pages} pages` : ''}</li>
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
              <h2 className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1] tracking-[-0.035em] text-white">
                This book is for you if…
              </h2>
            </div>
            <ul className="divide-y divide-white/10 border-y border-white/10">
              {audience.map((a) => (
                <li key={a} className="flex items-start gap-4 py-4">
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
            <h2 className="max-w-3xl font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1] tracking-[-0.035em] text-white">
              {copy.outcomesHeading(outcomes.length)}
            </h2>
            <ol className="mt-14 grid grid-cols-1 gap-x-10 md:grid-cols-2 lg:grid-cols-3">
              {outcomes.map(([t, d], i) => (
                <li key={t} className="border-t border-white/15 pt-6 pb-10">
                  <h3 className="font-display text-xl font-bold text-white">
                    <span className="text-[var(--red)]">{i + 1}.</span> {t}
                  </h3>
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
            <figcaption className="mt-6 text-sm text-white/50">{copy.quoteLabel}</figcaption>
          </figure>
        </section>
      )}

      {/* ---------- CONTENTS ---------- */}
      {contents.length > 0 && (
        <section className="px-4 sm:px-6 pt-32">
          <div className="mx-auto grid max-w-[1180px] grid-cols-1 gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-20">
            <div>
              <h2 className="font-display text-[clamp(2.2rem,4.5vw,3.75rem)] font-bold leading-[1] tracking-[-0.035em] text-white">What’s inside</h2>
              <p className="mt-5 text-lg text-white/65">{copy.insideNote}</p>
            </div>
            <div>
              {contents.map((line, i) =>
                line.startsWith('# ') ? (
                  <h3 key={i} className="mt-8 font-display text-lg font-bold text-white first:mt-0">{line.slice(2)}</h3>
                ) : (
                  <p key={i} className="mt-3 border-b border-white/10 pb-3 text-white/75 last:border-0">{line}</p>
                )
              )}
            </div>
          </div>
        </section>
      )}

      {/* ---------- AUTHOR ---------- */}
      <section className="px-4 sm:px-6 pt-32">
        <div className="mx-auto grid max-w-[1180px] grid-cols-1 items-center gap-8 border-t border-white/15 pt-12 sm:grid-cols-[180px_minmax(0,1fr)]">
          <div className="relative mx-auto aspect-square w-40 overflow-hidden rounded-full border border-white/15 sm:w-full">
            <Image src={s.profile_image_url || '/photos/aniekan-red-shirt.webp'} alt={b.author} fill sizes="180px" className="object-cover" />
          </div>
          <div>
            <h2 className="font-display text-3xl font-bold text-white">About {b.author}</h2>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed text-white/70">
              Designer, mindset coach and speaker helping ambitious young people transform their mindset, build profitable skills and create lives of purpose and impact. He writes as someone a few steps ahead — figuring it out aloud and showing you the map as it unfolds.
            </p>
            <Link href={m('/about')} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-white underline underline-offset-4 hover:text-[var(--red)]">
              More about Aniekan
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
        <div className="mx-auto max-w-[980px] border-t border-white/15 pt-16 text-center">
          <h2 className="font-display text-[clamp(2.2rem,5vw,4rem)] font-bold leading-[1] tracking-[-0.035em] text-white">{copy.ctaTitle}</h2>
          <p className="mx-auto mt-5 max-w-xl text-lg text-white/70">Get {b.title} today{b.price_text ? ` for ${b.price_text}` : ''} {copy.ctaTail}</p>
          <div className="mt-8 flex justify-center"><BuyButton href={buyHref} label={buyLabel} big /></div>
        </div>
      </section>

      {/* Sticky buy bar on phones */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-black px-4 pt-3 sm:hidden" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 12px)' }}>
        <a href={buyHref} target="_blank" rel="noopener nofollow" className="btn-primary w-full justify-center">
          {buyLabel}
        </a>
      </div>
    </>
  );
}

function BuyButton({ href, label, big }: { href: string; label: string; big?: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener nofollow" className={big ? 'btn-primary !px-8 !py-4 !text-base' : 'btn-primary'}>
      {label}
    </a>
  );
}
