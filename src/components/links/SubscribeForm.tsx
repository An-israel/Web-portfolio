'use client';

import { useRef, useState } from 'react';
import { ArrowRight, Check, Download, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Email capture used twice on /links:
 *  - newsletter (no freebieId): saves the email, then says thanks
 *  - freebie: saves the email, then reveals (and opens) the download link
 */
export function SubscribeForm({
  freebieId,
  resource,
  linkId,
  cta = 'Subscribe',
  compact,
  autoFocus,
  preview,
}: {
  freebieId?: string;
  /** Slug of one of the 100 free resources: returns its signed download. */
  resource?: string;
  /** The /links card this form sits on (counts the sign-up as a click). */
  linkId?: string;
  /** Admin live preview: looks real, never submits. */
  preview?: boolean;
  cta?: string;
  compact?: boolean;
  autoFocus?: boolean;
}) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [hp, setHp] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'done'>('idle');
  const [error, setError] = useState('');
  const [download, setDownload] = useState<string | null>(null);
  const opened = useRef(0);

  function markOpened() {
    if (!opened.current) opened.current = Date.now();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (preview) return;
    setError('');
    if (!EMAIL_RE.test(email.trim())) return setError('Enter a valid email address.');
    setState('sending');
    try {
      const res = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email.trim(),
          name: name.trim() || undefined,
          freebie_id: freebieId,
          resource,
          link_id: linkId,
          website: hp,
          elapsed_ms: opened.current ? Date.now() - opened.current : undefined,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; url?: string | null; error?: string };
      if (!res.ok || !data.ok) {
        setState('idle');
        return setError(data.error || 'Something went wrong — please try again.');
      }
      setState('done');
      if (data.url) {
        setDownload(data.url);
        window.open(data.url, '_blank', 'noopener');
      }
    } catch {
      setState('idle');
      setError('No connection — please try again.');
    }
  }

  if (state === 'done') {
    return (
      <div className="rounded-2xl bg-white/[0.06] border border-white/10 p-4" role="status">
        <p className="flex items-center gap-2 text-sm font-semibold text-white">
          <span className="grid h-6 w-6 place-items-center rounded-full bg-[var(--red)]">
            <Check className="w-3.5 h-3.5" />
          </span>
          {freebieId || resource ? 'Unlocked — enjoy!' : 'You’re in. Check your inbox soon.'}
        </p>
        {download && (
          <a
            href={download}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-[var(--red)] hover:text-[var(--on-red)] transition-colors"
          >
            <Download className="w-4 h-4" /> Download now
          </a>
        )}
        {(freebieId || resource) && !download && (
          <p className="mt-2 text-xs text-white/60">I’ll send it to your email shortly.</p>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={submit} onFocus={markOpened} className="space-y-2.5" noValidate>
      {!compact && (
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="First name (optional)"
          autoComplete="given-name"
          className="w-full rounded-full border border-white/15 bg-black/40 px-5 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/50 focus:outline-none"
        />
      )}
      <div className="flex gap-2">
        <input
          type="email"
          inputMode="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email"
          autoComplete="email"
          autoFocus={autoFocus}
          aria-label="Your email"
          aria-invalid={Boolean(error)}
          className="min-w-0 flex-1 rounded-full border border-white/15 bg-black/40 px-5 py-3 text-sm text-white placeholder:text-white/40 focus:border-white/50 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state === 'sending'}
          className={cn(
            'inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-white px-5 py-3 text-sm font-semibold text-black',
            'hover:bg-[var(--red)] hover:text-[var(--on-red)] transition-colors disabled:opacity-60'
          )}
        >
          {state === 'sending' ? <Loader2 className="w-4 h-4 animate-spin" /> : <ArrowRight className="w-4 h-4" />}
          <span className="hidden min-[380px]:inline">{cta}</span>
        </button>
      </div>
      {/* Honeypot — hidden from people, filled in by bots. */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
        value={hp}
        onChange={(e) => setHp(e.target.value)}
      />
      {error && <p className="px-2 text-xs text-[#ff6b6b]">{error}</p>}
    </form>
  );
}
