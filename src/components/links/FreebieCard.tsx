'use client';

import { useState } from 'react';
import Image from 'next/image';
import { Gift, X } from 'lucide-react';
import { SubscribeForm } from './SubscribeForm';
import type { LinkItem } from '@/types';

export function FreebieCard({ item, preview }: { item: LinkItem; preview?: boolean }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="glass rounded-[26px] p-3 transition-colors hover:border-white/25">
      <div className="flex items-center gap-4">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-[18px] bg-white/[0.04]">
          {item.image_url ? (
            <Image src={item.image_url} alt="" fill sizes="80px" className="object-cover" />
          ) : (
            <span className="absolute inset-0 grid place-items-center text-[var(--red)]">
              <Gift className="w-7 h-7" />
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 py-1">
          <span className="inline-block rounded-full bg-[var(--red)] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.15em] text-[var(--on-red)]">
            {item.badge || 'Free'}
          </span>
          <p className="mt-1.5 font-display text-[17px] font-semibold leading-snug text-white">{item.title}</p>
          {item.description && <p className="mt-0.5 text-[13px] leading-snug text-white/60 line-clamp-2">{item.description}</p>}
        </div>
      </div>

      {open ? (
        <div className="mt-3 rounded-[20px] bg-black/30 p-3">
          <div className="mb-2.5 flex items-center justify-between px-1">
            <p className="text-xs text-white/70">Your free copy</p>
            <button onClick={() => setOpen(false)} className="text-white/50 hover:text-white" aria-label="Close">
              <X className="w-4 h-4" />
            </button>
          </div>
          <SubscribeForm
            freebieId={item.kind === 'freebie' ? item.id : undefined}
            resource={item.resource ?? undefined}
            linkId={item.kind === 'resource' ? item.id : undefined}
            cta="Get it"
            compact
            autoFocus={!preview}
            preview={preview}
          />
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          className="mt-3 w-full rounded-full bg-white px-5 py-3 text-sm font-semibold text-black transition-colors hover:bg-[var(--red)] hover:text-[var(--on-red)]"
        >
          {item.button_label || 'Get it free'}
        </button>
      )}
    </div>
  );
}
