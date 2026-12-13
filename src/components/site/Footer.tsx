import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MonoLabel } from './MonoLabel';
import { Brand, type SiteBrand } from './Nav';
import { SWIFT, swiftWhatsApp } from '@/lib/swift';
import { PORTFOLIO_NAV, type NavLink } from '@/lib/nav';
import { fetchSiteSettings } from '@/lib/data/queries';
import { p } from '@/lib/links';

export async function Footer({
  links = [...PORTFOLIO_NAV, { href: p('/hire'), label: 'Start a project' }],
  cta = { href: p('/hire'), label: 'Start a project' },
  blurb = 'Brand design, websites and web apps — designed and built end to end.',
  brand = 'personal',
}: {
  links?: NavLink[];
  cta?: NavLink;
  blurb?: string;
  brand?: SiteBrand;
} = {}) {
  const settings = await fetchSiteSettings();

  const socials = [
    { label: 'GitHub', href: settings.github_url },
    { label: 'X', href: settings.x_url },
    { label: 'LinkedIn', href: settings.linkedin_url },
    { label: 'Instagram', href: settings.instagram_url },
    { label: 'TikTok', href: settings.tiktok_url },
    { label: 'YouTube', href: settings.youtube_url },
    { label: 'Facebook', href: settings.facebook_url },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="relative mt-auto px-4 sm:px-6 pb-6 pt-32">
      <div className="mx-auto max-w-[1280px]">
        {/* Closing statement */}
        <div className="reveal text-center pb-24">
          <MonoLabel className="text-[var(--mist)]">HAVE AN IDEA?</MonoLabel>
          <h2 className="mt-6 font-display text-[clamp(2.75rem,8vw,7.5rem)] font-bold leading-[0.95] tracking-tight text-white">
            Let&apos;s build something
            <br />
            people <span className="text-[var(--red)]">remember.</span>
          </h2>
          <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
            <Link href={cta.href} className="btn-primary">
              {cta.label} <ArrowUpRight className="w-4 h-4" />
            </Link>
            {brand === 'swift' && settings.whatsapp_number ? (
              <a href={swiftWhatsApp(settings.whatsapp_number)} target="_blank" rel="noopener noreferrer" className="btn-ghost">
                Chat us on WhatsApp
              </a>
            ) : (
              <a href={`mailto:${settings.email}`} className="btn-ghost">
                {settings.email}
              </a>
            )}
          </div>
        </div>

        <div className="glass rounded-[28px] p-8 sm:p-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            <div className="col-span-2 md:col-span-1">
              <Brand logoUrl={settings.logo_url} brand={brand} />
              <p className="mt-4 text-sm text-[var(--mist)] max-w-xs">
                {blurb}
              </p>
            </div>
            <div>
              <MonoLabel as="p" className="mb-4 text-[var(--mist)]">
                Navigate
              </MonoLabel>
              <ul className="space-y-2.5">
                {links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} className="text-sm text-white/75 hover:text-white transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <MonoLabel as="p" className="mb-4 text-[var(--mist)]">
                Contact
              </MonoLabel>
              <a href={`mailto:${settings.email}`} className="text-sm text-white/75 hover:text-white transition-colors break-all">
                {settings.email}
              </a>
              {brand === 'swift' && settings.whatsapp_number && (
                <a href={swiftWhatsApp(settings.whatsapp_number)} target="_blank" rel="noopener noreferrer" className="mt-2.5 block text-sm text-white/75 hover:text-white transition-colors">
                  WhatsApp ↗
                </a>
              )}
              {socials.length > 0 && (
                <ul className="mt-4 space-y-2.5">
                  {socials.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-sm text-white/75 hover:text-white transition-colors">
                        {s.label} ↗
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </div>
            <div>
              <MonoLabel as="p" className="mb-4 text-[var(--mist)]">
                Status
              </MonoLabel>
              <div className="flex items-center gap-2">
                <span className="pulse-dot" aria-hidden="true" />
                <span className="text-sm text-white">
                  {settings.availability_status === 'Available' ? 'Taking new projects' : settings.availability_status}
                </span>
              </div>
            </div>
          </div>
          <div className="mt-12 pt-6 border-t border-[var(--steel)] flex flex-wrap items-center justify-between gap-3">
            <MonoLabel className="text-[var(--mist)]">
              © {new Date().getFullYear()} {brand === 'swift' ? `${SWIFT.name.toUpperCase()} · FOUNDED BY ${SWIFT.founder.toUpperCase()}` : 'ANIEKAN ISRAEL'}
            </MonoLabel>
            <MonoLabel className="text-[var(--mist)]">LAGOS · WORLDWIDE</MonoLabel>
          </div>
        </div>
      </div>
    </footer>
  );
}
