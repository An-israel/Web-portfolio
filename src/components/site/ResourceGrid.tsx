'use client';

import { useMemo, useState } from 'react';
import Image from 'next/image';
import { ArrowUpRight, Download } from 'lucide-react';
import { cn } from '@/lib/utils';
import { m } from '@/lib/links';
import type { Resource } from '@/types';

/** Category pills + resource cards (free downloads and paid products). */
export function ResourceGrid({ items }: { items: Resource[] }) {
  const categories = useMemo(() => ['All', ...Array.from(new Set(items.map((r) => r.category)))], [items]);
  const [active, setActive] = useState('All');
  const shown = active === 'All' ? items : items.filter((r) => r.category === active);

  return (
    <>
      {categories.length > 2 && (
        <div className="mb-10 flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setActive(c)}
              aria-pressed={active === c}
              className={cn(
                'rounded-full px-5 py-2.5 text-sm transition-all duration-300',
                active === c ? 'bg-white text-black font-semibold' : 'glass text-white/75 hover:text-white'
              )}
            >
              {c}
            </button>
          ))}
        </div>
      )}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {shown.map((r) => (
          <article key={r.id} className="glass glass-hover flex flex-col overflow-hidden rounded-[28px]">
            <div className="relative aspect-[4/3] bg-[#0a0a0a]">
              {r.image_url ? (
                <Image src={r.image_url} alt={r.title} fill sizes="(max-width: 640px) 100vw, 420px" className="object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_70%_20%,rgba(255,0,0,0.2),transparent_60%)]">
                  <span className="font-display text-7xl font-bold text-white/10">{r.title.charAt(0)}</span>
                </div>
              )}
              <span className={cn('absolute top-4 left-4 rounded-full px-3 py-1 text-xs font-semibold', r.is_free ? 'bg-white text-black' : 'bg-[var(--red)] text-[var(--on-red)]')}>
                {r.is_free ? 'Free' : r.price || 'Paid'}
              </span>
            </div>
            <div className="flex flex-1 flex-col p-7">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--mist)]">{r.category}</p>
              <h3 className="mt-2 font-display text-2xl font-bold tracking-tight text-white">{r.title}</h3>
              {r.description && <p className="mt-3 text-[var(--mist)] leading-relaxed flex-1">{r.description}</p>}
              {r.file_url && (
                <a href={m(`/out/resource/${r.id}`)} target="_blank" rel="noopener nofollow" className={cn('mt-6 self-start', r.is_free ? 'btn-ghost' : 'btn-primary')}>
                  {r.is_free ? (
                    <>
                      Get it free <Download className="w-4 h-4" />
                    </>
                  ) : (
                    <>
                      Buy now <ArrowUpRight className="w-4 h-4" />
                    </>
                  )}
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
