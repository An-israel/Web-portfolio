import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { m, p } from '@/lib/links';
import { SocialIcon } from '@/components/links/SocialIcon';
import { SubscribeForm } from '@/components/links/SubscribeForm';
import { LinkCard } from '@/components/links/LinkCard';
import type { LinkItem, SiteSettings } from '@/types';

/** The whole /links page body. Also rendered inside the admin's phone preview. */
export function LinksView({ s, items, preview }: { s: SiteSettings; items: LinkItem[]; preview?: boolean }) {
  const avatar = s.profile_image_url || s.me_hero_photo || '/photos/aniekan-red-shirt.webp';

  const socials = [
    { name: 'instagram', label: 'Instagram', href: s.instagram_url },
    { name: 'tiktok', label: 'TikTok', href: s.tiktok_url },
    { name: 'youtube', label: 'YouTube', href: s.youtube_url },
    { name: 'x', label: 'X', href: s.x_url },
    { name: 'linkedin', label: 'LinkedIn', href: s.linkedin_url },
    { name: 'facebook', label: 'Facebook', href: s.facebook_url },
    { name: 'mail', label: 'Email', href: s.email ? `mailto:${s.email}` : null },
  ].filter((x): x is { name: string; label: string; href: string } => Boolean(x.href));

  // The two built-in buttons that are always useful, after your own entries.
  const builtIn = [
    { href: m('/') || '/', title: 'My website', sub: 'anyisrael.com' },
    { href: p('/'), title: 'SwiftCreator', sub: 'My studio — websites in 24 hours, design & ads' },
  ];

  return (
    <>
      {!preview && <div className="ambient" aria-hidden="true" />}
      <main className={preview ? 'relative px-4 pb-10 pt-10' : 'relative flex-1 px-4 pb-16 pt-12 sm:pt-16'}>
        <div className="mx-auto w-full max-w-[520px]">
          {/* Profile */}
          <header className="page-enter flex flex-col items-center text-center">
            <div className="relative">
              <span className="absolute -inset-1 rounded-full bg-[conic-gradient(from_140deg,#ff0000,transparent_40%,#ff0000_80%)] opacity-80 blur-[2px]" aria-hidden="true" />
              <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-black bg-[#111]">
                <Image src={avatar} alt="Aniekan Israel" fill sizes="112px" priority={!preview} className="object-cover" />
              </div>
            </div>
            <h1 className="mt-5 font-display text-[28px] font-bold tracking-tight text-white">
              Aniekan Israel<span className="text-[var(--red)]">.</span>
            </h1>
            <p className="mt-2 max-w-sm text-[15px] leading-relaxed text-white/70">{s.links_bio}</p>

            {socials.length > 0 && (
              <ul className="mt-5 flex flex-wrap items-center justify-center gap-2">
                {socials.map((x) => (
                  <li key={x.name}>
                    <a
                      href={preview ? undefined : x.href}
                      target={x.name === 'mail' ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      aria-label={x.label}
                      className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/80 transition-all hover:-translate-y-0.5 hover:border-[var(--red)] hover:bg-[var(--red)] hover:text-[var(--on-red)]"
                    >
                      <SocialIcon name={x.name} className="h-[18px] w-[18px]" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </header>

          {/* Entries, in the order you set in the admin */}
          <div className="mt-10 space-y-3">
            {items.map((item, i) => (
              <div key={item.id} className={preview ? undefined : 'links-in'} style={preview ? undefined : { animationDelay: `${120 + i * 60}ms` }}>
                <LinkCard item={item} preview={preview} />
              </div>
            ))}

            {builtIn.map((b, i) => (
              <div key={b.title} className={preview ? undefined : 'links-in'} style={preview ? undefined : { animationDelay: `${120 + (items.length + i) * 60}ms` }}>
                <To preview={preview} href={b.href} className="link-button group">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-white">{b.title}</span>
                    <span className="block truncate text-xs text-white/50">{b.sub}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-white/50 transition-all group-hover:rotate-45 group-hover:text-white" />
                </To>
              </div>
            ))}
          </div>

          {/* Newsletter (unless an Email signup card already asks for it) */}
          {!items.some((x) => x.display === 'signup') && (
            <section className="glass mt-10 rounded-[26px] p-5 sm:p-6" aria-labelledby="newsletter">
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--red)]">Newsletter</p>
              <h2 id="newsletter" className="mt-2 font-display text-xl font-bold text-white">
                {s.links_newsletter_title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-white/60">{s.links_newsletter_text}</p>
              <div className="mt-4">
                <SubscribeForm preview={preview} />
              </div>
            </section>
          )}

          <footer className="mt-10 text-center">
            <To preview={preview} href={m('/') || '/'} className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 hover:text-white">
              anyisrael.com
            </To>
          </footer>
        </div>
      </main>
    </>
  );
}

/** In the admin preview nothing navigates; on the real page these are links. */
function To({ href, className, preview, children }: { href: string; className: string; preview?: boolean; children: React.ReactNode }) {
  return preview ? <a className={className}>{children}</a> : <Link href={href} className={className}>{children}</Link>;
}
