import type { Metadata } from 'next';
import { JsonLd } from '@/components/site/JsonLd';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';
import Link from 'next/link';
import Image from 'next/image';
import { Clock } from 'lucide-react';
import { Reveal } from '@/components/site/Reveal';
import { PageHero } from '@/components/site/PageHero';
import { fetchCoachingOffers } from '@/lib/data/queries';
import { m, p } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Mindset Coaching',
  description: 'Mindset coaching with Aniekan Israel — break mental barriers, build confidence and take massive action toward your goals.',
  alternates: { canonical: m('/coaching') },
};

export default async function CoachingPage() {
  const offers = await fetchCoachingOffers();

  const jsonLd = graph(
    {
      '@type': 'Service',
      name: 'Mindset coaching with Aniekan Israel',
      serviceType: 'Mindset coaching',
      provider: { '@id': PERSON_ID },
      areaServed: 'Worldwide',
      url: absUrl(m('/coaching')),
      hasOfferCatalog: {
        '@type': 'OfferCatalog',
        name: 'Coaching offers',
        itemListElement: offers.map((o) => ({
          '@type': 'Offer',
          name: o.title,
          description: o.description ?? undefined,
          itemOffered: { '@type': 'Service', name: o.title, serviceType: o.offer_type },
          url: o.booking_url || absUrl(m('/contact?topic=Coaching')),
        })),
      },
    },
    breadcrumbLd([{ name: 'Home', href: m('/') }, { name: 'Coaching', href: m('/coaching') }])
  );
  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero
        eyebrow="MINDSET COACHING"
        title="Think bigger. Act"
        accent="faster."
        intro="Strategic coaching to help you break mental barriers, build lasting confidence and take massive action toward the life you want."
      />

      <section className="px-4 sm:px-6">
        <div className="mx-auto max-w-[1280px]">
          {offers.length === 0 ? (
            <Reveal className="border-t border-white/15 pt-10">
              <p className="font-display text-3xl sm:text-4xl font-bold text-white">New coaching programmes are on the way.</p>
              <p className="mt-4 text-[var(--mist)]">Want to start now? Book a 1:1 conversation.</p>
              <Link href={m('/contact?topic=Coaching')} className="btn-primary mt-8">
                Book a conversation
              </Link>
            </Reveal>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              {offers.map((o) => (
                <Reveal key={o.id} className="glass glass-hover flex flex-col overflow-hidden rounded-[32px]">
                  {o.image_url && (
                    <div className="relative aspect-[16/9]">
                      <Image src={o.image_url} alt={o.title} fill sizes="(max-width: 1024px) 100vw, 620px" className="object-cover" />
                    </div>
                  )}
                  <div className="flex flex-1 flex-col p-8 sm:p-10">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-[var(--red)] px-3 py-1 text-xs font-semibold text-[var(--on-red)]">{o.offer_type}</span>
                      {o.duration && (
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1 text-xs text-white/80">
                          <Clock className="w-3.5 h-3.5" /> {o.duration}
                        </span>
                      )}
                    </div>
                    <h2 className="mt-6 font-display text-3xl sm:text-4xl font-bold tracking-tight text-white">{o.title}</h2>
                    {o.description && <p className="mt-4 text-[var(--mist)] leading-relaxed whitespace-pre-line flex-1">{o.description}</p>}
                    <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
                      {o.price && <p className="font-display text-3xl font-bold text-white">{o.price}</p>}
                      <a
                        href={o.booking_url || m(`/contact?topic=Coaching`)}
                        target={o.booking_url ? '_blank' : undefined}
                        rel={o.booking_url ? 'noopener noreferrer' : undefined}
                        className="btn-primary"
                      >
                        Book now
                      </a>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Skills courses live on the portfolio */}
      <section className="px-4 sm:px-6 pt-28">
        <div className="mx-auto max-w-[1280px]">
          <Reveal>
            <Link href={p('/courses')} className="group grid grid-cols-1 md:grid-cols-[1fr_auto] items-center gap-6 border-t border-white/15 pt-10">
              <div>
                <p className="text-[var(--mist)]">Want a skill, not just a mindset?</p>
                <p className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white group-hover:text-[var(--red)] transition-colors">
                  Learn web development, design, content and video.
                </p>
              </div>
              <span className="btn-ghost">
                See the courses
              </span>
            </Link>
          </Reveal>
        </div>
      </section>
    </>
  );
}
