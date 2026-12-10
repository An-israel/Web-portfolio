'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ExternalLink, Loader2, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { checkSave, notify } from '@/lib/admin-client';
import { compressImage } from '@/lib/image-compress';
import { RichEditor } from '@/components/admin/RichEditor';
import { MonoLabel } from '@/components/site/MonoLabel';
import { BLOG_TOPICS, POST_MODES, slugify, stripHtml, summaryOf } from '@/lib/blog';
import { adm, m } from '@/lib/links';
import type { Post, PostMode } from '@/types';

type Draft = Omit<Post, 'id' | 'created_at' | 'updated_at'> & { id?: string };

const URL_RE = /^https?:\/\/\S+$/i;
const input =
  'w-full rounded-md border border-[var(--steel)] bg-[var(--obsidian)] px-4 py-2.5 text-sm text-[var(--platinum)] placeholder:text-[var(--mist)] focus:border-[var(--silver)] focus:outline-none';

/** ISO → value for <input type="datetime-local"> in the browser's time zone. */
function toLocal(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

const blank = (): Draft => ({
  slug: '',
  title: '',
  excerpt: '',
  cover_url: null,
  body_html: '',
  topic: BLOG_TOPICS[0],
  mode: 'original',
  original_url: null,
  outlet: null,
  seo_title: null,
  seo_description: null,
  published: false,
  published_at: new Date().toISOString(),
});

export default function PostEditor({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const isNew = id === 'new';
  const router = useRouter();
  const [d, setD] = useState<Draft>(blank);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [loading, setLoading] = useState(!isNew);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [now] = useState(() => Date.now());

  useEffect(() => {
    if (isNew) return;
    createClient()
      .from('posts')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data }) => {
        if (data) setD(data as unknown as Draft);
        setLoading(false);
      });
  }, [id, isNew]);

  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setD((prev) => ({ ...prev, [k]: v }));

  function setTitle(title: string) {
    setD((prev) => ({ ...prev, title, slug: slugTouched ? prev.slug : slugify(title) }));
  }

  async function uploadImage(original: File): Promise<string | null> {
    setError('');
    setUploading(true);
    const file = await compressImage(original, 2000);
    const supabase = createClient();
    const path = `blog/${d.slug || 'post'}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${file.name.split('.').pop()}`;
    const { error: upErr } = await supabase.storage.from('project-media').upload(path, file, { upsert: true });
    setUploading(false);
    if (upErr) {
      setError(upErr.message);
      return null;
    }
    return supabase.storage.from('project-media').getPublicUrl(path).data.publicUrl;
  }

  async function save(publish?: boolean) {
    setError('');
    const next = { ...d, published: publish ?? d.published, slug: slugify(d.slug || d.title) };
    if (!next.title.trim()) return setError('Give the post a title.');
    if (!next.slug) return setError('The web address can’t be empty.');
    if (next.mode !== 'original' && !URL_RE.test(next.original_url ?? ''))
      return setError('Paste the link to the original article (https://…).');
    if (next.mode !== 'linkout' && next.published && stripHtml(next.body_html).length < 40)
      return setError('Write the article (or paste it in) before publishing.');

    const payload = {
      slug: next.slug,
      title: next.title.trim(),
      excerpt: next.excerpt?.trim() || null,
      cover_url: next.cover_url || null,
      body_html: next.mode === 'linkout' ? '' : next.body_html,
      topic: next.topic,
      mode: next.mode,
      original_url: next.mode === 'original' ? null : next.original_url?.trim() || null,
      outlet: next.mode === 'original' ? null : next.outlet?.trim() || null,
      seo_title: next.seo_title?.trim() || null,
      seo_description: next.seo_description?.trim() || null,
      published: next.published,
      published_at: next.published_at,
    };
    setSaving(true);
    const supabase = createClient();
    const res = d.id
      ? await supabase.from('posts').update(payload).eq('id', d.id).select('id').maybeSingle()
      : await supabase.from('posts').insert(payload).select('id').maybeSingle();
    setSaving(false);
    if (res.error) {
      return setError(
        /duplicate|unique/i.test(res.error.message)
          ? 'Another post already uses this web address — change the slug.'
          : res.error.message
      );
    }
    checkSave(res);
    setD(next);
    notify(next.published ? 'Published — live on the blog.' : 'Saved as a draft.', 'success');
    if (!d.id && res.data?.id) router.replace(adm(`/blog/${res.data.id}`));
  }

  async function remove() {
    if (!d.id || !confirm(`Delete “${d.title}”? This can’t be undone.`)) return;
    const res = await createClient().from('posts').delete().eq('id', d.id);
    if (checkSave(res)) router.push(adm('/blog'));
  }

  if (loading) return <p className="text-[var(--mist)]">Loading…</p>;

  const seoTitle = d.seo_title || d.title || 'Post title';
  const seoDesc = summaryOf({ excerpt: d.excerpt, seo_description: d.seo_description, body_html: d.body_html });
  const live = d.published && new Date(d.published_at).getTime() <= now;
  const external = d.mode !== 'original';

  return (
    <div className="max-w-3xl">
      <Link href={adm('/blog')} className="mono-label inline-flex items-center gap-1.5 text-[var(--mist)] hover:text-[var(--platinum)]">
        <ArrowLeft className="h-3.5 w-3.5" /> All posts
      </Link>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-3xl text-[var(--platinum)]">{isNew ? 'New post' : 'Edit post'}</h1>
        {d.id && live && (
          <a
            href={d.mode === 'linkout' ? d.original_url ?? '#' : m(`/blog/${d.slug}`)}
            target="_blank"
            rel="noopener noreferrer"
            className="mono-label inline-flex items-center gap-1.5 text-[var(--silver)] hover:text-white"
          >
            View <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      <div className="mt-8 space-y-6">
        <Field label="Type of post">
          <select className={input} value={d.mode} onChange={(e) => set('mode', e.target.value as PostMode)}>
            {POST_MODES.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </Field>

        {external && (
          <div className="grid gap-4 rounded-md border border-[var(--steel)] p-4 sm:grid-cols-2">
            <Field label="Link to the original article *" className="sm:col-span-2">
              <input className={input} placeholder="https://medium.com/@an_yisrael/…" value={d.original_url ?? ''} onChange={(e) => set('original_url', e.target.value)} />
            </Field>
            <Field label="Where it was published">
              <input className={input} placeholder="Medium, LinkedIn, TechCabal…" value={d.outlet ?? ''} onChange={(e) => set('outlet', e.target.value)} />
            </Field>
            <Field label="Original publish date">
              <input
                type="datetime-local"
                className={input}
                value={toLocal(d.published_at)}
                onChange={(e) => e.target.value && set('published_at', new Date(e.target.value).toISOString())}
              />
            </Field>
            <p className="text-xs text-[var(--mist)] sm:col-span-2">
              {d.mode === 'republish'
                ? 'The full article shows here with “Originally published on…”. Search engines are told the original is the main copy, so there’s no duplicate-content penalty.'
                : 'Shows as a card on your blog that opens the original. Tip: on the other site, link back to anyisrael.com in your bio or at the end — that’s a backlink.'}
            </p>
          </div>
        )}

        <Field label="Title *">
          <input className={`${input} !text-lg`} value={d.title} onChange={(e) => setTitle(e.target.value)} placeholder="A clear title with the words people would search for" />
        </Field>

        {d.mode !== 'linkout' && (
          <Field label="Web address">
            <div className="flex items-center gap-1 text-sm text-[var(--mist)]">
              <span className="shrink-0">anyisrael.com/blog/</span>
              <input
                className={input}
                value={d.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set('slug', e.target.value);
                }}
                onBlur={() => set('slug', slugify(d.slug))}
              />
            </div>
          </Field>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Topic">
            <select className={input} value={d.topic} onChange={(e) => set('topic', e.target.value)}>
              {[...new Set([...BLOG_TOPICS, d.topic])].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </Field>
          <Field label="Cover image (1600×900 works best)">
            <div className="flex items-center gap-3">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {d.cover_url && <img src={d.cover_url} alt="" className="h-11 w-16 rounded object-cover" />}
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                className="min-w-0 text-xs text-[var(--mist)]"
                onChange={async (e) => {
                  const f = e.target.files?.[0];
                  if (f) {
                    const url = await uploadImage(f);
                    if (url) set('cover_url', url);
                  }
                }}
              />
              {d.cover_url && (
                <button type="button" onClick={() => set('cover_url', null)} className="mono-label text-[var(--mist)] hover:text-[var(--danger)]">
                  Remove
                </button>
              )}
            </div>
          </Field>
        </div>

        <Field label={`Short summary — shown on cards and under the title (${(d.excerpt ?? '').length}/200)`}>
          <textarea className={`${input} resize-y`} rows={2} maxLength={260} value={d.excerpt ?? ''} onChange={(e) => set('excerpt', e.target.value)} />
        </Field>

        {d.mode !== 'linkout' && (
          <Field label={d.mode === 'republish' ? 'Article (paste the full text)' : 'Article'}>
            <RichEditor key={d.id ?? 'new'} value={d.body_html} onChange={(html) => set('body_html', html)} onUploadImage={uploadImage} uploading={uploading} />
          </Field>
        )}

        {/* Search preview + optional overrides */}
        <div className="rounded-md border border-[var(--steel)] p-4">
          <MonoLabel className="text-[var(--platinum)]">HOW IT LOOKS ON GOOGLE</MonoLabel>
          <div className="mt-3 rounded-md bg-white p-4">
            <p className="text-xs text-[#4d5156]">anyisrael.com › blog › {d.slug || 'your-post'}</p>
            <p className="mt-1 text-lg leading-snug text-[#1a0dab]">
              {seoTitle.length > 60 ? `${seoTitle.slice(0, 58)}…` : seoTitle} — Aniekan Israel
            </p>
            <p className="mt-1 text-sm text-[#4d5156]">{seoDesc || 'Your summary appears here.'}</p>
          </div>
          <div className="mt-4 grid gap-4">
            <Field label={`Search title (optional, ${(d.seo_title ?? '').length}/60) — defaults to the post title`}>
              <input className={input} value={d.seo_title ?? ''} onChange={(e) => set('seo_title', e.target.value)} />
            </Field>
            <Field label={`Search description (optional, ${(d.seo_description ?? '').length}/160) — defaults to the summary`}>
              <textarea className={`${input} resize-y`} rows={2} value={d.seo_description ?? ''} onChange={(e) => set('seo_description', e.target.value)} />
            </Field>
          </div>
        </div>

        {!external && (
          <Field label="Publish date (set a future date to schedule)">
            <input
              type="datetime-local"
              className={`${input} max-w-xs`}
              value={toLocal(d.published_at)}
              onChange={(e) => e.target.value && set('published_at', new Date(e.target.value).toISOString())}
            />
          </Field>
        )}

        {error && <p className="text-sm text-[var(--danger)]">{error}</p>}

        <div className="flex flex-wrap items-center gap-3 border-t border-[var(--steel)] pt-6">
          <button
            onClick={() => save(true)}
            disabled={saving || uploading}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--white)] px-5 py-2.5 text-sm font-semibold text-[var(--obsidian)] disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {d.published ? 'Update' : new Date(d.published_at).getTime() > now ? 'Schedule' : 'Publish'}
          </button>
          <button
            onClick={() => save(d.published ? false : undefined)}
            disabled={saving || uploading}
            className="rounded-md border border-[var(--steel)] px-5 py-2.5 text-sm text-[var(--platinum)] hover:border-[var(--silver)] disabled:opacity-60"
          >
            {d.published ? 'Unpublish (back to draft)' : 'Save draft'}
          </button>
          {d.id && (
            <button onClick={remove} className="ml-auto inline-flex items-center gap-1.5 text-sm text-[var(--mist)] hover:text-[var(--danger)]">
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label className="mb-1.5 block text-xs text-[var(--mist)]">{label}</label>
      {children}
    </div>
  );
}
