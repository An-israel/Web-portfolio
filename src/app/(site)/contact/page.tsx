import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Mail, MessageCircle } from 'lucide-react';
import { MonoLabel } from '@/components/site/MonoLabel';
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
        <div className="mx-auto max-w-[1280px] grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-5 items-start">
          <Suspense fallback={<div className="glass rounded-[32px] min-h-[520px]" />}>
            <ContactForm whatsapp={s.whatsapp_number} />
          </Suspense>
          <div className="space-y-5">
            <a href={`mailto:${s.email}`} className="glass glass-hover block rounded-[28px] p-8">
              <Mail className="w-6 h-6 text-[var(--red)]" />
              <MonoLabel className="mt-6 block text-[var(--mist)]">EMAIL</MonoLabel>
              <p className="mt-1 text-lg text-white break-all">{s.email}</p>
            </a>
            <a
              href={whatsAppTo(s.whatsapp_number, 'Hi Aniekan, ')}
              target="_blank"
              rel="noopener noreferrer"
              className="glass glass-hover block rounded-[28px] p-8"
            >
              <MessageCircle className="w-6 h-6 text-[var(--red)]" />
              <MonoLabel className="mt-6 block text-[var(--mist)]">WHATSAPP</MonoLabel>
              <p className="mt-1 text-lg text-white">{s.whatsapp_number}</p>
            </a>
            {socials.length > 0 && (
              <div className="glass rounded-[28px] p-8">
                <MonoLabel className="text-[var(--mist)]">FOLLOW</MonoLabel>
                <div className="mt-4 flex flex-wrap gap-2">
                  {socials.map(([label, href]) => (
                    <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="rounded-full border border-white/20 px-4 py-2 text-sm text-white hover:border-white">
                      {label} ↗
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
