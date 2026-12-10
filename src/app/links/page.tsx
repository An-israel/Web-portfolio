import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight, ShoppingBag } from 'lucide-react';
import { fetchLinkItems, fetchSiteSettings } from '@/lib/data/queries';
import { m, p } from '@/lib/links';
import { PageViewLogger } from '@/components/site/PageViewLogger';
import { SocialIcon } from '@/components/links/SocialIcon';
import { FreebieCard } from '@/components/links/FreebieCard';
import { SubscribeForm } from '@/components/links/SubscribeForm';
import type { LinkItem } from '@/types';

export const revalidate = 60;

export async function generateMetadata(): Promise<Metadata> {
  const s = await fetchSiteSettings();
  return {
    title: 'Links',
    description: s.links_bio,
    alternates: { canonical: m('/links') || '/links' },
    openGraph: { title: 'Aniekan Israel — Links', description: s.links_bio },
  };
}

const go = (item: LinkItem) => `/go/${item.id}`;

export default async function LinksPage() {
  const [s, items] = await Promise.all([fetchSiteSettings(), fetchLinkItems()]);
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
    { href: p('/'), title: 'Portfolio', sub: 'Websites, brands & apps I’ve built' },
  ];

  return (
    <>
      <div className="ambient" aria-hidden="true" />
      <main className="relative flex-1 px-4 pb-16 pt-12 sm:pt-16">
        <div className="mx-auto w-full max-w-[520px]">
          {/* Profile */}
          <header className="page-enter flex flex-col items-center text-center">
            <div className="relative">
              <span className="absolute -inset-1 rounded-full bg-[conic-gradient(from_140deg,#ff0000,transparent_40%,#ff0000_80%)] opacity-80 blur-[2px]" aria-hidden="true" />
              <div className="relative h-28 w-28 overflow-hidden rounded-full border-4 border-black bg-[#111]">
                <Image src={avatar} alt="Aniekan Israel" fill sizes="112px" priority className="object-cover" />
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
                      href={x.href}
                      target={x.name === 'mail' ? undefined : '_blank'}
                      rel="noopener noreferrer"
                      aria-label={x.label}
                      className="grid h-11 w-11 place-items-center rounded-full border border-white/15 bg-white/[0.04] text-white/80 transition-all hover:-translate-y-0.5 hover:border-[var(--red)] hover:bg-[var(--red)] hover:text-white"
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
              <div key={item.id} className="links-in" style={{ animationDelay: `${120 + i * 60}ms` }}>
                <Entry item={item} />
              </div>
            ))}

            {builtIn.map((b, i) => (
              <div key={b.title} className="links-in" style={{ animationDelay: `${120 + (items.length + i) * 60}ms` }}>
                <Link href={b.href} className="link-button group">
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-white">{b.title}</span>
                    <span className="block truncate text-xs text-white/50">{b.sub}</span>
                  </span>
                  <ArrowUpRight className="h-5 w-5 shrink-0 text-white/50 transition-all group-hover:rotate-45 group-hover:text-white" />
                </Link>
              </div>
            ))}
          </div>

          {/* Newsletter */}
          <section className="glass mt-10 rounded-[26px] p-5 sm:p-6" aria-labelledby="newsletter">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--red)]">Newsletter</p>
            <h2 id="newsletter" className="mt-2 font-display text-xl font-bold text-white">
              {s.links_newsletter_title}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-white/60">{s.links_newsletter_text}</p>
            <div className="mt-4">
              <SubscribeForm />
            </div>
          </section>

          <footer className="mt-10 text-center">
            <Link href={m('/') || '/'} className="font-mono text-[11px] uppercase tracking-[0.2em] text-white/40 hover:text-white">
              anyisrael.com
            </Link>
          </footer>
        </div>
      </main>
      <PageViewLogger />
    </>
  );
}

function Entry({ item }: { item: LinkItem }) {
  switch (item.kind) {
    case 'banner':
      return (
        <a href={go(item)} className="group relative block overflow-hidden rounded-[26px] border border-white/10 bg-[#0a0a0a]">
          <div className="relative aspect-[16/9]">
            {item.image_url ? (
              <Image
                src={item.image_url}
                alt=""
                fill
                sizes="(max-width: 560px) 100vw, 520px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            ) : (
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_80%_10%,rgba(255,0,0,0.35),transparent_60%)]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
          </div>
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1.5 rounded-full bg-black/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--red)]" aria-hidden="true" />
                Featured
              </p>
              <p className="mt-2 font-display text-xl font-bold leading-tight text-white">{item.title}</p>
              {item.description && <p className="mt-1 text-[13px] text-white/70 line-clamp-2">{item.description}</p>}
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-black transition-all group-hover:rotate-45 group-hover:bg-[var(--red)] group-hover:text-white">
              <ArrowUpRight className="h-5 w-5" />
            </span>
          </div>
        </a>
      );

    case 'product':
      return (
        <div className="glass group rounded-[26px] p-3 transition-colors hover:border-white/25">
          <div className="flex items-center gap-4">
            <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[18px] bg-white/[0.04]">
              {item.image_url ? (
                <Image src={item.image_url} alt="" fill sizes="80px" className="object-cover" />
              ) : (
                <span className="absolute inset-0 grid place-items-center text-white/40">
                  <ShoppingBag className="h-7 w-7" />
                </span>
              )}
            </div>
            <div className="min-w-0 flex-1 py-1">
              <p className="font-display text-[17px] font-semibold leading-snug text-white">{item.title}</p>
              {item.description && <p className="mt-0.5 text-[13px] leading-snug text-white/60 line-clamp-2">{item.description}</p>}
              {item.price && <p className="mt-1.5 font-display text-base font-bold text-white">{item.price}</p>}
            </div>
          </div>
          <a
            href={go(item)}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[var(--red)] hover:text-white"
          >
            {item.button_label || 'Buy now'} <ArrowUpRight className="h-4 w-4" />
          </a>
        </div>
      );

    case 'freebie':
      return <FreebieCard item={item} />;

    default:
      return (
        <a href={go(item)} className="link-button group">
          {item.image_url && (
            <span className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full bg-white/[0.04]">
              <Image src={item.image_url} alt="" fill sizes="44px" className="object-cover" />
            </span>
          )}
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-white">{item.title}</span>
            {item.description && <span className="block truncate text-xs text-white/50">{item.description}</span>}
          </span>
          <ArrowUpRight className="h-5 w-5 shrink-0 text-white/50 transition-all group-hover:rotate-45 group-hover:text-white" />
        </a>
      );
  }
}
