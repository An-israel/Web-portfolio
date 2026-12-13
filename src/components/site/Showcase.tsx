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
  /** Up to 4 images; the slider crossfades through them while the chapter is on screen. */
  images: string[];
  tags?: string[];
}

const SLIDE_MS = 3600;

/**
 * Work and designs as spacious "chapters": a big title row, a wide cinematic
 * slider that unfolds as it scrolls into view, then the summary. Nothing
 * overlaps — each piece gets the whole stage to itself.
 */
export function Showcase({ items, startIndex = 0 }: { items: ShowcaseItem[]; startIndex?: number }) {
  return (
    <div className="flex flex-col">
      {items.map((item, i) => (
        <ShowcaseChapter key={item.key} item={item} index={startIndex + i} />
      ))}
    </div>
  );
}

function ShowcaseChapter({ item, index }: { item: ShowcaseItem; index: number }) {
  const images = item.images.filter(Boolean).slice(0, 4);
  const [active, setActive] = useState(0);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLAnchorElement>(null);

  // Only slide while the chapter is on screen.
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting && e.intersectionRatio > 0.4), {
      threshold: [0, 0.4, 0.7],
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
    <article className="py-16 sm:py-28 border-t border-white/10 first:border-t-0 first:pt-4">
      {/* Title row */}
      <header className="reveal flex items-end justify-between gap-6 mb-8 sm:mb-12">
        <div className="min-w-0">
          <p className="font-mono text-[11px] sm:text-xs uppercase tracking-[0.2em] text-white/55">
            <span className="text-[var(--red)]">({String(index + 1).padStart(2, '0')})</span>
            <span className="mx-3 text-white/25">/</span>
            {item.eyebrow}
          </p>
          <h3 className="mt-4 font-display text-[clamp(2.4rem,6.5vw,6rem)] font-bold leading-[0.95] tracking-[-0.04em] text-white">
            <Link href={item.href} className="hover:text-[var(--red)] transition-colors duration-500">
              {item.title}
            </Link>
          </h3>
        </div>
        <Link
          href={item.href}
          aria-label={`Open ${item.title}`}
          className="group/arrow hidden sm:inline-flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-white/25 text-white transition-all duration-500 hover:bg-[var(--red)] hover:border-[var(--red)] hover:rotate-45 hover:text-[var(--on-red)]"
        >
          <ArrowUpRight className="w-7 h-7" />
        </Link>
      </header>

      {/* Cinematic slider */}
      <Link
        ref={ref}
        href={item.href}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        className="chapter-media group relative block overflow-hidden rounded-[24px] sm:rounded-[40px] bg-[#0a0a0a] aspect-[4/5] sm:aspect-[16/9]"
      >
        {images.length > 0 ? (
          images.map((src, n) => (
            <div
              key={src}
              className={cn(
                'absolute inset-0 transition-opacity duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                n === active ? 'opacity-100' : 'opacity-0'
              )}
              aria-hidden={n !== active}
            >
              <Image
                src={src}
                alt={n === 0 ? item.title : `${item.title} — image ${n + 1}`}
                fill
                sizes="(max-width: 1280px) 100vw, 1280px"
                priority={index === 0 && n === 0}
                className={cn(
                  'object-cover transition-transform ease-out',
                  n === active && inView ? 'scale-[1.06] duration-[6000ms]' : 'scale-100 duration-[1400ms]'
                )}
              />
            </div>
          ))
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_70%_20%,rgba(var(--red-rgb),0.18),transparent_60%)]">
            <span className="font-display text-[clamp(10rem,30vw,24rem)] font-bold leading-none text-white/[0.06] select-none">
              {item.title.charAt(0)}
            </span>
          </div>
        )}

        {/* Hover call-to-action */}
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/0 transition-colors duration-500 group-hover:bg-black/25">
          <span className="translate-y-3 opacity-0 transition-all duration-500 group-hover:translate-y-0 group-hover:opacity-100 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black">
            View project
          </span>
        </span>

        {/* Slide progress */}
        {images.length > 1 && (
          <div className="absolute left-5 bottom-5 sm:left-8 sm:bottom-8 flex gap-1.5" aria-hidden="true">
            {images.map((src, n) => (
              <span key={src} className="relative h-1 w-8 sm:w-12 overflow-hidden rounded-full bg-white/30">
                <span
                  className={cn('absolute inset-y-0 left-0 bg-white', n < active ? 'w-full' : 'w-0')}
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
      </Link>

      {/* Summary */}
      {(item.summary || (item.tags && item.tags.length > 0)) && (
        <div className="reveal mt-8 sm:mt-10 grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6 md:gap-16 items-start">
          {item.summary && <p className="text-lg sm:text-xl text-white/70 leading-relaxed max-w-2xl">{item.summary}</p>}
          {item.tags && item.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 md:justify-end md:max-w-sm">
              {item.tags.slice(0, 5).map((t) => (
                <span key={t} className="rounded-full border border-white/20 px-3.5 py-1.5 text-xs text-white/80">
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
