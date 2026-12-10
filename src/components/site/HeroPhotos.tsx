'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const HOLD_MS = 6000; // how long each photo stays before melting into the next
const FADE_MS = 2200;

/**
 * Home-hero portraits that melt into the black page: no frame, no hard edge.
 * The edges are feathered with a CSS mask (see .hero-photo-mask), each photo
 * drifts slowly closer while it's showing, then crossfades into the next.
 */
export function HeroPhotos({ photos, alt }: { photos: string[]; alt: string }) {
  const list = photos.filter(Boolean).slice(0, 3);
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (list.length < 2) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const t = setInterval(() => {
      if (document.visibilityState === 'visible') setActive((a) => (a + 1) % list.length);
    }, HOLD_MS);
    return () => clearInterval(t);
  }, [list.length]);

  return (
    <div className="hero-photo-mask absolute inset-0" aria-hidden={list.length === 0}>
      {list.map((src, i) => (
        <div
          key={src}
          className="absolute inset-0 transition-opacity ease-in-out"
          style={{ transitionDuration: `${FADE_MS}ms`, opacity: i === active ? 1 : 0 }}
          aria-hidden={i !== active}
        >
          <Image
            src={src}
            alt={i === 0 ? alt : ''}
            fill
            priority={i === 0}
            sizes="(max-width: 1024px) 100vw, 60vw"
            className={cn('hero-photo object-cover object-[50%_20%]', i === active && 'hero-photo-active')}
          />
        </div>
      ))}
    </div>
  );
}
