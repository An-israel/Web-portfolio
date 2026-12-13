import type { Metadata } from 'next';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight, MessageCircle } from 'lucide-react';
import { JsonLd } from '@/components/site/JsonLd';
import { MonoLabel } from '@/components/site/MonoLabel';
import { Reveal } from '@/components/site/Reveal';
import { Showcase } from '@/components/site/Showcase';
import { Testimonials } from '@/components/site/Testimonials';
import { SectionHead } from '@/components/site/SectionHead';
import { SwiftMark } from '@/components/site/SwiftLogo';
import { PERSON_ID, absUrl, breadcrumbLd, graph, socialProfiles } from '@/lib/seo';
import { SERVICES } from '@/lib/data/services';
import { parseStats } from '@/lib/data/site';
import { showcaseImages } from '@/lib/showcase';
import { m, p } from '@/lib/links';
import { SWIFT, swiftWhatsApp } from '@/lib/swift';
import {
  fetchAllProjects,
  fetchBooks,
  fetchFeaturedProjects,
  fetchFeaturedDesigns,
  fetchSiteSettings,
  fetchTestimonials,
} from '@/lib/data/queries';

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: `${SWIFT.name} — Websites in 24 Hours, Brand Design & Ads` },
  description: `${SWIFT.description} Based in Lagos, working worldwide. Founded by ${SWIFT.founder}.`,
  alternates: { canonical: p('/') },
};

const MARQUEE = ['Websites in 24 hours', 'Brand identity', 'Logos', 'Social media design', 'Ads that sell', 'Online stores', 'Web apps'];

/** The 24-hour website process. Bigger builds get their own timeline. */
const STEPS = [
  { hour: 'Hour 0', title: 'Brief', text: 'Send your logo, photos and what you sell. A short brief or a WhatsApp chat is enough.' },
  { hour: 'Hours 1–8', title: 'Design', text: 'We design your pages around one goal: turning visitors into customers.' },
  { hour: 'Hours 8–20', title: 'Build', text: 'Built fast, mobile-first and Google-ready, with your WhatsApp button wired in.' },
  { hour: 'Hour 24', title: 'Live', text: 'Your domain is connected and your site is live. You get a walkthrough on managing it.' },
];

export default async function PortfolioHome() {
  const [settings, featured, featuredDesigns, testimonials, projects, books] = await Promise.all([
    fetchSiteSettings(),
    fetchFeaturedProjects(),
    fetchFeaturedDesigns(4),
    fetchTestimonials(),
    fetchAllProjects(),
    fetchBooks(),
  ]);

  const wa = settings.whatsapp_number ? swiftWhatsApp(settings.whatsapp_number) : p('/hire');
  const headWords = settings.hero_headline.trim().split(' ');
  const headLast = headWords.length > 1 ? headWords.pop() : '';
  const headLead = headWords.join(' ');
  const heroProject = featured.find((x) => x.cover_image_url);
  const heroShot = heroProject?.cover_image_url ?? null;
  const heroHost = heroProject?.live_url ? heroProject.live_url.replace(/^https?:\/\//, '').replace(/\/.*$/, '') : 'yourbusiness.com';
  const founderStats = parseStats(settings.me_stats).slice(0, 4);
  const book = books[0];

  const jsonLd = graph(
    {
      '@type': 'ProfessionalService',
      '@id': `${absUrl(p('/'))}#org`,
      name: SWIFT.name,
      slogan: SWIFT.tagline,
      url: absUrl(p('/')),
      logo: absUrl('/brand/swiftcreator-mark.png'),
      image: absUrl('/brand/swiftcreator-mark.png'),
      description: SWIFT.description,
      founder: { '@id': PERSON_ID },
      areaServed: ['Nigeria', 'United Kingdom', 'United States', 'Worldwide'],
      address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
      email: `mailto:${settings.email}`,
      ...(settings.whatsapp_number ? { telephone: settings.whatsapp_number } : {}),
      knowsAbout: ['Websites', 'Brand identity', 'Logo design', 'Social media design', 'Online advertising', 'Online stores', 'Web apps'],
      sameAs: socialProfiles(settings),
    },
    breadcrumbLd([{ name: SWIFT.name, href: p('/') }])
  );
  const stats = [
    { label: 'Products shipped', value: settings.stats.products_shipped },
    { label: 'Years building', value: settings.stats.years_building },
    { label: 'Hours to a live website', value: '24' },
    { label: 'Response time', value: settings.stats.response_time },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* ---------- HERO ---------- */}
      <section className="relative px-4 sm:px-6 pt-32 sm:pt-36 pb-20">
        <div className="mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-[1.3fr_1fr] gap-14 lg:gap-12 items-center">
          <div>
            <MonoLabel className="text-[var(--mist)]">
              <span className="pulse-dot inline-block align-middle mr-2" />{' '}
              {settings.availability_status === 'Available' ? 'TAKING NEW PROJECTS' : settings.availability_status.toUpperCase()} — LAGOS / WORLDWIDE
            </MonoLabel>
            <h1 className="mt-7 font-display text-[clamp(3rem,6.4vw,6.25rem)] font-bold leading-[0.93] tracking-[-0.045em] text-white">
              {headLead} {headLast && <span className="text-[var(--red)]">{headLast}</span>}
            </h1>
            <p className="mt-8 text-lg sm:text-xl text-[var(--mist)] leading-relaxed max-w-xl">{settings.hero_subline}</p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <MessageCircle className="w-4 h-4" /> Chat us on WhatsApp
              </a>
              <Link href={p('/hire')} className="btn-ghost">
                Start a project <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
            <Link href={p('/work')} className="mt-6 inline-flex items-center gap-2 text-sm text-white/70 hover:text-white transition-colors">
              See our work <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* A real site we built, in a browser frame, with the 24-hour promise */}
          <div className="relative mx-auto w-full max-w-[520px]">
            <div className="absolute -inset-8 rounded-[48px] bg-[radial-gradient(circle_at_70%_20%,rgba(var(--red-rgb),0.35),transparent_65%)] blur-2xl" aria-hidden="true" />
            <div className="relative overflow-hidden rounded-[24px] border border-[var(--glass-border)] bg-[#0b0b0b] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]">
              <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
                <span className="h-2.5 w-2.5 rounded-full bg-[var(--red)]" />
                <span className="ml-3 truncate rounded-full bg-white/[0.06] px-3 py-1 font-mono text-[11px] text-white/50">{heroHost}</span>
              </div>
              <div className="relative aspect-[16/11]">
                {heroShot ? (
                  <Image src={heroShot} alt={heroProject ? `${heroProject.title}, a client website built by SwiftCreator` : 'A client website built by SwiftCreator'} fill priority sizes="(max-width: 1024px) 90vw, 520px" className="object-cover object-top" />
                ) : (
                  <div className="absolute inset-0 grid place-items-center bg-[radial-gradient(circle_at_50%_30%,rgba(var(--red-rgb),0.25),transparent_60%)]">
                    <SwiftMark className="h-28 w-28" />
                  </div>
                )}
              </div>
            </div>
            <div className="glass !bg-[#000]/75 float-y absolute -left-4 sm:-left-10 bottom-8 rounded-2xl px-5 py-4">
              <p className="font-mono text-2xl font-bold tracking-tight text-[var(--red)]">24:00:00</p>
              <p className="text-xs text-[var(--mist)]">from brief to live website</p>
            </div>
            <div className="glass !bg-[#000]/75 float-y absolute -right-3 sm:-right-8 -top-5 rounded-2xl px-5 py-4" style={{ animationDelay: '-3s' }}>
              <p className="font-display text-3xl font-bold text-white">{settings.stats.products_shipped}</p>
              <p className="text-xs text-[var(--mist)]">products shipped</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- MARQUEE ---------- */}
      <div className="marquee overflow-hidden border-y border-[var(--steel)] py-6 select-none" aria-hidden="true">
        <div className="marquee-track">
          {[...MARQUEE, ...MARQUEE].map((w, i) => (
            <span key={i} className="flex items-center font-display text-3xl sm:text-5xl font-bold tracking-tight text-white/90 px-6 sm:px-10">
              {w}
              <span className="ml-12 sm:ml-20 text-[var(--red)] text-2xl">✦</span>
            </span>
          ))}
        </div>
      </div>

      {/* ---------- 24 HOURS ---------- */}
      <section className="px-4 sm:px-6 pt-32">
        <div className="mx-auto max-w-[1280px]">
          <SectionHead eyebrow="HOW IT WORKS" title="From brief to live in" accent="24 hours." />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map((s, i) => (
              <Reveal key={s.title} delay={i * 80}>
                <div className="glass relative h-full overflow-hidden rounded-[28px] p-8">
                  <span className="font-mono text-xs tracking-[0.2em] text-[var(--red)]">{s.hour.toUpperCase()}</span>
                  <h3 className="mt-8 font-display text-3xl font-bold tracking-tight text-white">{s.title}</h3>
                  <p className="mt-3 text-[var(--mist)] leading-relaxed">{s.text}</p>
                  <span className="absolute -bottom-6 right-4 font-display text-[7rem] font-extrabold leading-none text-white/[0.04]" aria-hidden="true">
                    {i + 1}
                  </span>
                </div>
              </Reveal>
            ))}
          </div>
          <p className="mt-6 text-sm text-[var(--mist)]">
            The 24-hour clock starts when we have your content. Online stores and web apps get their own clear timeline before we start.
          </p>
        </div>
      </section>

      {/* ---------- FEATURED WORK ---------- */}
      {featured.length > 0 && (
        <section className="px-4 sm:px-6 pt-32">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="SELECTED WORK" title="Built for real" accent="businesses." href={p('/work')} cta="All work" />
            <Showcase
              items={featured.map((x) => ({
                key: x.id,
                href: p(`/work/${x.slug}`),
                title: x.title,
                eyebrow: `${x.category}${x.year ? ` · ${x.year}` : ''}`,
                summary: x.one_liner,
                images: showcaseImages(x.cover_image_url, x.gallery_urls),
                tags: x.stack,
              }))}
            />
          </div>
        </section>
      )}

      {/* ---------- SERVICES ---------- */}
      <section className="px-4 sm:px-6 pt-36">
        <div className="mx-auto max-w-[1280px]">
          <SectionHead eyebrow="WHAT WE DO" title="Everything your business needs" accent="online." href={p('/services')} cta="All services" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SERVICES.map((s, i) => (
              <Reveal key={s.key}>
                <Link href={p(`/hire?service=${s.key}`)} className="glass glass-hover group flex h-full flex-col rounded-[28px] p-8 sm:p-9">
                  <div className="flex items-start justify-between">
                    <span className="font-mono text-xs tracking-[0.2em] text-[var(--red)]">{String(i + 1).padStart(2, '0')}</span>
                    {s.monthly && <MonoLabel className="text-[var(--mist)]">MONTHLY</MonoLabel>}
                  </div>
                  <h3 className="mt-10 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">{s.title}</h3>
                  <p className="mt-3 text-[var(--mist)] leading-relaxed flex-1">{s.summary}</p>
                  <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-white group-hover:text-[var(--red)] transition-colors">
                    Start this project <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- FEATURED DESIGNS ---------- */}
      {featuredDesigns.length > 0 && (
        <section className="px-4 sm:px-6 pt-36">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="DESIGN WORK" title="The craft, up" accent="close." href={p('/designs')} cta="All designs" />
            <Showcase
              items={featuredDesigns.map((d) => ({
                key: d.id,
                href: p(`/designs/${d.slug}`),
                title: d.title,
                eyebrow: [d.category, d.client, d.year].filter(Boolean).join(' · '),
                summary: d.summary,
                images: showcaseImages(d.cover_image_url, d.gallery_urls),
                tags: d.tools,
              }))}
            />
          </div>
        </section>
      )}

      <Testimonials items={testimonials} label="KIND WORDS" />

      {/* ---------- STATS + APPROACH ---------- */}
      <section className="px-4 sm:px-6 pt-36">
        <div className="mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-6">
          <Reveal className="glass rounded-[28px] p-8 sm:p-10 grid grid-cols-2 gap-8">
            {stats.filter((s) => s.value?.trim()).map((s) => (
              <div key={s.label}>
                <p className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">{s.value}</p>
                <p className="mt-2 text-sm text-[var(--mist)]">{s.label}</p>
              </div>
            ))}
          </Reveal>
          <Reveal className="glass rounded-[28px] p-8 sm:p-10">
            <MonoLabel className="text-[var(--mist)]">
              <span className="text-[var(--red)]">●</span> THE APPROACH
            </MonoLabel>
            <p className="mt-6 font-display text-2xl sm:text-[2rem] font-semibold leading-snug tracking-tight text-white whitespace-pre-line">
              {settings.home_approach}
            </p>
          </Reveal>
        </div>
      </section>

      {/* ---------- FOUNDER ---------- */}
      <section id="founder" className="scroll-mt-28 px-4 sm:px-6 pt-36">
        <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-center gap-12 overflow-hidden rounded-[40px] border border-white/10 bg-[radial-gradient(circle_at_85%_20%,rgba(var(--red-rgb),0.16),transparent_60%)] p-8 sm:p-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16 lg:p-16">
          <Reveal className="relative mx-auto w-full max-w-[380px]">
            <div className="relative aspect-[4/5] overflow-hidden rounded-[32px] border border-[var(--glass-border)]">
              <Image src="/photos/aniekan-black-tee.webp" alt={`${SWIFT.founder}, founder of ${SWIFT.name}`} fill sizes="(max-width: 1024px) 80vw, 380px" className="object-cover" />
            </div>
            <span className="glass !bg-[#000]/75 absolute -bottom-4 left-6 rounded-full px-4 py-2 text-xs font-semibold text-white">
              <span className="text-[var(--red)]">●</span> Founder &amp; lead designer
            </span>
          </Reveal>
          <Reveal>
            <MonoLabel className="text-[var(--red)]">THE FOUNDER</MonoLabel>
            <h2 className="mt-4 font-display text-[clamp(2.25rem,4.5vw,3.75rem)] font-bold leading-[1.02] tracking-tight text-white">
              Founded by {SWIFT.founder}.
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-[var(--mist)]">
              Aniekan started designing on a phone in Nigeria and taught himself every craft by shipping real things: first design, then
              full-stack engineering. Today he leads SwiftCreator and personally oversees every project — the strategy, the design and the
              engineering underneath — so nothing falls between a designer, a developer and an agency.
            </p>
            {founderStats.length > 0 && (
              <dl className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
                {founderStats.map(([value, label]) => (
                  <div key={label}>
                    <dt className="font-display text-3xl font-bold text-white">{value}</dt>
                    <dd className="mt-1 text-xs text-[var(--mist)]">{label}</dd>
                  </div>
                ))}
              </dl>
            )}
            <ul className="mt-8 space-y-2.5 text-[15px] text-white/80">
              {projects.length > 0 && (
                <li>
                  <span className="text-[var(--red)]">✦</span> Built {projects.slice(0, 5).map((x) => x.title).join(', ')}
                  {projects.length > 5 ? ' and more' : ''}.
                </li>
              )}
              {book && (
                <li>
                  <span className="text-[var(--red)]">✦</span> Author of{' '}
                  <Link href={m(`/books/${book.slug}`)} className="underline underline-offset-4 hover:text-white">
                    {book.title}
                  </Link>
                  .
                </li>
              )}
              <li>
                <span className="text-[var(--red)]">✦</span> Speaker and mindset coach for young builders across Nigeria.
              </li>
            </ul>
            <a href={m('/about')} className="mt-9 inline-flex items-center gap-2 text-sm font-semibold text-white hover:text-[var(--red)] transition-colors">
              Meet Aniekan at anyisrael.com <ArrowUpRight className="w-4 h-4" />
            </a>
          </Reveal>
        </div>
      </section>
    </>
  );
}
