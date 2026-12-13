'use client';

import { Fragment, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronDown, Download, Search } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { notify } from '@/lib/admin-client';
import { toCsv } from '@/lib/csv';
import { FREE_RESOURCES, FREE_RESOURCE_CATEGORIES } from '@/lib/free-resources';
import { adm } from '@/lib/links';
import { MonoLabel } from '@/components/site/MonoLabel';
import { cn } from '@/lib/utils';

// One place to see how every resource, product and page is doing:
// free-resource downloads, book "Buy" clicks, product clicks, link-in-bio
// clicks, course enrolments, blog likes and comments (migration 0019).

type Count = { total: number; d30: number; last: string | null };
type Summary = {
  resources: ({ slug: string; title: string } & Count)[];
  clicks: ({ kind: string; ref: string; label: string | null } & Count)[];
  links: { id: string; kind: string; title: string | null; ref: string | null; clicks: number; published: boolean }[];
  courses: { title: string; total: number; d30: number; confirmed: number }[];
  posts: { id: string; slug: string; title: string; likes: number; comments: number; pending: number }[];
  subscribers: { total: number; d30: number };
  downloads_total: number;
  downloads_d30: number;
};
type Downloader = { email: string; name: string | null; created_at: string };

const fmt = (iso: string | null) => (iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : '—');
const catLabel = Object.fromEntries(FREE_RESOURCE_CATEGORIES.map((c) => [c.id, c.label]));

function saveCsv(name: string, head: string[], rows: (string | number)[][]) {
  const url = URL.createObjectURL(new Blob([toCsv(head, rows)], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}

export default function DownloadsAdmin() {
  const [s, setS] = useState<Summary | null>(null);
  const [books, setBooks] = useState<{ slug: string; title: string; published: boolean }[]>([]);
  const [products, setProducts] = useState<{ id: string; title: string; is_free: boolean; published: boolean; file_url: string | null }[]>([]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const db = createClient();
    db.rpc('admin_engagement_summary').then(({ data, error }) => {
      if (error) {
        setFailed(true);
        notify(/function|does not exist|schema cache/i.test(error.message) ? 'Run migration 0019_engagement.sql in Supabase to turn on these stats.' : error.message);
        return;
      }
      setS(data as unknown as Summary);
    });
    db.from('books').select('slug, title, published').order('sort_order').then(({ data }) => setBooks(data ?? []));
    db.from('resources').select('id, title, is_free, published, file_url').order('sort_order').then(({ data }) => setProducts((data ?? []) as typeof products));
  }, []);

  const clickFor = (kind: string, ref: string): Count => {
    const c = s?.clicks.find((x) => x.kind === kind && x.ref === ref);
    return c ? { total: c.total, d30: c.d30, last: c.last } : { total: 0, d30: 0, last: null };
  };

  const bookRows = useMemo(() => {
    const known = books.map((b) => ({ ref: b.slug, title: b.title, published: b.published, ...clickFor('book', b.slug) }));
    const orphan = (s?.clicks ?? []).filter((c) => c.kind === 'book' && !books.some((b) => b.slug === c.ref)).map((c) => ({ ...c, title: c.label ?? c.ref, published: false }));
    return [...known, ...orphan].sort((a, b) => b.total - a.total);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [books, s]);

  const productRows = useMemo(
    () =>
      products
        .filter((p) => p.file_url)
        .map((p) => ({ ref: p.id, title: p.title, published: p.published, free: p.is_free, ...clickFor('resource', p.id) }))
        .sort((a, b) => b.total - a.total),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [products, s]
  );

  const bookClicks = bookRows.reduce((n, r) => n + r.total, 0);
  const productClicks = productRows.reduce((n, r) => n + r.total, 0);
  const linkClicks = (s?.links ?? []).reduce((n, l) => n + (l.clicks ?? 0), 0);
  const likes = (s?.posts ?? []).reduce((n, p) => n + p.likes, 0);
  const comments = (s?.posts ?? []).reduce((n, p) => n + p.comments, 0);
  const pending = (s?.posts ?? []).reduce((n, p) => n + p.pending, 0);

  return (
    <div className="max-w-5xl">
      <h1 className="font-display text-3xl text-[var(--platinum)] mb-1">Downloads &amp; clicks</h1>
      <MonoLabel className="text-[var(--mist)]">EVERY RESOURCE, PRODUCT, LINK AND POST — ALL TIME AND LAST 30 DAYS</MonoLabel>

      {failed && (
        <p className="mt-6 rounded-md border border-[var(--red)]/50 p-4 text-sm text-[var(--platinum)]">
          Stats are off until migration <code>0019_engagement.sql</code> is run in Supabase → SQL Editor.
        </p>
      )}

      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <Stat label="Free downloads" value={s?.downloads_total} sub={s ? `${s.downloads_d30} in 30 days` : ''} />
        <Stat label="Book buy clicks" value={s ? bookClicks : undefined} />
        <Stat label="Product clicks" value={s ? productClicks : undefined} />
        <Stat label="Link-in-bio clicks" value={s ? linkClicks : undefined} />
        <Stat label="Subscribers" value={s?.subscribers.total} sub={s ? `${s.subscribers.d30} in 30 days` : ''} />
        <Stat label="Blog likes · comments" value={s ? `${likes} · ${comments}` : undefined} sub={pending ? `${pending} waiting approval` : ''} />
      </div>

      <FreeResourcesTable s={s} />

      <Section title="Books — “Buy now” clicks" note="Counted when someone clicks Buy on a book page, before they go to the checkout (Selar). Sales themselves are in your Selar dashboard.">
        <SimpleTable
          head={['Book', 'Last 30 days', 'All time', 'Last click']}
          rows={bookRows.map((r) => [
            <span key="t" className="text-[var(--platinum)]">{r.title}{!r.published && <Draft />}</span>,
            r.d30,
            r.total,
            fmt(r.last),
          ])}
          empty="No books yet."
        />
      </Section>

      <Section title="Products & programmes — clicks" note="Items from Admin → Resources that have a link. Counted each time someone clicks “Get it free” or “Buy now”.">
        <SimpleTable
          head={['Item', 'Type', 'Last 30 days', 'All time', 'Last click']}
          rows={productRows.map((r) => [
            <span key="t" className="text-[var(--platinum)]">{r.title}{!r.published && <Draft />}</span>,
            r.free ? 'Free' : 'Paid',
            r.d30,
            r.total,
            fmt(r.last),
          ])}
          empty="No items with a link in Admin → Resources."
        />
      </Section>

      <Section title="Link in bio — clicks" note="All-time clicks on each card on your /links page.">
        <SimpleTable
          head={['Card', 'Type', 'All time']}
          rows={(s?.links ?? []).map((l) => [
            <span key="t" className="text-[var(--platinum)]">{l.title || l.ref || '(untitled)'}{!l.published && <Draft />}</span>,
            l.kind,
            l.clicks ?? 0,
          ])}
          empty="No link cards yet."
        />
      </Section>

      <Section title="Courses — enrolments" note={<>Sign-ups per course. Details and payment status are in <Link className="underline" href={adm('/enrolments')}>Enrolments</Link>.</>}>
        <SimpleTable
          head={['Course', 'Last 30 days', 'All time', 'Paid / confirmed']}
          rows={(s?.courses ?? []).map((c) => [<span key="t" className="text-[var(--platinum)]">{c.title}</span>, c.d30, c.total, c.confirmed])}
          empty="No enrolments yet."
        />
      </Section>

      <Section title="Blog — likes & comments" note={<>Reply to and approve comments in <Link className="underline" href={adm('/comments')}>Comments</Link>. Page views are in <Link className="underline" href={adm('/analytics')}>Analytics</Link>.</>}>
        <SimpleTable
          head={['Post', 'Likes', 'Comments', 'Waiting approval']}
          rows={(s?.posts ?? []).map((p) => [
            <span key="t" className="text-[var(--platinum)]">{p.title}</span>,
            p.likes,
            p.comments,
            p.pending ? <span key="p" className="text-[#FFD159]">{p.pending}</span> : 0,
          ])}
          empty="No published posts."
        />
      </Section>
    </div>
  );
}

function FreeResourcesTable({ s }: { s: Summary | null }) {
  const [query, setQuery] = useState('');
  const [cat, setCat] = useState('all');
  const [open, setOpen] = useState<string | null>(null);
  const [people, setPeople] = useState<Record<string, Downloader[]>>({});

  const rows = useMemo(() => {
    const by = new Map((s?.resources ?? []).map((r) => [r.slug, r]));
    const q = query.trim().toLowerCase();
    return FREE_RESOURCES.map((f) => ({ ...f, ...(by.get(f.slug) ?? { total: 0, d30: 0, last: null }) }))
      .filter((r) => (cat === 'all' || r.category === cat) && (!q || r.title.toLowerCase().includes(q)))
      .sort((a, b) => b.total - a.total || a.n - b.n);
  }, [s, query, cat]);

  async function toggle(slug: string) {
    if (open === slug) return setOpen(null);
    setOpen(slug);
    if (people[slug]) return;
    const { data, error } = await createClient()
      .from('resource_downloads')
      .select('email, name, created_at')
      .eq('resource_slug', slug)
      .order('created_at', { ascending: false })
      .limit(1000);
    if (error) notify(error.message);
    setPeople((p) => ({ ...p, [slug]: (data ?? []) as Downloader[] }));
  }

  async function exportAll() {
    const { data, error } = await createClient()
      .from('resource_downloads')
      .select('email, name, resource_title, created_at')
      .order('created_at', { ascending: false })
      .limit(20000);
    if (error) return notify(error.message);
    saveCsv('free-resource-downloads', ['Date', 'Email', 'Name', 'Resource'], (data ?? []).map((d) => [d.created_at.slice(0, 10), d.email, d.name ?? '', d.resource_title]));
  }

  return (
    <Section
      title="Free resources — downloads"
      note="Your 100 free resources. Click a row to see who downloaded it."
      action={
        <button onClick={exportAll} disabled={!s} className="inline-flex items-center gap-2 rounded-md bg-[var(--white)] px-4 py-2 text-sm font-semibold text-[var(--obsidian)] disabled:opacity-50">
          <Download className="h-4 w-4" /> CSV of all downloads
        </button>
      }
    >
      <div className="mb-3 flex flex-wrap items-center gap-2">
        {[{ id: 'all', label: 'All' }, ...FREE_RESOURCE_CATEGORIES].map((c) => (
          <button
            key={c.id}
            onClick={() => setCat(c.id)}
            className={cn('mono-label rounded-md border px-3 py-1.5', cat === c.id ? 'border-[var(--silver)] text-[var(--platinum)]' : 'border-[var(--steel)] text-[var(--mist)]')}
          >
            {c.label}
          </button>
        ))}
        <label className="relative ml-auto">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--mist)]" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resources"
            className="w-56 rounded-md border border-[var(--steel)] bg-[var(--graphite)] py-2 pl-9 pr-3 text-sm text-[var(--platinum)] placeholder:text-[var(--mist)] focus:border-[var(--silver)] focus:outline-none"
          />
        </label>
      </div>
      <div className="max-h-[560px] overflow-auto rounded-md border border-[var(--steel)]">
        <table className="w-full text-sm">
          <thead className="sticky top-0">
            <tr className="bg-[var(--graphite)] text-left">
              {['#', 'Resource', 'Category', 'Last 30 days', 'All time', 'Last download', ''].map((h) => (
                <th key={h} className="whitespace-nowrap px-4 py-3 font-normal mono-label text-[var(--mist)]">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <Fragment key={r.slug}>
                <tr onClick={() => r.total > 0 && toggle(r.slug)} className={cn('border-t border-[var(--steel)]', r.total > 0 && 'cursor-pointer hover:bg-white/[0.03]')}>
                  <td className="px-4 py-3 tabular-nums text-[var(--mist)]">{r.n}</td>
                  <td className="px-4 py-3 text-[var(--platinum)]">{r.title}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-[var(--mist)]">{catLabel[r.category]}</td>
                  <td className="px-4 py-3 tabular-nums text-[var(--platinum)]">{r.d30}</td>
                  <td className="px-4 py-3 font-semibold tabular-nums text-[var(--platinum)]">{r.total}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-[var(--mist)]">{fmt(r.last)}</td>
                  <td className="px-4 py-3 text-right">
                    {r.total > 0 && <ChevronDown className={cn('inline h-4 w-4 text-[var(--mist)] transition-transform', open === r.slug && 'rotate-180')} />}
                  </td>
                </tr>
                {open === r.slug && (
                  <tr className="bg-white/[0.02]">
                    <td />
                    <td colSpan={6} className="px-4 pb-4 pt-1">
                      {!people[r.slug] ? (
                        <p className="text-[var(--mist)]">Loading…</p>
                      ) : (
                        <>
                          <ul className="space-y-1">
                            {people[r.slug].map((d, i) => (
                              <li key={i} className="flex flex-wrap gap-x-3 text-[var(--mist)]">
                                <span className="select-all text-[var(--platinum)]">{d.email}</span>
                                {d.name && <span>{d.name}</span>}
                                <span>{fmt(d.created_at)}</span>
                              </li>
                            ))}
                          </ul>
                          <button
                            onClick={() => saveCsv(`downloads-${r.slug}`, ['Date', 'Email', 'Name'], people[r.slug].map((d) => [d.created_at.slice(0, 10), d.email, d.name ?? '']))}
                            className="mt-3 inline-flex items-center gap-1.5 text-xs text-[var(--platinum)] underline"
                          >
                            <Download className="h-3.5 w-3.5" /> CSV for this resource
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

function Stat({ label, value, sub }: { label: string; value: number | string | undefined; sub?: string }) {
  return (
    <div className="rounded-md border border-[var(--steel)] bg-[var(--graphite)] p-4">
      <p className="mono-label text-[var(--mist)]">{label}</p>
      <p className="mt-2 font-display text-2xl tabular-nums text-[var(--platinum)]">{value ?? '…'}</p>
      {sub && <p className="mt-1 text-xs text-[var(--mist)]">{sub}</p>}
    </div>
  );
}

function Section({ title, note, action, children }: { title: string; note?: React.ReactNode; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-xl text-[var(--platinum)]">{title}</h2>
          {note && <p className="mt-1 max-w-2xl text-sm text-[var(--mist)]">{note}</p>}
        </div>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

function SimpleTable({ head, rows, empty }: { head: string[]; rows: React.ReactNode[][]; empty: string }) {
  return (
    <div className="overflow-x-auto rounded-md border border-[var(--steel)]">
      <table className="w-full text-sm">
        <thead>
          <tr className="bg-[var(--graphite)] text-left">
            {head.map((h) => (
              <th key={h} className="whitespace-nowrap px-4 py-3 font-normal mono-label text-[var(--mist)]">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={head.length} className="px-4 py-6 text-center text-[var(--mist)]">{empty}</td>
            </tr>
          ) : (
            rows.map((r, i) => (
              <tr key={i} className="border-t border-[var(--steel)]">
                {r.map((c, j) => (
                  <td key={j} className={cn('px-4 py-3', j === 0 ? '' : 'whitespace-nowrap tabular-nums text-[var(--mist)]')}>{c}</td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

function Draft() {
  return <span className="ml-2 mono-label rounded bg-[var(--steel)] px-1.5 py-0.5 text-[var(--mist)]">HIDDEN</span>;
}
