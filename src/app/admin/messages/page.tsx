'use client';

import { useEffect, useState } from 'react';
import { Mail, MessageCircle, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { checkSave } from '@/lib/admin-client';
import { whatsAppTo } from '@/lib/brief';
import { MonoLabel } from '@/components/site/MonoLabel';
import { cn } from '@/lib/utils';
import type { ContactMessage } from '@/types';

export default function MessagesAdmin() {
  const [rows, setRows] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState<string | null>(null);
  const [filter, setFilter] = useState<'all' | 'unread'>('all');

  function load() {
    return createClient()
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data }) => {
        setRows((data || []) as unknown as ContactMessage[]);
        setLoading(false);
      });
  }
  useEffect(() => {
    load();
  }, []);

  async function markRead(m: ContactMessage, is_read: boolean) {
    setRows((rs) => rs.map((r) => (r.id === m.id ? { ...r, is_read } : r)));
    const res = await createClient().from('contact_messages').update({ is_read } as never).eq('id', m.id);
    checkSave(res, { revert: load, publicChange: false });
  }

  function toggle(m: ContactMessage) {
    const next = open === m.id ? null : m.id;
    setOpen(next);
    if (next && !m.is_read) markRead(m, true);
  }

  async function remove(m: ContactMessage) {
    if (!confirm(`Delete the message from ${m.name}?`)) return;
    const res = await createClient().from('contact_messages').delete().eq('id', m.id);
    if (checkSave(res, { publicChange: false })) setRows((rs) => rs.filter((r) => r.id !== m.id));
  }

  const unread = rows.filter((r) => !r.is_read).length;
  const shown = filter === 'unread' ? rows.filter((r) => !r.is_read) : rows;

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-3xl text-[var(--platinum)] mb-1">Messages</h1>
      <MonoLabel className="text-[var(--mist)]">
        {rows.length} TOTAL · {unread} UNREAD — FROM THE CONTACT FORM ON ANYISRAEL.COM
      </MonoLabel>

      <div className="mt-6 flex gap-2">
        {(['all', 'unread'] as const).map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={cn(
              'mono-label rounded-md px-3 py-1.5 border',
              filter === f ? 'border-[var(--silver)] text-[var(--platinum)]' : 'border-[var(--steel)] text-[var(--mist)]'
            )}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="mt-4 space-y-3">
        {loading && <p className="text-[var(--mist)]">Loading…</p>}
        {shown.map((m) => {
          const isOpen = open === m.id;
          return (
            <div
              key={m.id}
              className={cn(
                'rounded-md border bg-[var(--graphite)]',
                m.is_read ? 'border-[var(--steel)]' : 'border-[var(--silver)]'
              )}
            >
              <button onClick={() => toggle(m)} className="w-full text-left p-4 flex items-start gap-3">
                <span
                  className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', m.is_read ? 'bg-transparent' : 'bg-[var(--red)]')}
                  aria-label={m.is_read ? undefined : 'Unread'}
                />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap items-baseline gap-x-2">
                    <span className={cn('text-sm', m.is_read ? 'text-[var(--platinum)]' : 'text-white font-semibold')}>{m.name}</span>
                    {m.topic && <span className="mono-label text-[var(--mist)]">{m.topic}</span>}
                    <span className="ml-auto mono-label text-[var(--mist)]">
                      {new Date(m.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}
                    </span>
                  </span>
                  <span className={cn('mt-1 block text-sm text-[var(--mist)]', !isOpen && 'line-clamp-1')}>
                    {isOpen ? null : m.message}
                  </span>
                </span>
              </button>

              {isOpen && (
                <div className="px-4 pb-4 pl-9">
                  <p className="text-sm text-[var(--platinum)] whitespace-pre-wrap leading-relaxed">{m.message}</p>
                  <div className="mt-4 text-xs text-[var(--mist)] space-y-1">
                    <p>Email: <span className="text-[var(--platinum)] select-all">{m.email}</span></p>
                    {m.phone && <p>Phone: <span className="text-[var(--platinum)] select-all">{m.phone}</span></p>}
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    <a
                      href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.topic || 'your message'}`)}`}
                      className="inline-flex items-center gap-2 rounded-md bg-[var(--white)] text-[var(--obsidian)] px-4 py-2 text-sm font-semibold"
                    >
                      <Mail className="w-4 h-4" /> Reply by email
                    </a>
                    {m.phone && (
                      <a
                        href={whatsAppTo(m.phone, `Hi ${m.name.split(' ')[0]}, it's Aniekan — thanks for your message.`)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-md bg-[#25D366] text-black px-4 py-2 text-sm font-semibold"
                      >
                        <MessageCircle className="w-4 h-4" /> WhatsApp
                      </a>
                    )}
                    <button onClick={() => markRead(m, false)} className="mono-label text-[var(--mist)] hover:text-[var(--platinum)]">
                      Mark unread
                    </button>
                    <button onClick={() => remove(m)} className="ml-auto text-[var(--mist)] hover:text-[var(--danger)]" aria-label="Delete">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
        {!loading && shown.length === 0 && (
          <p className="text-center text-[var(--mist)] py-10">
            {filter === 'unread' ? 'All caught up.' : 'No messages yet.'}
          </p>
        )}
      </div>
    </div>
  );
}
