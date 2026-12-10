import type { Metadata } from 'next';
import { JsonLd } from '@/components/site/JsonLd';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight, CalendarDays, MapPin } from 'lucide-react';
import { Reveal } from '@/components/site/Reveal';
import { PageHero } from '@/components/site/PageHero';
import { SectionHead } from '@/components/site/SectionHead';
import { fetchSpeakingEvents } from '@/lib/data/queries';
import type { SpeakingEvent } from '@/types';
import { m } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Speaking',
  description: 'Talks and workshops by Aniekan Israel on mindset, personal development and building profitable skills.',
  alternates: { canonical: m('/speaking') },
};

const fmt = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

export default async function SpeakingPage() {
  const events = await fetchSpeakingEvents();
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = events.filter((e) => e.event_date && e.event_date >= today).sort((a, b) => a.event_date!.localeCompare(b.event_date!));
  const past = events.filter((e) => !upcoming.includes(e));

  const jsonLd = graph(
    {
      '@type': 'ItemList',
      name: 'Talks and events by Aniekan Israel',
      itemListElement: events
        .filter((e) => e.event_date)
        .map((e, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          item: {
            '@type': 'Event',
            name: e.event_name ? `${e.title} — ${e.event_name}` : e.title,
            startDate: e.event_date,
            description: e.description ?? undefined,
            image: e.image_url ? absUrl(e.image_url) : undefined,
            eventAttendanceMode: /online|virtual|zoom/i.test(e.location ?? '')
              ? 'https://schema.org/OnlineEventAttendanceMode'
              : 'https://schema.org/OfflineEventAttendanceMode',
            location: /online|virtual|zoom/i.test(e.location ?? '')
              ? { '@type': 'VirtualLocation', url: e.registration_url || absUrl(m('/speaking')) }
              : { '@type': 'Place', name: e.location || e.event_name || 'TBA', address: e.location || undefined },
            performer: { '@id': PERSON_ID },
            organizer: e.event_name ? { '@type': 'Organization', name: e.event_name } : undefined,
            url: e.registration_url || absUrl(m('/speaking')),
          },
        })),
    },
    breadcrumbLd([{ name: 'Home', href: m('/') }, { name: 'Speaking', href: m('/speaking') }])
  );
  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        eyebrow="SPEAKING"
        title="Talks that move people to"
        accent="act."
        intro="Keynotes, panels and workshops on mindset, personal development and building profitable skills — for conferences, campuses, churches and teams."
      >
        <Link href={m('/contact?topic=Speaking')} className="btn-primary mt-10">
          Book me to speak <ArrowUpRight className="w-4 h-4" />
        </Link>
      </PageHero>

      {upcoming.length > 0 && (
        <section className="px-4 sm:px-6">
          <div className="mx-auto max-w-[1280px]">
            <SectionHead eyebrow="UPCOMING" title="Where I'll be" accent="next." />
            <div className="grid grid-cols-1 gap-5">
              {upcoming.map((e) => (
                <EventCard key={e.id} e={e} wide />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`px-4 sm:px-6 ${upcoming.length ? 'pt-32' : ''}`}>
        <div className="mx-auto max-w-[1280px]">
          {past.length > 0 ? (
            <>
              <SectionHead eyebrow="PAST TALKS" title="Where I've" accent="spoken." />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {past.map((e) => (
                  <EventCard key={e.id} e={e} />
                ))}
              </div>
            </>
          ) : (
            upcoming.length === 0 && (
              <Reveal className="glass rounded-[32px] p-10 sm:p-16 text-center">
                <p className="font-display text-3xl font-bold text-white">Talks will be listed here soon.</p>
                <p className="mt-3 text-[var(--mist)]">Planning an event? I&apos;d love to hear about it.</p>
              </Reveal>
            )
          )}
        </div>
      </section>
    </>
  );
}

function EventCard({ e, wide }: { e: SpeakingEvent; wide?: boolean }) {
  return (
    <Reveal className={`glass glass-hover overflow-hidden rounded-[32px] ${wide ? 'grid grid-cols-1 md:grid-cols-[1.1fr_1fr]' : ''}`}>
      <div className={`relative bg-[#0a0a0a] ${wide ? 'aspect-[16/10] md:aspect-auto md:min-h-[340px]' : 'aspect-[16/10]'}`}>
        {e.image_url ? (
          <Image src={e.image_url} alt={e.title} fill sizes="(max-width: 768px) 100vw, 640px" className="object-cover" />
        ) : (
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_30%,rgba(255,0,0,0.25),transparent_60%)]" />
        )}
      </div>
      <div className="p-8 sm:p-10">
        <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-[var(--mist)]">
          {e.event_date && (
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="w-4 h-4 text-[var(--red)]" /> {fmt(e.event_date)}
            </span>
          )}
          {e.location && (
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="w-4 h-4 text-[var(--red)]" /> {e.location}
            </span>
          )}
        </div>
        {e.event_name && <p className="mt-4 font-mono text-xs uppercase tracking-[0.16em] text-white/60">{e.event_name}</p>}
        <h3 className="mt-2 font-display text-2xl sm:text-3xl font-bold tracking-tight text-white">{e.title}</h3>
        {e.description && <p className="mt-3 text-[var(--mist)] leading-relaxed whitespace-pre-line">{e.description}</p>}
        {e.registration_url && (
          <a href={e.registration_url} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-6">
            Register <ArrowUpRight className="w-4 h-4" />
          </a>
        )}
      </div>
    </Reveal>
  );
}
