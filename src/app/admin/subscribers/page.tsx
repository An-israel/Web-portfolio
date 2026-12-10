'use client';

import { useEffect, useMemo, useState } from 'react';
import { Download, Search, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { checkSave } from '@/lib/admin-client';
import { toCsv } from '@/lib/csv';
import { MonoLabel } from '@/components/site/MonoLabel';
import { cn } from '@/lib/utils';
import type { Subscriber } from '@/types';

export default function SubscribersAdmin() {
  const [rows, setRows] = useState<Subscriber[]>([]);
  const [loading, setLoading] = useState(true);
  const [source, setSource] = useState('all');
  const [query, setQuery] = useState('');
  const [thisWeek, setThisWeek] = useState(0);
  // Free-resource downloads per email (resource_downloads, migration 0012).
  const [downloads, setDownloads] = useState<Map<string, string[]>>(new Map());

  useEffect(() => {
    createClient()
      .from('resource_downloads')
      .select('email, resource_title')
      .order('created_at', { ascending: false })
      .limit(5000)
      .then(({ data }) => {
        const m = new Map<string, string[]>();
        for (const d of data || []) {
          const k = d.email.toLowerCase();
          m.set(k, [...(m.get(k) ?? []), d.resource_title]);
        }
        setDownloads(m);
      });
    createClient()
      .from('subscribers')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        const list = (data || []) as unknown as Subscriber[];
        const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
        setRows(list);
        setThisWeek(list.filter((r) => r.created_at >= weekAgo).length);
        setLoading(false);
      });
  }, []);

  const sources = useMemo(() => {
    const count = new Map<string, number>();
    for (const r of rows) count.set(r.source, (count.get(r.source) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]);
  }, [rows]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (source === 'all' || r.source === source) &&
        (!q || r.email.toLowerCase().includes(q) || (r.name ?? '').toLowerCase().includes(q))
    );
  }, [rows, source, query]);


  function exportCsv() {
    const csv = toCsv(
      ['Email', 'Name', 'Signed up via', 'Date', 'Downloads', 'Resources downloaded'],
      shown.map((r) => {
        const got = downloads.get(r.email.toLowerCase()) ?? [];
        return [r.email, r.name ?? '', r.source, new Date(r.created_at).toISOString().slice(0, 10), got.length, [...new Set(got)].join('; ')];
      })
    );
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `subscribers-${source === 'all' ? 'all' : source.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  async function remove(r: Subscriber) {
    if (!confirm(`Remove ${r.email} from your list?`)) return;
    const res = await createClient().from('subscribers').delete().eq('id', r.id);
    if (checkSave(res, { publicChange: false })) setRows((rs) => rs.filter((x) => x.id !== r.id));
  }

  return (
    <div className="max-w-4xl">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[var(--platinum)] mb-1">Subscribers</h1>
          <MonoLabel className="text-[var(--mist)]">
            {rows.length} TOTAL · {thisWeek} THIS WEEK — NEWSLETTER, FREEBIE AND FREE-RESOURCE SIGN-UPS
          </MonoLabel>
        </div>
        <button
          onClick={exportCsv}
          disabled={shown.length === 0}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--white)] text-[var(--obsidian)] px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
        >
          <Download className="w-4 h-4" /> Download CSV{source !== 'all' || query ? ` (${shown.length})` : ''}
        </button>
      </div>
      <p className="mt-3 text-sm text-[var(--mist)] max-w-2xl">
        Import the CSV into Mailchimp, ConvertKit, Brevo or Google Sheets to send your newsletter.
      </p>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        <button
          onClick={() => setSource('all')}
          className={cn(
            'mono-label rounded-md px-3 py-1.5 border',
            source === 'all' ? 'border-[var(--silver)] text-[var(--platinum)]' : 'border-[var(--steel)] text-[var(--mist)]'
          )}
        >
          All ({rows.length})
        </button>
        {sources.map(([s, n]) => (
          <button
            key={s}
            onClick={() => setSource(s)}
            className={cn(
              'mono-label rounded-md px-3 py-1.5 border max-w-[240px] truncate',
              source === s ? 'border-[var(--silver)] text-[var(--platinum)]' : 'border-[var(--steel)] text-[var(--mist)]'
            )}
          >
            {s} ({n})
          </button>
        ))}
        <label className="ml-auto relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--mist)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search email or name"
            className="w-56 rounded-md border border-[var(--steel)] bg-[var(--graphite)] pl-9 pr-3 py-2 text-sm text-[var(--platinum)] placeholder:text-[var(--mist)] focus:border-[var(--silver)] focus:outline-none"
          />
        </label>
      </div>

      <div className="mt-4 overflow-x-auto rounded-md border border-[var(--steel)]">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-[var(--graphite)] text-left">
              {['Email', 'Name', 'Signed up via', 'Downloads', 'Date', ''].map((h) => (
                <th key={h} className="px-4 py-3 mono-label text-[var(--mist)] font-normal whitespace-nowrap">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.id} className="border-t border-[var(--steel)]">
                <td className="px-4 py-3 text-[var(--platinum)] select-all">{r.email}</td>
                <td className="px-4 py-3 text-[var(--mist)]">{r.name || '—'}</td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      'mono-label rounded px-2 py-1 whitespace-nowrap',
                      r.source === 'newsletter' ? 'bg-[var(--steel)] text-[var(--platinum)]' : 'bg-[var(--red)]/15 text-[#ff6b6b]'
                    )}
                  >
                    {r.source}
                  </span>
                </td>
                <td
                  className="px-4 py-3 text-[var(--platinum)] tabular-nums"
                  title={[...new Set(downloads.get(r.email.toLowerCase()) ?? [])].join('\n') || undefined}
                >
                  {downloads.get(r.email.toLowerCase())?.length ?? 0}
                </td>
                <td className="px-4 py-3 text-[var(--mist)] whitespace-nowrap">
                  {new Date(r.created_at).toLocaleDateString('en-GB', { dateStyle: 'medium' })}
                </td>
                <td className="px-4 py-3 text-right">
                  <button onClick={() => remove(r)} className="text-[var(--mist)] hover:text-[var(--danger)]" aria-label={`Remove ${r.email}`}>
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {loading && <p className="p-6 text-center text-[var(--mist)]">Loading…</p>}
        {!loading && shown.length === 0 && (
          <p className="p-10 text-center text-[var(--mist)]">
            {rows.length === 0 ? 'No sign-ups yet — share anyisrael.com/links in your bio.' : 'No one matches that filter.'}
          </p>
        )}
      </div>
    </div>
  );
}
