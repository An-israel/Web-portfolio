'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, EyeOff, ExternalLink, Loader2, Reply, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { checkSave, notify } from '@/lib/admin-client';
import { m } from '@/lib/links';
import { MonoLabel } from '@/components/site/MonoLabel';
import { cn } from '@/lib/utils';
import type { Database } from '@/types/database';

// Blog comments: approve held ones (they contain a link), hide or delete
// spam, and reply — your reply shows under the comment, tagged "Author".

type Row = Database['public']['Tables']['post_comments']['Row'];
type Post = { id: string; slug: string; title: string };
type Filter = 'pending' | 'approved' | 'hidden' | 'all';

const AUTHOR_NAME = 'Aniekan Israel';

export default function CommentsAdmin() {
  const [rows, setRows] = useState<Row[]>([]);
  const [posts, setPosts] = useState<Map<string, Post>>(new Map());
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<Filter>('all');
  const [postFilter, setPostFilter] = useState('all');

  useEffect(() => {
    const db = createClient();
    Promise.all([
      db.from('post_comments').select('*').order('created_at', { ascending: false }).limit(2000),
      db.from('posts').select('id, slug, title'),
    ]).then(([c, p]) => {
      if (c.error) {
        notify(/relation|does not exist|schema cache/i.test(c.error.message) ? 'Run migration 0019_engagement.sql in Supabase to turn on comments.' : c.error.message);
      }
      const list = (c.data ?? []) as Row[];
      setRows(list);
      setPosts(new Map((p.data ?? []).map((x) => [x.id, x as Post])));
      if (list.some((r) => r.status === 'pending')) setFilter('pending');
      setLoading(false);
    });
  }, []);

  const visitorComments = useMemo(() => rows.filter((r) => !r.is_admin), [rows]);
  const counts = useMemo(() => {
    const n = { pending: 0, approved: 0, hidden: 0, all: visitorComments.length };
    for (const r of visitorComments) n[r.status]++;
    return n;
  }, [visitorComments]);

  const shown = useMemo(
    () => visitorComments.filter((r) => (filter === 'all' || r.status === filter) && (postFilter === 'all' || r.post_id === postFilter)),
    [visitorComments, filter, postFilter]
  );
  const repliesTo = (id: string) => rows.filter((r) => r.parent_id === id).sort((a, b) => a.created_at.localeCompare(b.created_at));
  const postsWithComments = useMemo(() => {
    const ids = [...new Set(visitorComments.map((r) => r.post_id))];
    return ids.map((id) => posts.get(id)).filter(Boolean) as Post[];
  }, [visitorComments, posts]);

  async function setStatus(r: Row, status: Row['status']) {
    const prev = r.status;
    setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, status } : x)));
    const res = await createClient().from('post_comments').update({ status }).eq('id', r.id);
    checkSave(res, { publicChange: false, revert: () => setRows((rs) => rs.map((x) => (x.id === r.id ? { ...x, status: prev } : x))) });
  }

  async function remove(r: Row) {
    if (!confirm(`Delete this comment from ${r.name}${repliesTo(r.id).length ? ' and your reply' : ''}? This can't be undone.`)) return;
    const res = await createClient().from('post_comments').delete().eq('id', r.id);
    if (checkSave(res, { publicChange: false })) setRows((rs) => rs.filter((x) => x.id !== r.id && x.parent_id !== r.id));
  }

  async function reply(parent: Row, body: string): Promise<boolean> {
    const db = createClient();
    const { data, error } = await db
      .from('post_comments')
      .insert({ post_id: parent.post_id, parent_id: parent.id, name: AUTHOR_NAME, email: null, body, is_admin: true, status: 'approved' })
      .select('*')
      .single();
    if (!checkSave({ error }, { publicChange: false })) return false;
    // Replying to a held comment approves it, so the conversation shows.
    if (parent.status !== 'approved') await setStatus(parent, 'approved');
    setRows((rs) => [data as Row, ...rs]);
    notify('Reply posted.', 'success');
    return true;
  }

  return (
    <div className="max-w-4xl">
      <h1 className="font-display text-3xl text-[var(--platinum)] mb-1">Comments</h1>
      <MonoLabel className="text-[var(--mist)]">
        {counts.all} COMMENTS · {counts.pending} WAITING APPROVAL — COMMENTS WITH LINKS WAIT HERE UNTIL YOU APPROVE THEM
      </MonoLabel>

      <div className="mt-6 flex flex-wrap items-center gap-2">
        {(
          [
            ['pending', 'Needs approval'],
            ['approved', 'Live'],
            ['hidden', 'Hidden'],
            ['all', 'All'],
          ] as [Filter, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={cn(
              'mono-label rounded-md border px-3 py-1.5',
              filter === k ? 'border-[var(--silver)] text-[var(--platinum)]' : 'border-[var(--steel)] text-[var(--mist)]',
              k === 'pending' && counts.pending > 0 && 'text-[#FFD159]'
            )}
          >
            {label} ({counts[k]})
          </button>
        ))}
        {postsWithComments.length > 1 && (
          <select
            value={postFilter}
            onChange={(e) => setPostFilter(e.target.value)}
            className="ml-auto max-w-[280px] rounded-md border border-[var(--steel)] bg-[var(--graphite)] px-3 py-2 text-sm text-[var(--platinum)]"
          >
            <option value="all">All posts</option>
            {postsWithComments.map((p) => (
              <option key={p.id} value={p.id}>{p.title}</option>
            ))}
          </select>
        )}
      </div>

      {loading ? (
        <p className="mt-10 text-[var(--mist)]">Loading…</p>
      ) : shown.length === 0 ? (
        <p className="mt-10 text-[var(--mist)]">
          {filter === 'pending' ? 'Nothing waiting for approval.' : 'No comments yet. They appear here as soon as readers post them.'}
        </p>
      ) : (
        <ul className="mt-6 space-y-4">
          {shown.map((r) => (
            <CommentItem
              key={r.id}
              r={r}
              post={posts.get(r.post_id)}
              replies={repliesTo(r.id)}
              onStatus={setStatus}
              onDelete={remove}
              onReply={reply}
            />
          ))}
        </ul>
      )}
    </div>
  );
}

function CommentItem({
  r,
  post,
  replies,
  onStatus,
  onDelete,
  onReply,
}: {
  r: Row;
  post?: Post;
  replies: Row[];
  onStatus: (r: Row, s: Row['status']) => void;
  onDelete: (r: Row) => void;
  onReply: (r: Row, body: string) => Promise<boolean>;
}) {
  const [replying, setReplying] = useState(false);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);

  const send = async () => {
    if (!text.trim()) return;
    setSending(true);
    const ok = await onReply(r, text.trim());
    setSending(false);
    if (ok) {
      setText('');
      setReplying(false);
    }
  };

  const btn = 'inline-flex items-center gap-1.5 rounded-md border border-[var(--steel)] px-3 py-1.5 text-xs text-[var(--platinum)] hover:border-[var(--silver)]';

  return (
    <li className={cn('rounded-md border bg-[var(--graphite)] p-5', r.status === 'pending' ? 'border-[#FFD159]/60' : 'border-[var(--steel)]', r.status === 'hidden' && 'opacity-60')}>
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
        <span className="font-semibold text-[var(--platinum)]">{r.name}</span>
        {r.email && <a href={`mailto:${r.email}`} className="select-all text-[var(--mist)] hover:underline">{r.email}</a>}
        <span className="text-[var(--mist)]">{new Date(r.created_at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}</span>
        {r.status !== 'approved' && (
          <span className={cn('mono-label rounded px-2 py-0.5', r.status === 'pending' ? 'bg-[#FFD159]/15 text-[#FFD159]' : 'bg-[var(--steel)] text-[var(--mist)]')}>
            {r.status === 'pending' ? 'WAITING APPROVAL' : 'HIDDEN'}
          </span>
        )}
      </div>
      {post && (
        <a href={m(`/blog/${post.slug}#comments`)} target="_blank" rel="noopener" className="mt-1 inline-flex items-center gap-1 text-xs text-[var(--mist)] hover:text-[var(--platinum)]">
          on “{post.title}” <ExternalLink className="h-3 w-3" />
        </a>
      )}
      <p className="mt-3 whitespace-pre-wrap break-words text-[var(--platinum)]">{r.body}</p>

      {replies.length > 0 && (
        <ul className="mt-4 space-y-2 border-l-2 border-[var(--red)]/50 pl-4">
          {replies.map((x) => (
            <li key={x.id} className="text-sm">
              <span className="mono-label text-[#ff6b6b]">YOUR REPLY</span>{' '}
              <span className="text-[var(--mist)]">{new Date(x.created_at).toLocaleDateString('en-GB', { dateStyle: 'medium' })}</span>
              <p className="mt-1 whitespace-pre-wrap text-[var(--platinum)]">{x.body}</p>
              <button onClick={() => onDelete(x)} className="mt-1 text-xs text-[var(--mist)] hover:text-[var(--red)]">Delete reply</button>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-4 flex flex-wrap gap-2">
        {r.status !== 'approved' && (
          <button onClick={() => onStatus(r, 'approved')} className={cn(btn, 'border-[var(--white)] bg-[var(--white)] font-semibold !text-[var(--obsidian)]')}>
            <Check className="h-3.5 w-3.5" /> Approve
          </button>
        )}
        <button onClick={() => setReplying((v) => !v)} className={btn}>
          <Reply className="h-3.5 w-3.5" /> Reply
        </button>
        {r.status !== 'hidden' && (
          <button onClick={() => onStatus(r, 'hidden')} className={btn}>
            <EyeOff className="h-3.5 w-3.5" /> Hide
          </button>
        )}
        <button onClick={() => onDelete(r)} className={cn(btn, 'hover:border-[var(--red)] hover:text-[var(--red)]')}>
          <Trash2 className="h-3.5 w-3.5" /> Delete
        </button>
      </div>

      {replying && (
        <div className="mt-4">
          <textarea
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={`Reply to ${r.name.split(' ')[0]}…`}
            maxLength={3000}
            className="min-h-[100px] w-full rounded-md border border-[var(--steel)] bg-[var(--obsidian)] p-3 text-sm text-[var(--platinum)] placeholder:text-[var(--mist)] focus:border-[var(--silver)] focus:outline-none"
          />
          <div className="mt-2 flex items-center gap-3">
            <button
              onClick={send}
              disabled={sending || !text.trim()}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--white)] px-4 py-2 text-sm font-semibold text-[var(--obsidian)] disabled:opacity-50"
            >
              {sending && <Loader2 className="h-4 w-4 animate-spin" />} Post reply
            </button>
            <span className="text-xs text-[var(--mist)]">
              Shows publicly under their comment as “{AUTHOR_NAME} · Author”{r.status !== 'approved' ? ' and approves their comment' : ''}.
            </span>
          </div>
        </div>
      )}
    </li>
  );
}
