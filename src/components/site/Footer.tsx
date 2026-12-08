import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { MonoLabel } from './MonoLabel';
import { Brand } from './Nav';
import { fetchSiteSettings } from '@/lib/data/queries';
import { p } from '@/lib/links';

const NAV_LINKS = [
  { href: p('/work'), label: 'Work' },
  { href: p('/designs'), label: 'Designs' },
  { href: p('/services'), label: 'Services' },
  { href: p('/courses'), label: 'Courses' },
  { href: p('/about'), label: 'About' },
  { href: p('/hire'), label: 'Start a project' },
];

export async function Footer() {
  const settings = await fetchSiteSettings();

  const socials = [
    { label: 'GitHub', href: settings.github_url },
    { label: 'X', href: settings.x_url },
    { label: 'LinkedIn', href: settings.linkedin_url },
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
            <Link href={p('/hire')} className="btn-primary">
              Start a project <ArrowUpRight className="w-4 h-4" />
            </Link>
            <a href={`mailto:${settings.email}`} className="btn-ghost">
              {settings.email}
            </a>
          </div>
        </div>

        <div className="glass rounded-[28px] p-8 sm:p-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-10">
            <div className="col-span-2 md:col-span-1">
              <Brand logoUrl={settings.logo_url} />
              <p className="mt-4 text-sm text-[var(--mist)] max-w-xs">
                Brand design, websites and web apps — designed and built end to end.
              </p>
            </div>
            <div>
              <MonoLabel as="p" className="mb-4 text-[var(--mist)]">
                Navigate
              </MonoLabel>
              <ul className="space-y-2.5">
                {NAV_LINKS.map((link) => (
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
            <MonoLabel className="text-[var(--mist)]">© {new Date().getFullYear()} ANIEKAN ISRAEL</MonoLabel>
            <MonoLabel className="text-[var(--mist)]">LAGOS · WORLDWIDE</MonoLabel>
          </div>
        </div>
      </div>
    </footer>
  );
}
