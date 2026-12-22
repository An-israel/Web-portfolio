import Image from 'next/image';
import { ArrowUpRight, Mail, ShoppingBag } from 'lucide-react';
import { FreebieCard } from '@/components/links/FreebieCard';
import { SubscribeForm } from '@/components/links/SubscribeForm';
import type { LinkItem } from '@/types';

// ------------------------------------------------------------
// One card on /links. Used by the public page and by the admin's
// live phone preview (preview: nothing navigates or submits).
// Every click goes through /go/[id] so it's counted and the
// destination URL never reaches the browser.
// ------------------------------------------------------------

export function LinkCard({ item, preview }: { item: LinkItem; preview?: boolean }) {
  const href = preview ? undefined : `/go/${item.id}`;

  switch (item.display) {
    case 'banner':
      return (
        <a href={href} className="group relative block overflow-hidden rounded-[26px] border border-white/10 bg-[#0a0a0a]">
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
                {item.badge || 'Featured'}
              </p>
              <p className="mt-2 font-display text-xl font-bold leading-tight text-white">{item.title}</p>
              {item.description && <p className="mt-1 text-[13px] text-white/70 line-clamp-2">{item.description}</p>}
            </div>
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-black transition-all group-hover:rotate-45 group-hover:bg-[var(--red)] group-hover:text-[var(--on-red)]">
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
              {item.badge && (
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--red)]">{item.badge}</p>
              )}
              <p className="mt-0.5 font-display text-[17px] font-semibold leading-snug text-white">{item.title}</p>
              {item.description && <p className="mt-0.5 text-[13px] leading-snug text-white/60 line-clamp-2">{item.description}</p>}
              {item.price && <p className="mt-1.5 font-display text-base font-bold text-white">{item.price}</p>}
            </div>
          </div>
          <a
            href={href}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[var(--red)] hover:text-[var(--on-red)]"
          >
            {item.button_label || 'Buy now'}
          </a>
        </div>
      );

    case 'library': {
      const covers = item.images ?? [];
      return (
        <a href={href} className="glass group block overflow-hidden rounded-[26px] p-5 transition-colors hover:border-white/25">
          {/* A fan of resource covers */}
          <div className="relative mx-auto h-[150px] max-w-[340px]" aria-hidden="true">
            {covers.map((src, i) => {
              const mid = (covers.length - 1) / 2;
              const off = i - mid;
              return (
                <span
                  key={src}
                  className="absolute left-1/2 top-2 h-[132px] w-[94px] overflow-hidden rounded-[10px] border border-white/15 bg-white/[0.04] shadow-[0_18px_30px_-12px_rgba(0,0,0,0.9)] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                  style={{ transform: `translateX(calc(-50% + ${off * 52}px)) translateY(${Math.abs(off) * 8}px) rotate(${off * 7}deg)`, zIndex: 10 - Math.abs(Math.round(off)) }}
                >
                  <Image src={src} alt="" fill sizes="94px" className="object-cover" />
                </span>
              );
            })}
          </div>
          <p className="mt-4 text-[12px] font-semibold text-[var(--red)]">{item.badge}</p>
          <p className="mt-1 font-display text-xl font-bold leading-tight text-white">{item.title}</p>
          {item.description && <p className="mt-1.5 text-[13px] leading-snug text-white/60">{item.description}</p>}
          <span className="mt-4 flex w-full items-center justify-center rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-colors group-hover:bg-[var(--red)] group-hover:text-[var(--on-red)]">
            {item.button_label || 'Browse free resources'}
          </span>
        </a>
      );
    }

    case 'freebie':
      return <FreebieCard item={item} preview={preview} />;

    case 'signup':
      return (
        <section className="glass rounded-[26px] p-5" aria-label={item.title}>
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.2em] text-[var(--red)]">
            <Mail className="h-3.5 w-3.5" /> {item.badge || 'Newsletter'}
          </p>
          <p className="mt-2 font-display text-xl font-bold leading-tight text-white">{item.title}</p>
          {item.description && <p className="mt-1.5 text-sm leading-relaxed text-white/60">{item.description}</p>}
          <div className="mt-4">
            <SubscribeForm linkId={item.id} cta={item.button_label || 'Subscribe'} preview={preview} />
          </div>
        </section>
      );

    default:
      return (
        <a href={href} className="link-button group">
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
