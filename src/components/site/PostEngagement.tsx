'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Heart, Loader2, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

// Likes + comments under a blog post. Data comes from /api/blog/[slug]/…
// in the browser so the post page itself stays statically cached.

type Comment = {
  id: string;
  parent_id: string | null;
  name: string;
  body: string;
  is_admin: boolean;
  created_at: string;
};

const VISITOR_KEY = 'ai-visitor';
const READER_KEY = 'ai-reader'; // shared with the free-resources library: { name, email }

function visitorId(): string {
  try {
    let v = localStorage.getItem(VISITOR_KEY);
    if (!v || !/^[A-Za-z0-9-]{8,64}$/.test(v)) {
      v = crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
      localStorage.setItem(VISITOR_KEY, v);
    }
    return v;
  } catch {
    return '';
  }
}

function when(iso: string): string {
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs} h ago`;
  const days = Math.round(hrs / 24);
  if (days < 7) return `${days} d ago`;
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function PostEngagement({ slug }: { slug: string }) {
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loaded, setLoaded] = useState(false);
  const visitor = useRef('');

  useEffect(() => {
    visitor.current = visitorId();
    const ctrl = new AbortController();
    fetch(`/api/blog/${encodeURIComponent(slug)}/engage?v=${encodeURIComponent(visitor.current)}`, { signal: ctrl.signal })
      .then((r) => r.json())
      .then((d) => {
        if (!d?.ok) return;
        setLikes(d.likes ?? 0);
        setLiked(Boolean(d.liked));
        setComments(Array.isArray(d.comments) ? d.comments : []);
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
    return () => ctrl.abort();
  }, [slug]);

  const toggleLike = async () => {
    if (!visitor.current) return;
    const next = !liked;
    setLiked(next);
    setLikes((n) => Math.max(0, n + (next ? 1 : -1)));
    try {
      const r = await fetch(`/api/blog/${encodeURIComponent(slug)}/like`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ visitor: visitor.current, like: next }),
      });
      const d = await r.json();
      if (!d?.ok) throw new Error();
      if (typeof d.likes === 'number') setLikes(d.likes);
    } catch {
      setLiked(!next);
      setLikes((n) => Math.max(0, n + (next ? -1 : 1)));
    }
  };

  const threads = useMemo(() => {
    const top = comments.filter((c) => !c.parent_id);
    const replies = (id: string) => comments.filter((c) => c.parent_id === id);
    return top.map((c) => ({ ...c, replies: replies(c.id) }));
  }, [comments]);

  const added = useCallback((c: Comment) => setComments((list) => [...list, c]), []);

  return (
    <div className="mt-10">
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={toggleLike}
          aria-pressed={liked}
          aria-label={liked ? 'Unlike this post' : 'Like this post'}
          className={cn(
            'inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-semibold transition-colors',
            liked ? 'border-[var(--red)] bg-[var(--red)] text-[var(--on-red)]' : 'border-white/20 text-white hover:border-white'
          )}
        >
          <Heart className={cn('h-4 w-4 transition-transform', liked && 'scale-110 fill-current')} />
          {liked ? 'Liked' : 'Like'}
          <span className={cn('tabular-nums', liked ? 'opacity-90' : 'text-white/55')}>{loaded ? likes : '·'}</span>
        </button>
        <a href="#comments" className="inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-sm font-semibold text-white hover:border-white">
          <MessageCircle className="h-4 w-4" />
          Comment
          <span className="tabular-nums text-white/55">{loaded ? threads.length : '·'}</span>
        </a>
      </div>

      <section id="comments" className="mt-14 scroll-mt-28" aria-labelledby="comments-title">
        <h2 id="comments-title" className="font-display text-3xl font-bold tracking-tight text-white">
          Comments{threads.length > 0 && <span className="text-white/40"> ({threads.length})</span>}
        </h2>

        {loaded && threads.length === 0 && <p className="mt-3 text-white/55">No comments yet. Be the first to share your thoughts.</p>}

        <ul className="mt-8 space-y-6">
          {threads.map((c) => (
            <li key={c.id}>
              <CommentCard c={c} />
              {c.replies.length > 0 && (
                <ul className="mt-3 space-y-3 border-l border-white/15 pl-4 sm:ml-6 sm:pl-6">
                  {c.replies.map((r) => (
                    <li key={r.id}>
                      <CommentCard c={r} />
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>

        <CommentForm slug={slug} onAdded={added} />
      </section>
    </div>
  );
}

function CommentCard({ c }: { c: Comment }) {
  return (
    <article className={cn('rounded-[20px] border p-5', c.is_admin ? 'border-[var(--red)]/40 bg-[var(--red)]/[0.06]' : 'border-white/10 bg-white/[0.03]')}>
      <header className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-sm font-bold text-white" aria-hidden>
          {c.name.trim().charAt(0).toUpperCase()}
        </span>
        <span className="font-semibold text-white">{c.name}</span>
        {c.is_admin && <span className="rounded-full bg-[var(--red)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--on-red)]">Author</span>}
        <time dateTime={c.created_at} className="text-xs text-white/45">
          {when(c.created_at)}
        </time>
      </header>
      <p className="mt-3 whitespace-pre-wrap break-words leading-relaxed text-white/80">{c.body}</p>
    </article>
  );
}

function CommentForm({ slug, onAdded }: { slug: string; onAdded: (c: Comment) => void }) {
  const [form, setForm] = useState({ name: '', email: '', body: '', website: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'posted' | 'held' | 'failed'>('idle');
  const [error, setError] = useState('');
  const started = useRef(0);

  const prefilled = useRef(false);

  useEffect(() => {
    started.current = Date.now();
  }, []);

  // Fill in the name + email a returning reader used before (comments or free downloads).
  const prefill = () => {
    if (prefilled.current) return;
    prefilled.current = true;
    try {
      const r = JSON.parse(localStorage.getItem(READER_KEY) || 'null');
      if (r?.email) setForm((f) => (f.name || f.email ? f : { ...f, name: r.name || '', email: r.email }));
    } catch {
      /* ignore */
    }
  };

  const set = (k: keyof typeof form, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Tell me your name';
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) errs.email = 'Enter a valid email';
    if (form.body.trim().length < 2) errs.body = 'Write a comment first';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setState('sending');
    setError('');
    try {
      const r = await fetch(`/api/blog/${encodeURIComponent(slug)}/comment`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, elapsed_ms: Date.now() - started.current }),
      });
      const d = await r.json().catch(() => ({}));
      if (!d?.ok) {
        if (d?.errors) setErrors(Object.fromEntries(Object.entries(d.errors).map(([k, v]) => [k, (v as string[])[0]])));
        setError(d?.error || (d?.errors ? '' : 'Your comment did not post. Please try again.'));
        setState('failed');
        return;
      }
      try {
        localStorage.setItem(READER_KEY, JSON.stringify({ name: form.name.trim(), email: form.email.trim() }));
      } catch {
        /* ignore */
      }
      if (d.comment) onAdded(d.comment);
      setForm((f) => ({ ...f, body: '' }));
      started.current = Date.now();
      setState(d.status === 'pending' ? 'held' : 'posted');
    } catch {
      setError('Your comment did not post. Please check your connection and try again.');
      setState('failed');
    }
  };

  const input =
    'w-full rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-4 text-white placeholder:text-white/40 focus:border-white focus:outline-none transition-colors';

  return (
    <form onSubmit={submit} onFocus={prefill} noValidate className="glass mt-10 space-y-4 rounded-[24px] p-6 sm:p-8">
      <p className="font-display text-xl font-bold text-white">Leave a comment</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field error={errors.name}>
          <input className={input} placeholder="Your name *" value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" maxLength={80} />
        </Field>
        <Field error={errors.email}>
          <input className={input} type="email" placeholder="Email * (never shown)" value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" maxLength={200} />
        </Field>
      </div>
      <Field error={errors.body}>
        <textarea
          className={cn(input, 'min-h-[130px] resize-y')}
          placeholder="What did you think?"
          value={form.body}
          onChange={(e) => set('body', e.target.value)}
          maxLength={3000}
        />
      </Field>
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.website} onChange={(e) => set('website', e.target.value)} />

      {state === 'posted' && <p className="text-sm text-white" role="status">Thanks! Your comment is live.</p>}
      {state === 'held' && (
        <p className="text-sm text-[#FFD159]" role="status">
          Thanks! Your comment includes a link, so it will appear after approval.
        </p>
      )}
      {state === 'failed' && error && <p className="text-sm text-[var(--red)]" role="alert">{error}</p>}

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-white/45">Your email stays private. You&apos;ll also get my newsletter; unsubscribe any time.</p>
        <button type="submit" disabled={state === 'sending'} className="btn-primary disabled:opacity-60">
          {state === 'sending' && <Loader2 className="h-4 w-4 animate-spin" />}
          Post comment <ArrowUpRight className="h-4 w-4" />
        </button>
      </div>
    </form>
  );
}

function Field({ error, children }: { error?: string; children: React.ReactNode }) {
  return (
    <div>
      {children}
      {error && <p className="mt-2 text-sm text-[var(--red)]">{error}</p>}
    </div>
  );
}
