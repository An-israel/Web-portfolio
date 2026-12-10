import type { Metadata } from 'next';
import { JsonLd } from '@/components/site/JsonLd';
import { absUrl, breadcrumbLd, graph, personLd } from '@/lib/seo';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { MonoLabel } from '@/components/site/MonoLabel';
import { Reveal } from '@/components/site/Reveal';
import { PageHero } from '@/components/site/PageHero';
import { SectionHead } from '@/components/site/SectionHead';
import { fetchSiteSettings } from '@/lib/data/queries';
import { parsePipeLines, parseStats, parseToolbox } from '@/lib/data/site';
import { m, p } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'About',
  description: 'Aniekan Israel — designer, full-stack engineer, mindset coach and speaker. The story, the values and the journey.',
  alternates: { canonical: m('/about') },
};

export default async function AboutPage() {
  const s = await fetchSiteSettings();
  const story = s.about_story.split('\n').filter((x) => x.trim());
  const values = parsePipeLines(s.me_values);
  const principles = parsePipeLines(s.about_principles);
  const toolbox = parseToolbox(s.about_toolbox);
  const timeline = parsePipeLines(s.about_timeline);
  const stats = parseStats(s.me_stats);
  const words = s.about_headline.trim().split(' ');
  const accent = words.length > 1 ? words.pop() : '';

  const jsonLd = graph(
    { '@type': 'ProfilePage', url: absUrl(m('/about')), name: 'About Aniekan Israel', mainEntity: personLd(s) },
    breadcrumbLd([{ name: 'Home', href: m('/') }, { name: 'About', href: m('/about') }])
  );
  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero eyebrow="ABOUT ME" title={words.join(' ')} accent={accent} intro={s.about_intro} />

      {/* Story */}
      <section className="px-4 sm:px-6">
        <div className="mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-[1fr_1.15fr] gap-12 lg:gap-20 items-start">
          <div className="lg:sticky lg:top-28 grid grid-cols-2 gap-4">
            <Reveal className="relative col-span-2 aspect-[4/5] overflow-hidden rounded-[40px] border border-[var(--glass-border)]">
              <Image
                src={s.profile_image_url || s.me_about_photo || '/photos/aniekan-glasses-desk.webp'}
                alt="Aniekan Israel"
                fill
                priority
                sizes="(max-width: 1024px) 90vw, 560px"
                className="object-cover"
              />
            </Reveal>
          </div>
          <div>
            <div className="space-y-6">
              {story.map((para, i) => (
                <Reveal key={i}>
                  <p className={i === 0 ? 'font-display text-2xl sm:text-3xl font-semibold leading-snug text-white' : 'text-lg text-white/70 leading-relaxed'}>
                    {para}
                  </p>
                </Reveal>
              ))}
            </div>
            <Reveal className="mt-12 glass rounded-[28px] p-8">
              <p className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">“{s.me_quote}”</p>
              <p className="mt-3 text-sm text-[var(--mist)]">— the line I live by</p>
            </Reveal>
            <Reveal className="mt-6 grid grid-cols-2 gap-4">
              {stats.map(([value, label]) => (
                <div key={label} className="glass rounded-2xl p-5">
                  <p className="font-display text-3xl sm:text-4xl font-bold text-white">{value}</p>
                  <p className="mt-1 text-sm text-[var(--mist)]">{label}</p>
                </div>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Values */}
      {values.length > 0 && (
        <section className="px-4 sm:px-6 pt-36">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="CORE VALUES" title="What I stand" accent="on." />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {values.map(([title, body], i) => (
                <Reveal key={title} className="glass glass-hover rounded-[28px] p-8 sm:p-10 min-h-[260px] flex flex-col">
                  <span className="font-mono text-xs tracking-[0.2em] text-[var(--red)]">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="mt-auto pt-12 font-display text-3xl font-bold tracking-tight text-white">{title}</h3>
                  <p className="mt-3 text-[var(--mist)] leading-relaxed">{body}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How I work + toolbox */}
      {(principles.length > 0 || toolbox.length > 0) && (
        <section className="px-4 sm:px-6 pt-36">
          <div className="mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-2 gap-5">
            {principles.length > 0 && (
              <Reveal className="glass rounded-[32px] p-8 sm:p-12">
                <MonoLabel className="text-[var(--red)]">HOW I WORK</MonoLabel>
                <div className="mt-8 space-y-8">
                  {principles.map(([title, body]) => (
                    <div key={title}>
                      <h3 className="font-display text-2xl font-bold text-white">{title}</h3>
                      <p className="mt-2 text-[var(--mist)] leading-relaxed">{body}</p>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}
            {toolbox.length > 0 && (
              <Reveal className="glass rounded-[32px] p-8 sm:p-12">
                <MonoLabel className="text-[var(--red)]">TOOLBOX</MonoLabel>
                <div className="mt-8 space-y-7">
                  {toolbox.map((t) => (
                    <div key={t.group}>
                      <p className="font-display text-lg font-bold text-white">{t.group}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {t.items.map((item) => (
                          <span key={item} className="rounded-full border border-white/20 px-3.5 py-1.5 text-sm text-white/80">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Reveal>
            )}
          </div>
        </section>
      )}

      {/* Timeline */}
      {timeline.length > 0 && (
        <section className="px-4 sm:px-6 pt-36">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="THE JOURNEY" title="How I got" accent="here." />
            <div className="relative">
              <div className="absolute left-[7px] sm:left-1/2 top-2 bottom-2 w-px bg-white/15" aria-hidden="true" />
              <div className="space-y-10">
                {timeline.map(([year, milestone], i) => (
                  <Reveal key={`${year}-${i}`} className={`relative grid grid-cols-1 sm:grid-cols-2 gap-4 pl-10 sm:pl-0`}>
                    <span className="absolute left-0 sm:left-1/2 top-3 h-[15px] w-[15px] sm:-translate-x-1/2 rounded-full border-2 border-[var(--red)] bg-black" aria-hidden="true" />
                    <div className={i % 2 ? 'sm:col-start-2 sm:pl-14' : 'sm:pr-14 sm:text-right'}>
                      <p className="font-display text-5xl sm:text-6xl font-bold tracking-tight text-white/90">{year}</p>
                      <p className="mt-2 text-lg text-[var(--mist)]">{milestone}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="px-4 sm:px-6 pt-36">
        <div className="mx-auto max-w-[1280px] grid grid-cols-1 md:grid-cols-2 gap-5">
          <Reveal>
            <Link href={p('/')} className="glass glass-hover group block rounded-[32px] p-10 sm:p-12">
              <MonoLabel className="text-[var(--mist)]">THE WORK</MonoLabel>
              <p className="mt-4 font-display text-4xl font-bold tracking-tight text-white group-hover:text-[var(--red)] transition-colors">See my portfolio ↗</p>
            </Link>
          </Reveal>
          <Reveal>
            <Link href={m('/contact')} className="glass glass-hover group block rounded-[32px] p-10 sm:p-12">
              <MonoLabel className="text-[var(--mist)]">LET&apos;S TALK</MonoLabel>
              <p className="mt-4 inline-flex items-center gap-3 font-display text-4xl font-bold tracking-tight text-white group-hover:text-[var(--red)] transition-colors">
                Work with me <ArrowUpRight className="w-8 h-8" />
              </p>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
