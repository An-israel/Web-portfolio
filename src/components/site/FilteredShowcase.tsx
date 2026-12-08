'use client';

import { useMemo, useState } from 'react';
import { Showcase, type ShowcaseItem } from '@/components/site/Showcase';
import { cn } from '@/lib/utils';

type Item = ShowcaseItem & { category: string };

/** Category pills + full-screen showcase (Work and Designs pages). */
export function FilteredShowcase({
  items,
  labels = {},
  emptyText = 'New work is on the way.',
}: {
  items: Item[];
  /** Optional nicer names for categories, e.g. { 'Client Website': 'Client websites' }. */
  labels?: Record<string, string>;
  emptyText?: string;
}) {
  const categories = useMemo(() => ['All', ...Array.from(new Set(items.map((i) => i.category).filter(Boolean)))], [items]);
  const [active, setActive] = useState('All');
  const shown = active === 'All' ? items : items.filter((i) => i.category === active);

  return (
    <section className="px-4 sm:px-6 pb-12">
      <div className="mx-auto max-w-[1280px]">
        {categories.length > 2 && (
          <div className="mb-10 flex flex-wrap gap-2">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setActive(c)}
                aria-pressed={active === c}
                className={cn(
                  'rounded-full px-5 py-2.5 text-sm transition-all duration-300',
                  active === c ? 'bg-white text-[#1e1e1e] font-semibold' : 'glass text-white/75 hover:text-white'
                )}
              >
                {c === 'All' ? 'All' : labels[c] ?? c}
                <span className={cn('ml-2 text-xs', active === c ? 'text-[var(--red)]' : 'text-white/40')}>
                  {c === 'All' ? items.length : items.filter((i) => i.category === c).length}
                </span>
              </button>
            ))}
          </div>
        )}
        {shown.length === 0 ? (
          <div className="glass rounded-[28px] py-32 text-center text-[var(--mist)]">{emptyText}</div>
        ) : (
          <Showcase key={active} items={shown} />
        )}
      </div>
    </section>
  );
}
