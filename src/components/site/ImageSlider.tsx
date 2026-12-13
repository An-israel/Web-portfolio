'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

/** Large crossfading gallery for case studies and design pieces. */
export function ImageSlider({ images, title, aspect = 'aspect-[16/10]' }: { images: string[]; title: string; aspect?: string }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const startX = useRef<number | null>(null);
  const count = images.length;
  const go = (n: number) => setActive(((n % count) + count) % count);

  useEffect(() => {
    if (paused || count < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => setActive((a) => (a + 1) % count), 4500);
    return () => clearInterval(t);
  }, [paused, count]);

  if (count === 0) return null;

  return (
    <div
      className={cn('group relative overflow-hidden rounded-[28px] sm:rounded-[36px] border border-[var(--glass-border)] bg-[#0a0a0a]', aspect)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (startX.current === null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        if (Math.abs(dx) > 40) go(active + (dx < 0 ? 1 : -1));
        startX.current = null;
      }}
    >
      {images.map((src, n) => (
        <div
          key={src}
          className={cn(
            'absolute inset-0 transition-all duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
            n === active ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.04]'
          )}
          aria-hidden={n !== active}
        >
          <Image src={src} alt={`${title} — ${n + 1}`} fill sizes="(max-width: 1280px) 100vw, 1280px" priority={n === 0} className="object-cover" />
        </div>
      ))}
      {count > 1 && (
        <>
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 flex gap-2">
            {images.map((src, n) => (
              <button
                key={src}
                onClick={() => go(n)}
                aria-label={`Show image ${n + 1}`}
                className={cn('h-1.5 rounded-full transition-all duration-500', n === active ? 'w-10 bg-white' : 'w-4 bg-white/40 hover:bg-white/70')}
              />
            ))}
          </div>
          {[-1, 1].map((d) => (
            <button
              key={d}
              onClick={() => go(active + d)}
              aria-label={d < 0 ? 'Previous image' : 'Next image'}
              className={cn(
                'glass absolute top-1/2 -translate-y-1/2 h-12 w-12 rounded-full flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[var(--red)] hover:text-[var(--on-red)]',
                d < 0 ? 'left-5' : 'right-5'
              )}
            >
              {d < 0 ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
            </button>
          ))}
        </>
      )}
    </div>
  );
}
