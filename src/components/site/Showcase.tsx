'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ShowcaseItem {
  key: string;
  href: string;
  title: string;
  eyebrow: string;
  summary?: string | null;
  /** Up to 4 images; the slider crossfades through them while the card is on screen. */
  images: string[];
  tags?: string[];
}

const SLIDE_MS = 3200;

/**
 * Full-width, near full-screen showcase cards. Each card sticks as you
 * scroll and the next one slides up over it; images crossfade on their own.
 */
export function Showcase({ items, startIndex = 0 }: { items: ShowcaseItem[]; startIndex?: number }) {
  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      {items.map((item, i) => (
        <div key={item.key} className="md:sticky" style={{ top: `${96 + Math.min(i, 3) * 14}px` }}>
          <ShowcaseCard item={item} index={startIndex + i} />
        </div>
      ))}
    </div>
  );
}

function ShowcaseCard({ item, index }: { item: ShowcaseItem; index: number }) {
  const images = item.images.filter(Boolean).slice(0, 4);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLAnchorElement>(null);

  // Only animate while on screen.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && e.intersectionRatio > 0.35), {
      threshold: [0, 0.35, 0.6],
    });
    io.observe(node);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || paused || images.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setActive((a) => (a + 1) % images.length), SLIDE_MS);
    return () => clearInterval(t);
  }, [inView, paused, images.length]);

  return (
    <Link
      ref={ref}
      href={item.href}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="group relative block overflow-hidden rounded-[28px] sm:rounded-[36px] border border-[var(--glass-border)] bg-[#141414] h-[78vh] sm:h-[82vh] min-h-[520px] max-h-[920px] shadow-[0_40px_120px_-40px_rgba(0,0,0,0.9)]"
    >
      {/* Slides */}
      {images.length > 0 ? (
        images.map((src, n) => (
          <div
            key={src}
            className={cn(
              'absolute inset-0 transition-all duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
              n === active ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.06]'
            )}
            aria-hidden={n !== active}
          >
            <Image
              src={src}
              alt={n === 0 ? item.title : `${item.title} — image ${n + 1}`}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority={index === 0 && n === 0}
              className="object-cover transition-transform duration-[2000ms] group-hover:scale-[1.03]"
            />
          </div>
        ))
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_70%_20%,rgba(255,0,0,0.18),transparent_60%)]">
          <span className="font-display text-[clamp(10rem,30vw,24rem)] font-bold leading-none text-white/[0.06] select-none">
            {item.title.charAt(0)}
          </span>
        </div>
      )}

      {/* Legibility gradient */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />

      {/* Index */}
      <span className="absolute top-6 left-6 sm:top-8 sm:left-9 font-mono text-xs tracking-[0.2em] text-white/80">
        {String(index + 1).padStart(2, '0')}
      </span>

      {/* Slide progress */}
      {images.length > 1 && (
        <div className="absolute top-6 right-6 sm:top-8 sm:right-9 flex gap-1.5" aria-hidden="true">
          {images.map((src, n) => (
            <span key={src} className="relative h-1 w-8 sm:w-10 overflow-hidden rounded-full bg-white/25">
              <span
                className={cn(
                  'absolute inset-y-0 left-0 bg-white',
                  n < active ? 'w-full' : 'w-0'
                )}
                style={
                  n === active && inView && !paused
                    ? { transition: `width ${SLIDE_MS}ms linear`, width: '100%' }
                    : { transition: 'none' }
                }
              />
            </span>
          ))}
        </div>
      )}

      {/* Info panel */}
      <div className="absolute inset-x-4 bottom-4 sm:inset-x-8 sm:bottom-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="glass rounded-3xl p-6 sm:p-8 max-w-2xl transition-transform duration-700 group-hover:-translate-y-1">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/70">
            <span className="text-[var(--red)]">●</span> {item.eyebrow}
          </p>
          <h3 className="mt-3 font-display text-3xl sm:text-5xl font-bold tracking-tight text-white">{item.title}</h3>
          {item.summary && <p className="mt-3 text-white/75 sm:text-lg leading-relaxed line-clamp-3">{item.summary}</p>}
          {item.tags && item.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              {item.tags.slice(0, 4).map((t) => (
                <span key={t} className="rounded-full border border-white/20 px-3 py-1 text-xs text-white/80">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
        <span className="self-end inline-flex h-16 w-16 sm:h-20 sm:w-20 shrink-0 items-center justify-center rounded-full bg-white text-[#1e1e1e] transition-all duration-500 group-hover:bg-[var(--red)] group-hover:text-white group-hover:rotate-45">
          <ArrowUpRight className="w-7 h-7" />
        </span>
      </div>
    </Link>
  );
}
