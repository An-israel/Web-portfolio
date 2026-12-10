'use client';

import { useCallback, useEffect, useState } from 'react';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { checkSave } from '@/lib/admin-client';
import { compressImage, storagePath } from '@/lib/image-compress';
import { MonoLabel } from '@/components/site/MonoLabel';

// ------------------------------------------------------------
// One admin screen for the simple personal-site lists
// (speaking, coaching offers, resources, brands): a list with
// Edit / Delete, and an inline form built from a field config.
// ------------------------------------------------------------

export type CrudField =
  | { key: string; label: string; type: 'text' | 'url' | 'date'; required?: boolean; placeholder?: string; half?: boolean }
  | { key: string; label: string; type: 'textarea'; rows?: number; placeholder?: string }
  | { key: string; label: string; type: 'select'; options: (string | { value: string; label: string })[]; half?: boolean }
  | { key: string; label: string; type: 'checkbox' }
  | { key: string; label: string; type: 'image'; hint?: string };

type Row = Record<string, unknown> & { id: string };

const URL_RE = /^https?:\/\/\S+$/i;
const BUCKET = 'project-media';
const input =
  'w-full rounded-md border border-[var(--steel)] bg-[var(--obsidian)] px-4 py-2.5 text-sm text-[var(--platinum)] placeholder:text-[var(--mist)] focus:border-[var(--silver)] focus:outline-none';

export function CrudList({
  table,
  title,
  label,
  fields,
  defaults = {},
  orderBy = 'sort_order',
  summary,
  intro,
}: {
  table: 'speaking_events' | 'coaching_offers' | 'resources' | 'trusted_brands' | 'link_items' | 'books';
  title: string;
  /** Singular, lower-case: "event", "offer"… */
  label: string;
  fields: CrudField[];
  defaults?: Record<string, unknown>;
  orderBy?: string;
  /** Second line shown under each row's title. */
  summary?: (row: Row) => string;
  intro?: string;
}) {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState<'' | 'save' | string>('');

  const load = useCallback(
    () =>
      createClient()
        .from(table)
        .select('*')
        .order(orderBy, { ascending: orderBy !== 'event_date' })
        .order('created_at', { ascending: false })
        .then(({ data }) => {
          setRows((data || []) as unknown as Row[]);
          setLoading(false);
        }),
    [table, orderBy]
  );

  useEffect(() => {
    load();
  }, [load]);

  const titleKey = fields[0].key;
  const set = (k: string, v: unknown) => setEditing((e) => (e ? { ...e, [k]: v } : e));

  async function upload(key: string, original: File) {
    setError('');
    setBusy(key);
    const supabase = createClient();
    const file = original.type === 'image/svg+xml' ? original : await compressImage(original, 1600);
    const path = uniquePath(table, file.name);
    const { error: e } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true });
    setBusy('');
    if (e) return setError(e.message);
    set(key, supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl);
  }

  async function save() {
    if (!editing) return;
    setError('');
    const payload: Record<string, unknown> = {};
    for (const f of fields) {
      let v = editing[f.key];
      if (typeof v === 'string') v = v.trim();
      if (f.type === 'checkbox') v = Boolean(v);
      else if (f.type === 'select' && !v) v = optionValue(f.options[0]); // what the dropdown shows
      else if (v === '' || v === undefined) v = null;
      if ('required' in f && f.required && !v) return setError(`${f.label} is required.`);
      if (f.type === 'url' && v && !URL_RE.test(String(v)))
        return setError(`${f.label} must be a full link starting with https://`);
      payload[f.key] = v;
    }
    payload.sort_order = Number(editing.sort_order) || 0;

    setBusy('save');
    const supabase = createClient();
    const res = editing.id
      ? await supabase.from(table).update(payload as never).eq('id', editing.id as string)
      : await supabase.from(table).insert(payload as never);
    setBusy('');
    if (res.error) return setError(res.error.message);
    checkSave(res);
    setEditing(null);
    load();
  }

  async function remove(row: Row) {
    if (!confirm(`Delete “${String(row[titleKey])}”?`)) return;
    const supabase = createClient();
    const res = await supabase.from(table).delete().eq('id', row.id);
    if (!checkSave(res)) return;
    const files = fields
      .filter((f) => f.type === 'image')
      .map((f) => storagePath(row[f.key] as string | null, BUCKET))
      .filter((p): p is string => Boolean(p));
    if (files.length) await supabase.storage.from(BUCKET).remove(files);
    load();
  }

  async function togglePublished(row: Row) {
    const next = !row.published;
    setRows((rs) => rs.map((r) => (r.id === row.id ? { ...r, published: next } : r)));
    const res = await createClient().from(table).update({ published: next } as never).eq('id', row.id);
    checkSave(res, { revert: load });
  }

  const imageField = fields.find((f) => f.type === 'image');

  return (
    <div className="max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[var(--platinum)] mb-1">{title}</h1>
          <MonoLabel className="text-[var(--mist)]">{rows.length} TOTAL</MonoLabel>
          {intro && <p className="mt-3 text-sm text-[var(--mist)] max-w-xl">{intro}</p>}
        </div>
        <button
          onClick={() => {
            setError('');
            setEditing({ published: true, sort_order: rows.length, ...defaults });
          }}
          className="inline-flex shrink-0 items-center gap-2 rounded-md bg-[var(--white)] text-[var(--obsidian)] px-4 py-2.5 text-sm font-semibold"
        >
          <Plus className="w-4 h-4" /> New {label}
        </button>
      </div>

      {editing && (
        <div className="mt-6 rounded-md border border-[var(--steel)] bg-[var(--graphite)] p-5">
          <MonoLabel className="text-[var(--platinum)]">{editing.id ? `EDIT ${label.toUpperCase()}` : `NEW ${label.toUpperCase()}`}</MonoLabel>
          <div className="mt-4 grid grid-cols-2 gap-4">
            {fields.map((f) => (
              <div key={f.key} className={'half' in f && f.half ? 'col-span-2 sm:col-span-1' : 'col-span-2'}>
                <FieldInput field={f} value={editing[f.key]} onChange={(v) => set(f.key, v)} onUpload={(file) => upload(f.key, file)} uploading={busy === f.key} />
              </div>
            ))}
            <div className="col-span-2 sm:col-span-1">
              <label className="block text-xs text-[var(--mist)] mb-1.5">Order (lower shows first)</label>
              <input type="number" className={input} value={String(editing.sort_order ?? 0)} onChange={(e) => set('sort_order', e.target.value)} />
            </div>
          </div>
          {error && <p className="mt-4 text-sm text-[var(--danger)]">{error}</p>}
          <div className="mt-5 flex items-center gap-3">
            <button
              onClick={save}
              disabled={!!busy}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--white)] text-[var(--obsidian)] px-5 py-2.5 text-sm font-semibold disabled:opacity-60"
            >
              {busy === 'save' && <Loader2 className="w-4 h-4 animate-spin" />} Save
            </button>
            <button onClick={() => setEditing(null)} className="mono-label text-[var(--mist)] hover:text-[var(--platinum)]">
              Cancel
            </button>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-3">
        {loading && <p className="text-[var(--mist)]">Loading…</p>}
        {rows.map((r) => {
          const img = imageField ? (r[imageField.key] as string | null) : null;
          return (
            <div key={r.id} className="rounded-md border border-[var(--steel)] bg-[var(--graphite)] p-4 flex items-center gap-4">
              {imageField && (
                <div className="w-14 h-14 shrink-0 rounded-md bg-[var(--obsidian)] border border-[var(--steel)] overflow-hidden flex items-center justify-center">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {img ? <img src={img} alt="" className="w-full h-full object-cover" /> : <span className="text-[var(--mist)] text-xs">—</span>}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[var(--platinum)] truncate">
                  {String(r[titleKey])}
                  {!r.published && <span className="ml-2 mono-label text-[var(--warning)]">HIDDEN</span>}
                </p>
                {summary && <p className="mt-1 text-xs text-[var(--mist)] truncate">{summary(r)}</p>}
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <button onClick={() => togglePublished(r)} className="mono-label text-[var(--mist)] hover:text-[var(--platinum)]">
                  {r.published ? 'Hide' : 'Show'}
                </button>
                <button
                  onClick={() => {
                    setError('');
                    setEditing(r);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="mono-label text-[var(--silver)] hover:text-[var(--white)]"
                >
                  Edit
                </button>
                <button onClick={() => remove(r)} className="text-[var(--mist)] hover:text-[var(--danger)]" aria-label="Delete">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          );
        })}
        {!loading && rows.length === 0 && !editing && (
          <p className="text-center text-[var(--mist)] py-10">Nothing here yet — add your first {label}.</p>
        )}
      </div>
    </div>
  );
}

function optionValue(o: string | { value: string; label: string }) {
  return typeof o === 'string' ? o : o.value;
}

function uniquePath(folder: string, name: string) {
  return `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${name.split('.').pop()}`;
}

function FieldInput({
  field: f,
  value,
  onChange,
  onUpload,
  uploading,
}: {
  field: CrudField;
  value: unknown;
  onChange: (v: unknown) => void;
  onUpload: (file: File) => void;
  uploading: boolean;
}) {
  const v = value == null ? '' : String(value);
  const lbl = <label className="block text-xs text-[var(--mist)] mb-1.5">{f.label}{'required' in f && f.required ? ' *' : ''}</label>;

  switch (f.type) {
    case 'checkbox':
      return (
        <label className="flex items-center gap-2 text-sm text-[var(--platinum)]">
          <input type="checkbox" checked={Boolean(value)} onChange={(e) => onChange(e.target.checked)} />
          {f.label}
        </label>
      );
    case 'textarea':
      return (
        <>
          {lbl}
          <textarea rows={f.rows ?? 3} className={`${input} resize-y`} placeholder={f.placeholder} value={v} onChange={(e) => onChange(e.target.value)} />
        </>
      );
    case 'select':
      return (
        <>
          {lbl}
          <select className={input} value={v || optionValue(f.options[0])} onChange={(e) => onChange(e.target.value)}>
            {f.options.map((o) => (
              <option key={optionValue(o)} value={optionValue(o)}>
                {typeof o === 'string' ? o : o.label}
              </option>
            ))}
          </select>
        </>
      );
    case 'image':
      return (
        <>
          {lbl}
          <div className="flex flex-wrap items-center gap-4">
            <div className="w-24 h-24 rounded-md border border-[var(--steel)] bg-[var(--obsidian)] overflow-hidden flex items-center justify-center shrink-0">
              {uploading ? (
                <Loader2 className="w-5 h-5 animate-spin text-[var(--mist)]" />
              ) : v ? (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img src={v} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-xs text-[var(--mist)]">No image</span>
              )}
            </div>
            <div className="space-y-2">
              <input type="file" accept="image/*" disabled={uploading} onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} className="text-sm text-[var(--mist)]" />
              {v && (
                <button type="button" onClick={() => onChange('')} className="block mono-label text-[var(--mist)] hover:text-[var(--danger)]">
                  Remove image
                </button>
              )}
              {f.hint && <p className="text-xs text-[var(--mist)]">{f.hint}</p>}
            </div>
          </div>
        </>
      );
    default:
      return (
        <>
          {lbl}
          <input
            type={f.type === 'date' ? 'date' : 'text'}
            className={input}
            placeholder={f.placeholder}
            value={v}
            onChange={(e) => onChange(e.target.value)}
          />
        </>
      );
  }
}
