import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { Showcase } from '@/components/site/Showcase';
import { Testimonials } from '@/components/site/Testimonials';
import { HeroPhotos } from '@/components/site/HeroPhotos';
import { SectionHead } from '@/components/site/SectionHead';
import {
  fetchFeaturedProjects,
  fetchResources,
  fetchSiteSettings,
  fetchSpeakingEvents,
  fetchTestimonials,
  fetchTrustedBrands,
  fetchBooks,
} from '@/lib/data/queries';
import { parsePipeLines, parseStats } from '@/lib/data/site';
import { showcaseImages } from '@/lib/showcase';
import { m, p } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: 'Aniekan Israel — Designer, Mindset Coach & Speaker' },
  alternates: { canonical: m('/') },
};

// Where each "What I do" pillar leads, in order.
const PILLAR_LINKS = [m('/coaching'), p('/'), m('/speaking'), m('/contact?topic=Brand%20strategy')];

export default async function Home() {
  const [settings, featured, events, brands, resources, testimonials, books] = await Promise.all([
    fetchSiteSettings(),
    fetchFeaturedProjects(),
    fetchSpeakingEvents(),
    fetchTrustedBrands(),
    fetchResources(),
    fetchTestimonials(),
    fetchBooks(),
  ]);
  const book = books[0];
  const pillars = parsePipeLines(settings.me_pillars);
  const stats = parseStats(settings.me_stats);
  const story = settings.about_story.split('\n').filter((x) => x.trim());
  // "Massive thoughts. Massive action. Massive impact." → one line per sentence.
  const headline = (settings.me_headline.match(/[^.!?]+[.!?]*/g) ?? [settings.me_headline])
    .map((x) => x.trim())
    .filter(Boolean);
  const heroPhotos = [settings.me_hero_photo, settings.me_hero_photo_2, settings.me_hero_photo_3].filter(
    (x): x is string => Boolean(x)
  );
  const ctaExternal = /^https?:\/\//i.test(settings.me_cta_url);
  const ctaHref = ctaExternal ? settings.me_cta_url : m(settings.me_cta_url);
  const marquee = settings.me_tagline.split(/[•·|,]/).map((x) => x.trim()).filter(Boolean);

  return (
    <>
      {/* ---------- HERO ---------- */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden lg:items-center">
        {/* Photos — melt into the black on the left and bottom */}
        <div className="absolute inset-x-0 top-0 h-[66svh] lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[62%]">
          <HeroPhotos photos={heroPhotos} alt="Aniekan Israel" />
        </div>

        <div className="relative z-10 mx-auto w-full max-w-[1280px] px-4 pb-14 pt-[50svh] sm:px-6 lg:pb-20 lg:pt-36">
          <h1 className="page-enter font-display font-bold leading-[0.95] tracking-[-0.045em] text-white text-[min(11.2vw,6.5rem)] lg:text-[min(6.3vw,5.75rem)]">
            <span className="sr-only">Aniekan Israel — designer, mindset coach and speaker: </span>
            {headline.map((line, i) => (
              <span key={i} className={i === headline.length - 1 ? 'block whitespace-nowrap text-[var(--red)]' : 'block whitespace-nowrap'}>
                {line}
              </span>
            ))}
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-white/70 sm:text-xl">{settings.me_intro}</p>
          <div className="mt-9">
            {ctaExternal ? (
              <a href={ctaHref} target="_blank" rel="noopener noreferrer" className="btn-primary">
                {settings.me_cta_label}
              </a>
            ) : (
              <Link href={ctaHref} className="btn-primary">
                {settings.me_cta_label}
              </Link>
            )}
          </div>
        </div>
      </section>

      {/* ---------- MARQUEE ---------- */}
      <div className="marquee overflow-hidden border-y border-[var(--steel)] py-6 select-none" aria-hidden="true">
        <div className="marquee-track">
          {[...marquee, ...marquee, ...marquee, ...marquee].map((w, i) => (
            <span key={i} className="flex items-center font-display text-3xl sm:text-5xl font-bold tracking-tight text-white/90 px-6 sm:px-10">
              {w}
              <span className="ml-12 sm:ml-20 font-normal text-white/25">/</span>
            </span>
          ))}
        </div>
      </div>

      {/* ---------- WHAT I DO ---------- */}
      <section className="px-4 sm:px-6 pt-32">
        <div className="mx-auto max-w-[1280px]">
          <SectionHead eyebrow="WHAT I DO" title="Four ways I help you" accent="grow." />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16">
            {pillars.map(([title, body], i) => (
              <div key={title} className="border-t border-white/15 pt-8 pb-14">
                <h3 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">
                  <Link href={PILLAR_LINKS[i] ?? m('/contact')} className="hover:text-[var(--red)] transition-colors">
                    {title}
                  </Link>
                </h3>
                <p className="mt-4 text-[var(--mist)] sm:text-lg leading-relaxed max-w-md">{body}</p>
                <Link href={PILLAR_LINKS[i] ?? m('/contact')} className="text-link mt-6 inline-block">
                  Learn more
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- ABOUT ---------- */}
      <section className="px-4 sm:px-6 pt-36">
        <div className="mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-20 items-center">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[40px] border border-[var(--glass-border)]">
            <Image
              src={settings.me_about_photo || '/photos/aniekan-glasses-desk.webp'}
              alt="Aniekan Israel at work"
              fill
              sizes="(max-width: 1024px) 90vw, 560px"
              className="object-cover"
            />
          </div>
          <div>
            <div>
              <h2 className="font-display text-[clamp(2.5rem,5.5vw,4.75rem)] font-bold leading-[0.95] tracking-[-0.035em] text-white">
                {settings.about_headline}
              </h2>
              <p className="mt-7 text-lg text-white/75 leading-relaxed">{settings.about_intro}</p>
              {story[0] && <p className="mt-5 text-lg text-[var(--mist)] leading-relaxed">{story[0]}</p>}
            </div>
            {stats.length > 0 && (
              <dl className="mt-10 grid grid-cols-2 gap-x-8 gap-y-6 border-t border-white/15 pt-8 sm:grid-cols-4">
                {stats.map(([value, label]) => (
                  <div key={label}>
                    <dt className="sr-only">{label}</dt>
                    <dd className="font-display text-3xl font-bold text-white">{value}</dd>
                    <dd className="mt-1 text-sm text-[var(--mist)]">{label}</dd>
                  </div>
                ))}
              </dl>
            )}
            <div className="mt-10">
              <Link href={m('/about')} className="btn-ghost">
                Read my story
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- SELECTED WORK ---------- */}
      {featured.length > 0 && (
        <section className="px-4 sm:px-6 pt-36">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="SELECTED WORK" title="Things I've" accent="built." href={p('/work')} cta="Full portfolio" />
            <Showcase
              items={featured.slice(0, 2).map((x) => ({
                key: x.id,
                href: p(`/work/${x.slug}`),
                title: x.title,
                eyebrow: `${x.category}${x.year ? `, ${x.year}` : ''}`,
                summary: x.one_liner,
                images: showcaseImages(x.cover_image_url, x.gallery_urls),
                tags: x.stack,
              }))}
            />
          </div>
        </section>
      )}

      {/* ---------- BOOK ---------- */}
      {book && (
        <section className="px-4 sm:px-6 pt-36">
          <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 border-t border-white/15 pt-16 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16">
            <div>
              <h2 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white">{book.title}</h2>
              {book.subtitle && <p className="mt-4 font-display text-xl font-semibold text-white/85">{book.subtitle}</p>}
              {book.tagline && <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/70">{book.tagline}</p>}
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href={m(`/books/${book.slug}`)} className="btn-primary">
                  Get the book{book.price_text ? `, ${book.price_text}` : ''}
                </Link>
                <Link href={m(`/books/${book.slug}`)} className="btn-ghost">
                  What’s inside
                </Link>
              </div>
            </div>
            {book.cover_url && (
              <Link href={m(`/books/${book.slug}`)} className="relative mx-auto block aspect-[1000/1358] w-full max-w-[320px] -rotate-3 overflow-hidden rounded-[4px_14px_14px_4px] shadow-[0_40px_100px_-30px_rgba(0,0,0,0.95)] ring-1 ring-white/10 transition-transform duration-700 hover:rotate-0">
                <Image src={book.cover_url} alt={`${book.title} book cover`} fill sizes="320px" className="object-cover" />
              </Link>
            )}
          </div>
        </section>
      )}

      {/* ---------- SPEAKING ---------- */}
      {events.length > 0 && (
        <section className="px-4 sm:px-6 pt-36">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="SPEAKING" title="On stage and in the" accent="room." href={m('/speaking')} cta="All talks" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {events.slice(0, 3).map((e) => (
                <div key={e.id}>
                  <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#0a0a0a]">
                    {e.image_url && <Image src={e.image_url} alt={e.title} fill sizes="(max-width: 768px) 100vw, 420px" className="object-cover" />}
                  </div>
                  <h3 className="mt-5 font-display text-xl font-bold text-white">{e.title}</h3>
                  <p className="mt-1 text-sm text-[var(--mist)]">
                    {[e.event_name, e.event_date && new Date(e.event_date).getFullYear()].filter(Boolean).join(', ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- BRANDS ---------- */}
      {brands.length > 0 && (
        <section className="pt-32">
          <p className="text-center font-mono text-xs uppercase tracking-[0.2em] text-[var(--mist)]">Trusted by</p>
          <div className="marquee mt-8 overflow-hidden" aria-label="Brands I've worked with">
            <div className="marquee-track items-center">
              {[...brands, ...brands, ...brands].map((b, i) => (
                <span key={`${b.id}-${i}`} className="mx-10 sm:mx-16 flex h-12 items-center opacity-70 hover:opacity-100 transition-opacity">
                  {b.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.logo_url} alt={b.name} className="h-10 w-auto max-w-[160px] object-contain brightness-0 invert" />
                  ) : (
                    <span className="font-display text-2xl font-bold text-white">{b.name}</span>
                  )}
                </span>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- RESOURCES ---------- */}
      {resources.length > 0 && (
        <section className="px-4 sm:px-6 pt-36">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="RESOURCES" title="Tools to help you" accent="start." href={m('/resources')} cta="All resources" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {resources.slice(0, 3).map((r) => (
                <div key={r.id}>
                  <Link href={m('/resources')} className="group block">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[20px] bg-[#0a0a0a]">
                      {r.image_url && <Image src={r.image_url} alt={r.title} fill sizes="(max-width: 768px) 100vw, 420px" className="object-cover" />}
                    </div>
                    <h3 className="mt-5 font-display text-xl font-bold text-white group-hover:text-[var(--red)] transition-colors">{r.title}</h3>
                    <p className="mt-1 text-sm text-[var(--mist)]">{r.is_free ? 'Free' : r.price || 'Paid'}</p>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Testimonials items={testimonials} />
    </>
  );
}
