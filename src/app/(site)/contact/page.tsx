import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PageHero } from '@/components/site/PageHero';
import { ContactForm } from '@/components/site/ContactForm';
import { fetchSiteSettings } from '@/lib/data/queries';
import { whatsAppTo } from '@/lib/brief';
import { m } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Book coaching, invite Aniekan Israel to speak, or start a design and build project.',
  alternates: { canonical: m('/contact') },
};

export default async function ContactPage() {
  const s = await fetchSiteSettings();
  const socials = [
    ['Instagram', s.instagram_url],
    ['TikTok', s.tiktok_url],
    ['YouTube', s.youtube_url],
    ['LinkedIn', s.linkedin_url],
    ['X', s.x_url],
  ].filter(([, v]) => v) as [string, string][];

  return (
    <>
      <PageHero
        eyebrow="CONTACT"
        title="Let's talk about what's"
        accent="next."
        intro="Coaching, a speaking invitation, a brand or a website — tell me what you need and I'll reply personally."
      />
      <section className="px-4 sm:px-6">
        <div className="mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-12 items-start">
          <Suspense fallback={<div className="glass rounded-[32px] min-h-[520px]" />}>
            <ContactForm whatsapp={s.whatsapp_number} />
          </Suspense>
          <dl className="divide-y divide-white/15 border-y border-white/15 lg:mt-2">
            <div className="py-6">
              <dt className="text-sm text-[var(--mist)]">Email</dt>
              <dd className="mt-1">
                <a href={`mailto:${s.email}`} className="text-lg text-white break-all hover:text-[var(--red)] transition-colors">
                  {s.email}
                </a>
              </dd>
            </div>
            <div className="py-6">
              <dt className="text-sm text-[var(--mist)]">WhatsApp</dt>
              <dd className="mt-1">
                <a href={whatsAppTo(s.whatsapp_number, 'Hi Aniekan, ')} target="_blank" rel="noopener noreferrer" className="text-lg text-white hover:text-[var(--red)] transition-colors">
                  {s.whatsapp_number}
                </a>
              </dd>
            </div>
            {socials.length > 0 && (
              <div className="py-6">
                <dt className="text-sm text-[var(--mist)]">Follow</dt>
                <dd className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                  {socials.map(([label, href]) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="text-white underline decoration-white/30 underline-offset-4 hover:decoration-white">
                      {label}
                    </a>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </section>
    </>
  );
}
