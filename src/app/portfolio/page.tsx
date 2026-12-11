import type { Metadata } from 'next';
import { JsonLd } from '@/components/site/JsonLd';
import { PERSON_ID, absUrl, breadcrumbLd, graph, socialProfiles } from '@/lib/seo';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { MonoLabel } from '@/components/site/MonoLabel';
import { Reveal } from '@/components/site/Reveal';
import { Showcase } from '@/components/site/Showcase';
import { Testimonials } from '@/components/site/Testimonials';
import { SectionHead } from '@/components/site/SectionHead';
import { SERVICES } from '@/lib/data/services';
import { showcaseImages } from '@/lib/showcase';
import { p } from '@/lib/links';
import {
  fetchFeaturedProjects,
  fetchFeaturedDesigns,
  fetchSiteSettings,
  fetchTestimonials,
} from '@/lib/data/queries';

export const revalidate = 60;

export const metadata: Metadata = {
  title: { absolute: 'Aniekan Israel — Brand Designer & Web Developer (Portfolio)' },
  description:
    'Portfolio of Aniekan Israel, brand designer and full-stack web developer in Lagos, Nigeria: brand identities, websites, online stores and web apps for businesses worldwide.',
  alternates: { canonical: p('/') },
};

const MARQUEE = ['Brand identity', 'Websites', 'Online stores', 'Web apps', 'AI products', 'Design systems', 'Content'];

export default async function PortfolioHome() {
  const [settings, featured, featuredDesigns, testimonials] = await Promise.all([
    fetchSiteSettings(),
    fetchFeaturedProjects(),
    fetchFeaturedDesigns(4),
    fetchTestimonials(),
  ]);

  const headWords = settings.hero_headline.trim().split(' ');
  const headLast = headWords.length > 1 ? headWords.pop() : '';
  const headLead = headWords.join(' ');
  const jsonLd = graph(
    {
      '@type': 'ProfessionalService',
      '@id': `${absUrl(p('/'))}#service`,
      name: 'Aniekan Israel — Brand Design & Web Development',
      url: absUrl(p('/')),
      image: absUrl('/photos/aniekan-black-tee.webp'),
      description: settings.hero_subline,
      founder: { '@id': PERSON_ID },
      provider: { '@id': PERSON_ID },
      areaServed: ['Nigeria', 'United Kingdom', 'United States', 'Worldwide'],
      address: { '@type': 'PostalAddress', addressLocality: 'Lagos', addressCountry: 'NG' },
      email: `mailto:${settings.email}`,
      knowsAbout: ['Brand identity', 'Websites', 'Online stores', 'Web apps', 'AI products', 'Design systems'],
      sameAs: socialProfiles(settings),
    },
    breadcrumbLd([{ name: 'Portfolio', href: p('/') }])
  );
  const stats = [
    { label: 'Products shipped', value: settings.stats.products_shipped },
    { label: 'Years building', value: settings.stats.years_building },
    { label: 'Disciplines: design, web, AI', value: settings.stats.stack_depth },
    { label: 'Response time', value: settings.stats.response_time },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />

      {/* ---------- HERO ---------- */}
      <section className="relative px-4 sm:px-6 pt-32 sm:pt-36 pb-20">
        <div className="mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-[1.55fr_1fr] gap-14 lg:gap-12 items-center">
          <div>
            <MonoLabel className="text-[var(--mist)]">
              <span className="pulse-dot inline-block align-middle mr-2" /> {settings.availability_status === 'Available' ? 'TAKING NEW PROJECTS' : settings.availability_status.toUpperCase()} — LAGOS / WORLDWIDE
            </MonoLabel>
            <h1 className="mt-7 font-display text-[clamp(3rem,6.4vw,6.25rem)] font-bold leading-[0.93] tracking-[-0.045em] text-white">
              {headLead} {headLast && <span className="text-[var(--red)]">{headLast}</span>}
            </h1>
            <p className="mt-8 text-lg sm:text-xl text-[var(--mist)] leading-relaxed max-w-xl">{settings.hero_subline}</p>
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <Link href={p('/hire')} className="btn-primary">
                Start your project <ArrowUpRight className="w-4 h-4" />
              </Link>
              <Link href={p('/work')} className="btn-ghost">
                See the work <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[430px]">
            <div className="absolute -inset-6 rounded-[44px] bg-[radial-gradient(circle_at_30%_20%,rgba(255,0,0,0.35),transparent_65%)] blur-2xl" aria-hidden="true" />
            <div className="relative aspect-[4/5] overflow-hidden rounded-[36px] border border-[var(--glass-border)]">
              <Image
                src="/photos/aniekan-black-tee.webp"
                alt="Aniekan Israel"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 430px"
                className="object-cover"
              />
            </div>
            <div className="glass !bg-[#000]/70 float-y absolute -left-4 sm:-left-10 bottom-10 rounded-2xl px-5 py-4">
              <p className="font-display text-3xl font-bold text-white">{settings.stats.products_shipped}</p>
              <p className="text-xs text-[var(--mist)]">products shipped</p>
            </div>
            <div className="glass !bg-[#000]/70 float-y absolute -right-3 sm:-right-8 top-10 rounded-2xl px-5 py-4" style={{ animationDelay: '-3s' }}>
              <p className="text-sm text-white font-semibold">Design + code</p>
              <p className="text-xs text-[var(--mist)]">one person, end to end</p>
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
          <SectionHead eyebrow="WHAT I DO" title="Everything your brand needs" accent="online." href={p('/services')} cta="All services" />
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
    </>
  );
}
