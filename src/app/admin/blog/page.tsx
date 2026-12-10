'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Plus } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { MonoLabel } from '@/components/site/MonoLabel';
import { adm } from '@/lib/links';
import { formatPostDate, outletOf } from '@/lib/blog';
import { cn } from '@/lib/utils';
import type { Post } from '@/types';

export default function BlogAdmin() {
  const [rows, setRows] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [now] = useState(() => Date.now());

  useEffect(() => {
    createClient()
      .from('posts')
      .select('*')
      .order('published_at', { ascending: false })
      .then(({ data }) => {
        setRows((data || []) as unknown as Post[]);
        setLoading(false);
      });
  }, []);

  const status = (p: Post) =>
    !p.published ? 'DRAFT' : new Date(p.published_at).getTime() > now ? 'SCHEDULED' : 'LIVE';

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[var(--platinum)] mb-1">Blog</h1>
          <MonoLabel className="text-[var(--mist)]">
            {rows.length} POSTS · {rows.filter((r) => status(r) === 'LIVE').length} LIVE
          </MonoLabel>
          <p className="mt-3 max-w-xl text-sm text-[var(--mist)]">
            Write here, or add articles you published elsewhere (Medium, LinkedIn, a magazine) — as a link-out card or
            republished in full with “Originally published on…”.
          </p>
        </div>
        <Link
          href={adm('/blog/new')}
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[var(--white)] px-4 py-2.5 text-sm font-semibold text-[var(--obsidian)]"
        >
          <Plus className="h-4 w-4" /> New post
        </Link>
      </div>

      <div className="mt-8 space-y-3">
        {loading && <p className="text-[var(--mist)]">Loading…</p>}
        {rows.map((p) => {
          const st = status(p);
          return (
            <Link
              key={p.id}
              href={adm(`/blog/${p.id}`)}
              className="flex items-center gap-4 rounded-md border border-[var(--steel)] bg-[var(--graphite)] p-4 transition-colors hover:border-[var(--silver)]"
            >
              <div className="h-14 w-20 shrink-0 overflow-hidden rounded bg-[var(--obsidian)]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                {p.cover_url && <img src={p.cover_url} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-[var(--platinum)]">{p.title}</p>
                <p className="mt-1 truncate text-xs text-[var(--mist)]">
                  {p.topic} · {formatPostDate(p.published_at)}
                  {p.mode !== 'original' && (
                    <span className="ml-2 inline-flex items-center gap-1">
                      <ExternalLink className="h-3 w-3" /> {p.mode === 'linkout' ? 'Link to' : 'Republished from'} {outletOf(p)}
                    </span>
                  )}
                </p>
              </div>
              <span
                className={cn(
                  'mono-label shrink-0',
                  st === 'LIVE' ? 'text-[var(--success)]' : st === 'SCHEDULED' ? 'text-[var(--silver)]' : 'text-[var(--warning)]'
                )}
              >
                {st}
              </span>
            </Link>
          );
        })}
        {!loading && rows.length === 0 && (
          <p className="py-10 text-center text-[var(--mist)]">No posts yet — write your first one.</p>
        )}
      </div>
    </div>
  );
}
