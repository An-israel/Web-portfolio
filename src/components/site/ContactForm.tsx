'use client';

import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { ArrowUpRight, Check, Loader2, MessageCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { whatsAppTo } from '@/lib/brief';

export const CONTACT_TOPICS = ['Coaching', 'Speaking', 'Design & build', 'Brand strategy', 'Something else'];

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm({ whatsapp }: { whatsapp: string }) {
  const preset = useSearchParams().get('topic');
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    topic: CONTACT_TOPICS.find((t) => t.toLowerCase() === preset?.toLowerCase()) ?? '',
    message: '',
    website: '',
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');
  const started = useRef(0);
  useEffect(() => {
    started.current = Date.now();
  }, []);

  const set = (k: keyof typeof form, v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: '' }));
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (form.name.trim().length < 2) errs.name = 'Tell me your name.';
    if (!EMAIL_RE.test(form.email.trim())) errs.email = 'Enter a valid email so I can reply.';
    if (form.message.trim().length < 10) errs.message = 'Tell me a little more (10+ characters).';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setState('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, elapsed_ms: Date.now() - started.current }),
      });
      if (!res.ok) throw new Error(String(res.status));
      setState('sent');
    } catch {
      setState('failed');
    }
  }

  if (state === 'sent') {
    return (
      <div className="glass rounded-[32px] p-10 sm:p-14">
        <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-[var(--red)] text-[var(--on-red)]">
          <Check className="w-7 h-7" />
        </span>
        <h2 className="mt-8 font-display text-4xl font-bold tracking-tight text-white">Message received.</h2>
        <p className="mt-3 text-lg text-[var(--mist)]">
          Thanks, {form.name.split(' ')[0]}. I read every message personally and I&apos;ll reply to {form.email} soon.
        </p>
      </div>
    );
  }

  const input =
    'w-full rounded-2xl border border-white/15 bg-white/[0.04] px-5 py-4 text-white placeholder:text-white/40 focus:border-white focus:outline-none transition-colors';

  return (
    <form onSubmit={submit} className="glass rounded-[32px] p-7 sm:p-10 space-y-5" noValidate>
      <div>
        <p className="mb-3 text-sm text-[var(--mist)]">What&apos;s it about?</p>
        <div className="flex flex-wrap gap-2">
          {CONTACT_TOPICS.map((t) => (
            <button
              type="button"
              key={t}
              onClick={() => set('topic', form.topic === t ? '' : t)}
              aria-pressed={form.topic === t}
              className={cn(
                'rounded-full px-4 py-2 text-sm transition-colors',
                form.topic === t ? 'bg-white text-black font-semibold' : 'border border-white/20 text-white/80 hover:border-white'
              )}
            >
              {t}
            </button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <Field error={errors.name}>
          <input className={input} placeholder="Your name *" value={form.name} onChange={(e) => set('name', e.target.value)} autoComplete="name" />
        </Field>
        <Field error={errors.email}>
          <input className={input} type="email" placeholder="Email *" value={form.email} onChange={(e) => set('email', e.target.value)} autoComplete="email" />
        </Field>
      </div>
      <input className={input} type="tel" placeholder="Phone / WhatsApp (optional)" value={form.phone} onChange={(e) => set('phone', e.target.value)} autoComplete="tel" />
      <Field error={errors.message}>
        <textarea className={cn(input, 'min-h-[160px] resize-y')} placeholder="Tell me what you need…" value={form.message} onChange={(e) => set('message', e.target.value)} />
      </Field>
      <input type="text" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" value={form.website} onChange={(e) => set('website', e.target.value)} />

      {state === 'failed' && (
        <div className="rounded-2xl border border-[var(--red)]/60 p-5">
          <p className="text-sm text-white">Your message didn&apos;t send — nothing was saved. Try again, or send it on WhatsApp.</p>
          <a
            href={whatsAppTo(whatsapp, `Hi Aniekan, I'm ${form.name}. ${form.topic ? `(${form.topic}) ` : ''}${form.message}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-5 py-3 text-sm font-semibold text-black"
          >
            <MessageCircle className="w-4 h-4" /> Send on WhatsApp
          </a>
        </div>
      )}

      <button type="submit" disabled={state === 'sending'} className="btn-primary w-full sm:w-auto disabled:opacity-60">
        {state === 'sending' ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
        Send message <ArrowUpRight className="w-4 h-4" />
      </button>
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
