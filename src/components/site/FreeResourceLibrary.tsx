'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { ArrowRight, Check, Download, Loader2, Search, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  FREE_RESOURCE_CATEGORIES,
  FREE_RESOURCES,
  categoryLabel,
  type FreeResource,
  type FreeResourceCategory,
} from '@/lib/free-resources';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const READER_KEY = 'ai-reader'; // { name, email } — remembered so later downloads are one click

type Reader = { name: string; email: string };

function loadReader(): Reader | null {
  try {
    const r = JSON.parse(localStorage.getItem(READER_KEY) || 'null');
    return r && typeof r.email === 'string' && EMAIL_RE.test(r.email) ? { name: String(r.name || ''), email: r.email } : null;
  } catch {
    return null;
  }
}
function saveReader(r: Reader | null) {
  try {
    if (r) localStorage.setItem(READER_KEY, JSON.stringify(r));
    else localStorage.removeItem(READER_KEY);
  } catch {
    /* private mode — they'll just be asked again next time */
  }
}

function startDownload(url: string) {
  const a = document.createElement('a');
  a.href = url;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

/** The 100 free resources: topic tabs, search, cover grid and the email step. */
export function FreeResourceLibrary() {
  const params = useSearchParams();
  const [tab, setTab] = useState<'all' | FreeResourceCategory>('all');
  const [query, setQuery] = useState('');
  // /resources?get=<slug> (e.g. an expired download link) opens that resource straight away.
  const [open, setOpen] = useState<FreeResource | null>(
    () => FREE_RESOURCES.find((x) => x.slug === params.get('get')) ?? null
  );

  const counts = useMemo(() => {
    const c = new Map<string, number>();
    for (const x of FREE_RESOURCES) c.set(x.category, (c.get(x.category) ?? 0) + 1);
    return c;
  }, []);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FREE_RESOURCES.filter(
      (x) =>
        (tab === 'all' || x.category === tab) &&
        (!q || x.title.toLowerCase().includes(q) || x.subtitle.toLowerCase().includes(q))
    );
  }, [tab, query]);

  return (
    <>
      {/* Tabs + search */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Topics">
          <div className="flex w-max gap-2">
            {[{ id: 'all' as const, label: 'All' }, ...FREE_RESOURCE_CATEGORIES].map((c) => {
              const active = tab === c.id;
              const n = c.id === 'all' ? FREE_RESOURCES.length : counts.get(c.id);
              return (
                <button
                  key={c.id}
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(c.id)}
                  className={cn(
                    'whitespace-nowrap rounded-full px-5 py-2.5 text-sm transition-all duration-300',
                    active ? 'bg-white font-semibold text-black' : 'glass text-white/75 hover:text-white'
                  )}
                >
                  {c.label} <span className={active ? 'text-black/50' : 'text-white/40'}>{n}</span>
                </button>
              );
            })}
          </div>
        </div>
        <label className="relative block lg:w-80">
          <Search className="pointer-events-none absolute left-5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 100 free resources"
            aria-label="Search resources"
            className="w-full rounded-full border border-white/15 bg-white/[0.04] py-3 pl-12 pr-5 text-sm text-white placeholder:text-white/40 focus:border-white/40 focus:outline-none"
          />
        </label>
      </div>

      {/* Grid */}
      {shown.length > 0 ? (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
          {shown.map((x) => (
            <li key={x.slug}>
              {/* A real link (so search engines find every resource page); a normal click opens the quick download box. */}
              <Link
                href={`/resources/${x.slug}`}
                onClick={(e) => {
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                  e.preventDefault();
                  setOpen(x);
                }}
                className="group block w-full text-left"
                aria-label={`Get “${x.title}” free`}
              >
                <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] border border-white/10 bg-[#0a0a0a] transition-all duration-500 group-hover:-translate-y-1 group-hover:border-[var(--red)]/60 group-hover:shadow-[0_24px_60px_-24px_rgba(255,0,0,0.45)] sm:rounded-[22px]">
                  <Image
                    src={x.cover}
                    alt=""
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-semibold text-black opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:text-sm">
                    <Download className="h-4 w-4" /> Get it free
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 text-sm font-semibold leading-snug text-white sm:text-[15px]">{x.title}</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 sm:text-[11px]">
                  {categoryLabel(x.category)}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-16 text-center text-white/60">
          Nothing matches “{query}”.{' '}
          <button onClick={() => setQuery('')} className="underline hover:text-white">
            Clear search
          </button>
        </p>
      )}

      {open && <GetResource item={open} onClose={() => setOpen(null)} />}
    </>
  );
}

const onDetailPage = (item: FreeResource) =>
  typeof window !== 'undefined' && window.location.pathname.endsWith(`/resources/${item.slug}`);

/** The email step (first time) or a one-click download (remembered reader). */
export function GetResource({ item, onClose }: { item: FreeResource; onClose: () => void }) {
  // Only ever rendered in the browser (after a click or ?get=), so localStorage is safe here.
  const [reader, setReader] = useState<Reader | null>(loadReader);
  const [form, setForm] = useState({ name: '', email: '', website: '' });
  // A remembered reader starts downloading immediately.
  const [state, setState] = useState<'idle' | 'sending' | 'done'>(() => (reader ? 'sending' : 'idle'));
  const [error, setError] = useState('');
  const [url, setUrl] = useState<string | null>(null);
  const opened = useRef(0);
  const autoStarted = useRef(false);

  // Calls the API; only touches state once it answers.
  const send = useCallback(
    async (who: Reader, extra: { website?: string; elapsed_ms?: number } = {}) => {
      try {
        const res = await fetch('/api/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: who.email, name: who.name || undefined, resource: item.slug, ...extra }),
        });
        const data = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string; error?: string; errors?: Record<string, string[]> };
        if (!res.ok || !data.ok) {
          setState('idle');
          setError(data.error || data.errors?.email?.[0] || 'Something went wrong — please try again.');
          return;
        }
        saveReader(who);
        setReader(who);
        setState('done');
        if (data.url) {
          setUrl(data.url);
          startDownload(data.url);
        }
      } catch {
        setState('idle');
        setError('No connection — please try again.');
      }
    },
    [item.slug]
  );

  const request = (who: Reader, extra: { website?: string; elapsed_ms?: number } = {}) => {
    autoStarted.current = true; // the form path — don't also fire the "remembered" auto-start
    setError('');
    setState('sending');
    return send(who, extra);
  };

  // Remembered reader → download straight away (one click from the grid).
  useEffect(() => {
    if (reader && !autoStarted.current) {
      autoStarted.current = true;
      void send(reader);
    }
  }, [reader, send]);

  // Esc closes; the page behind doesn't scroll.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError('Enter your first name.');
    if (!EMAIL_RE.test(form.email.trim())) return setError('Enter a valid email address.');
    request(
      { name: form.name.trim(), email: form.email.trim() },
      { website: form.website, elapsed_ms: opened.current ? Date.now() - opened.current : undefined }
    );
  }

  function forget() {
    saveReader(null);
    setReader(null);
    setState('idle');
    setUrl(null);
  }

  const input =
    'w-full rounded-full border border-white/15 bg-black/40 px-5 py-3.5 text-sm text-white placeholder:text-white/40 focus:border-white/50 focus:outline-none';

  // Portal to <body>: the page's enter animation uses a transform, which would
  // otherwise trap this fixed overlay inside the page instead of the screen.
  return createPortal(
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center overflow-y-auto overscroll-contain bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      data-lenis-prevent
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Get ${item.title}`}
    >
      <div
        className="glass-strong relative w-full max-w-3xl overflow-hidden rounded-t-[28px] sm:rounded-[32px]"
        onClick={(e) => e.stopPropagation()}
      >
        <button onClick={onClose} className="absolute right-4 top-4 z-10 grid h-10 w-10 place-items-center rounded-full bg-black/60 text-white/80 hover:text-white" aria-label="Close">
          <X className="h-5 w-5" />
        </button>
        <div className="grid sm:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          <div className="relative hidden min-h-[440px] sm:block">
            <Image src={item.cover} alt="" fill sizes="340px" className="object-cover object-top" priority />
          </div>
          <div className="flex flex-col p-6 sm:p-9">
            <div className="flex items-center gap-4 sm:block">
              <div className="relative aspect-[4/5] w-20 shrink-0 overflow-hidden rounded-xl sm:hidden">
                <Image src={item.cover} alt="" fill sizes="80px" className="object-cover" />
              </div>
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[var(--red)]">
                  Free · {categoryLabel(item.category)}
                </p>
                <h2 className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">{item.title}</h2>
              </div>
            </div>
            <p className="mt-4 text-[15px] leading-relaxed text-white/65">{item.subtitle}</p>
            {!onDetailPage(item) && (
              <Link href={`/resources/${item.slug}`} className="mt-3 inline-flex items-center gap-1 text-sm text-white/70 underline underline-offset-4 hover:text-white">
                What’s inside <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}

            <div className="mt-auto pt-8">
              {state === 'done' ? (
                <div role="status">
                  <p className="flex items-center gap-2.5 font-semibold text-white">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[var(--red)]">
                      <Check className="h-4 w-4" />
                    </span>
                    Your download has started.
                  </p>
                  <p className="mt-2 text-sm text-white/60">
                    Didn’t start?{' '}
                    {url && (
                      <a href={url} className="font-semibold text-white underline underline-offset-4 hover:text-[var(--red)]">
                        Download the PDF
                      </a>
                    )}
                  </p>
                  {reader && (
                    <p className="mt-6 text-xs text-white/45">
                      Saved for {reader.email} — more free resources are one click away.{' '}
                      <button onClick={forget} className="underline hover:text-white">
                        Not you?
                      </button>
                    </p>
                  )}
                </div>
              ) : reader && state === 'sending' ? (
                <p className="flex items-center gap-2.5 text-white/80" role="status">
                  <Loader2 className="h-5 w-5 animate-spin" /> Preparing your download…
                </p>
              ) : (
                <form onSubmit={submit} onFocus={() => (opened.current ||= Date.now())} className="space-y-3" noValidate>
                  <p className="text-sm font-semibold text-white">Get your free copy</p>
                  <input
                    className={input}
                    placeholder="First name"
                    autoComplete="given-name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    autoFocus
                  />
                  <input
                    className={input}
                    type="email"
                    inputMode="email"
                    placeholder="Email address"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                    value={form.website}
                    onChange={(e) => setForm({ ...form, website: e.target.value })}
                  />
                  {error && <p className="px-2 text-sm text-[#ff6b6b]">{error}</p>}
                  <button
                    type="submit"
                    disabled={state === 'sending'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-black transition-colors hover:bg-[var(--red)] hover:text-white disabled:opacity-60"
                  >
                    {state === 'sending' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                    Download free PDF
                  </button>
                  <p className="text-center text-xs text-white/45">
                    You’ll also get my newsletter. Unsubscribe any time.
                  </p>
                </form>
              )}
              {reader && state === 'idle' && error && (
                <button onClick={() => request(reader)} className="mt-3 inline-flex items-center gap-1 text-sm text-white underline">
                  Try again <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
