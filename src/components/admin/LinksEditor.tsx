'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  CalendarClock,
  ChevronDown,
  FileDown,
  Gift,
  GraduationCap,
  GripVertical,
  Image as ImageIcon,
  Link2,
  Loader2,
  Mail,
  Newspaper,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
  X,
  type LucideIcon,
  Library,
} from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { checkSave, notify, refreshSite } from '@/lib/admin-client';
import { compressImage, storagePath } from '@/lib/image-compress';
import { mergeSettings } from '@/lib/data/site';
import { adm } from '@/lib/links';
import {
  CARD_TYPES,
  EMPTY_CATALOG,
  cardType,
  isCatalogKind,
  isLive,
  refOptions,
  resolveCard,
  type CardField,
  type LinkCatalog,
  type LinkRow,
} from '@/lib/link-cards';
import { MonoLabel } from '@/components/site/MonoLabel';
import { LinksView } from '@/components/links/LinksView';
import type { LinkItem, LinkKind, SiteSettings } from '@/types';

// ------------------------------------------------------------
// Admin → Link in bio. "Add card" asks what kind of card first;
// each kind shows only its own fields. Cards are compact rows you
// expand to edit, drag to reorder, schedule, and see live in the
// phone preview while you type.
// ------------------------------------------------------------

type Card = LinkRow & {
  url: string | null;
  published: boolean;
  sort_order: number;
  clicks: number;
  starts_at: string | null;
  ends_at: string | null;
  /** Not saved yet. */
  isNew?: boolean;
};

const BUCKET = 'project-media';
// Supabase's free plan caps a single upload at 50 MB.
const MAX_FILE_MB = 50;
const URL_RE = /^(https?:\/\/\S+|mailto:\S+|tel:\S+)$/i;
const input =
  'w-full rounded-md border border-[var(--steel)] bg-[var(--obsidian)] px-4 py-2.5 text-sm text-[var(--platinum)] placeholder:text-[var(--mist)] focus:border-[var(--silver)] focus:outline-none';

const ICONS: Record<LinkKind, LucideIcon> = {
  link: Link2,
  banner: ImageIcon,
  product: ShoppingBag,
  freebie: Gift,
  book: BookOpen,
  course: GraduationCap,
  coaching: Users,
  post: Newspaper,
  resource: FileDown,
  library: Library,
  signup: Mail,
};

/** Where to edit the item a catalog card points at. */
const SOURCE: Partial<Record<LinkKind, { label: string; href: string; what: string }>> = {
  book: {
    label: 'Books',
    href: adm('/books'),
    what: 'Title, price, cover and store link',
  },
  course: {
    label: 'Courses',
    href: adm('/courses'),
    what: 'Title, price and description',
  },
  coaching: {
    label: 'Coaching',
    href: adm('/coaching-offers'),
    what: 'Title, price, image and booking link',
  },
  post: { label: 'Blog', href: adm('/blog'), what: 'Title, cover and excerpt' },
  resource: {
    label: 'Resources',
    href: adm('/resources'),
    what: 'Title, cover and download',
  },
};

const FIELD_LABEL: Record<CardField, string> = {
  title: 'Label',
  url: 'URL',
  price: 'Price',
  image_url: 'Image (optional)',
  description: 'Description (optional)',
  button_label: 'Button text (optional)',
  ref: '',
};

// datetime-local <-> ISO
const toLocal = (iso: string | null) => {
  if (!iso) return '';
  const d = new Date(iso);
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};
const fromLocal = (v: string) => (v ? new Date(v).toISOString() : null);
const fmt = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });

/** The original file name of a file uploaded from this editor, or null for any other link. */
function fileName(url: string): string | null {
  const m = url.match(/\/link_items\/files\/\d+-[a-z0-9]+-([^/?#]+)$/i);
  return m ? decodeURIComponent(m[1]) : null;
}

function scheduleNote(c: Card): { text: string; tone: 'warn' | 'mute' } | null {
  const now = Date.now();
  if (c.ends_at && Date.parse(c.ends_at) <= now) return { text: 'Ended', tone: 'warn' };
  if (c.starts_at && Date.parse(c.starts_at) > now) return { text: `Shows from ${fmt(c.starts_at)}`, tone: 'warn' };
  if (c.ends_at) return { text: `Until ${fmt(c.ends_at)}`, tone: 'mute' };
  return null;
}

/** Everything the editor needs, in one round trip. */
async function fetchEditorData() {
  const supabase = createClient();
  return Promise.all([
    supabase.from('link_items').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: false }),
    supabase
      .from('books')
      .select('slug, title, subtitle, tagline, cover_url, price_text, buy_url')
      .eq('published', true)
      .order('sort_order'),
    supabase.from('courses').select('slug, title, summary, price_naira').eq('published', true).order('sort_order'),
    supabase
      .from('coaching_offers')
      .select('id, title, description, price, image_url, booking_url')
      .eq('published', true)
      .order('sort_order'),
    supabase
      .from('posts')
      .select('slug, title, excerpt, cover_url, mode, original_url')
      .eq('published', true)
      .order('published_at', { ascending: false }),
    supabase.from('site_settings').select('key, value'),
  ]);
}

export function LinksEditor() {
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalog, setCatalog] = useState<LinkCatalog>(EMPTY_CATALOG);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [dirty, setDirty] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [menu, setMenu] = useState(false);
  const [drag, setDrag] = useState<{ from: number; over: number } | null>(null);
  const saved = useRef<Map<string, Card>>(new Map());

  const load = useCallback(
    () =>
      fetchEditorData().then(([items, books, courses, coaching, posts, sets]) => {
        const rows = ((items.data || []) as unknown as Card[]).map((r) => ({
          ...r,
        }));
        saved.current = new Map(rows.map((r) => [r.id, { ...r }]));
        setCards(rows);
        setCatalog({
          books: (books.data || []) as LinkCatalog['books'],
          courses: (courses.data || []) as LinkCatalog['courses'],
          coaching: (coaching.data || []) as LinkCatalog['coaching'],
          posts: (posts.data || []) as LinkCatalog['posts'],
        });
        setSettings(mergeSettings(new Map((sets.data || []).map((r) => [r.key, r.value]))));
        setDirty(new Set());
        setLoading(false);
      }),
    []
  );

  useEffect(() => {
    load();
  }, [load]);

  // Don't lose unsaved edits by closing the tab.
  useEffect(() => {
    if (!dirty.size) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [dirty]);

  const toggle = <T,>(set: Set<T>, v: T, on?: boolean) => {
    const next = new Set(set);
    if (on ?? !next.has(v)) next.add(v);
    else next.delete(v);
    return next;
  };

  function edit(id: string, patch: Partial<Card>) {
    setCards((cs) => cs.map((c) => (c.id === id ? { ...c, ...patch } : c)));
    setDirty((d) => toggle(d, id, true));
    setErrors((e) => ({ ...e, [id]: '' }));
  }

  function add(kind: LinkKind) {
    const id = crypto.randomUUID();
    const card: Card = {
      id,
      kind,
      title: null,
      description: null,
      image_url: null,
      price: null,
      button_label: null,
      ref: refOptions(kind, catalog)[0]?.value ?? null,
      url: null,
      published: true,
      sort_order: cards.length,
      clicks: 0,
      starts_at: null,
      ends_at: null,
      isNew: true,
    };
    setCards((cs) => [...cs, card]);
    setOpen((o) => toggle(o, id, true));
    setDirty((d) => toggle(d, id, true));
    setMenu(false);
    requestAnimationFrame(() => document.getElementById(`card-${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }));
  }

  function validate(c: Card): string {
    const t = cardType(c.kind);
    if (isCatalogKind(c.kind) && !c.ref) return `Choose which ${t.label.toLowerCase()} to show.`;
    for (const f of t.required) {
      const v = c[f as keyof Card];
      if (!v || !String(v).trim()) return `${f === 'title' ? (c.kind === 'signup' ? 'Heading' : 'Label') : FIELD_LABEL[f]} is required.`;
    }
    if (t.fields.includes('url') && c.url && !URL_RE.test(c.url.trim())) return 'URL must be a full link starting with https://';
    if (c.starts_at && c.ends_at && Date.parse(c.ends_at) <= Date.parse(c.starts_at)) return '“Show until” must be after “Show from”.';
    return '';
  }

  async function save(c: Card) {
    const problem = validate(c);
    if (problem) return setErrors((e) => ({ ...e, [c.id]: problem }));
    const t = cardType(c.kind);
    const has = (f: CardField) => t.fields.includes(f);
    const clean = (v: string | null | undefined) => (v && v.trim() ? v.trim() : null);
    const payload = {
      kind: c.kind,
      title: has('title') ? clean(c.title) : null,
      url: has('url') ? clean(c.url) : null,
      price: has('price') ? clean(c.price) : null,
      image_url: has('image_url') ? clean(c.image_url) : null,
      description: clean(c.description),
      button_label: has('button_label') ? clean(c.button_label) : null,
      ref: has('ref') ? c.ref : null,
      published: c.published,
      starts_at: c.starts_at,
      ends_at: c.ends_at,
      sort_order: c.sort_order,
    };
    setBusy(c.id);
    const supabase = createClient();
    const res = c.isNew
      ? await supabase.from('link_items').insert({ id: c.id, ...payload } as never)
      : await supabase
          .from('link_items')
          .update(payload as never)
          .eq('id', c.id);
    setBusy('');
    if (!checkSave(res)) return;
    const next = { ...c, ...payload, isNew: false };
    saved.current.set(c.id, next);
    setCards((cs) => cs.map((x) => (x.id === c.id ? next : x)));
    setDirty((d) => toggle(d, c.id, false));
    setOpen((o) => toggle(o, c.id, false));
    notify('Saved — live on /links.', 'success');
  }

  function cancel(c: Card) {
    if (c.isNew) {
      setCards((cs) => cs.filter((x) => x.id !== c.id));
    } else {
      const orig = saved.current.get(c.id);
      if (orig) setCards((cs) => cs.map((x) => (x.id === c.id ? { ...orig } : x)));
    }
    setDirty((d) => toggle(d, c.id, false));
    setOpen((o) => toggle(o, c.id, false));
    setErrors((e) => ({ ...e, [c.id]: '' }));
  }

  async function remove(c: Card) {
    const name = resolveCard(c, catalog)?.card.title || cardType(c.kind).label;
    if (!confirm(`Delete “${name}”?`)) return;
    if (c.isNew) return cancel(c);
    const supabase = createClient();
    const res = await supabase.from('link_items').delete().eq('id', c.id);
    if (!checkSave(res)) return;
    const file = storagePath(c.image_url, BUCKET);
    if (file) await supabase.storage.from(BUCKET).remove([file]);
    saved.current.delete(c.id);
    setCards((cs) => cs.filter((x) => x.id !== c.id));
    setDirty((d) => toggle(d, c.id, false));
  }

  async function setActive(c: Card, published: boolean) {
    if (c.isNew || dirty.has(c.id)) return edit(c.id, { published });
    setCards((cs) => cs.map((x) => (x.id === c.id ? { ...x, published } : x)));
    const res = await createClient()
      .from('link_items')
      .update({ published } as never)
      .eq('id', c.id);
    if (
      checkSave(res, {
        revert: () => setCards((cs) => cs.map((x) => (x.id === c.id ? { ...x, published: !published } : x))),
      })
    ) {
      const orig = saved.current.get(c.id);
      if (orig) orig.published = published;
    }
  }

  async function upload(c: Card, original: File) {
    setBusy(`img-${c.id}`);
    const supabase = createClient();
    const file = original.type === 'image/svg+xml' ? original : await compressImage(original, 1600);
    const path = `link_items/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${file.name.split('.').pop()}`;
    const { error } = await supabase.storage.from(BUCKET).upload(path, file, { upsert: true });
    setBusy('');
    if (error) return setErrors((e) => ({ ...e, [c.id]: error.message }));
    edit(c.id, {
      image_url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl,
    });
  }

  /** Upload a freebie's file (PDF, ZIP, …) as-is and use its address as the download link. */
  async function uploadFile(c: Card, file: File) {
    if (file.size > MAX_FILE_MB * 1024 * 1024) {
      return setErrors((e) => ({ ...e, [c.id]: `That file is over ${MAX_FILE_MB} MB. Upload a smaller file or paste a Google Drive link.` }));
    }
    setBusy(`file-${c.id}`);
    setErrors((e) => ({ ...e, [c.id]: '' }));
    const supabase = createClient();
    const safe = file.name.replace(/[^a-z0-9._-]+/gi, '-').replace(/-+/g, '-').slice(-80);
    const path = `link_items/files/${Date.now()}-${Math.random().toString(36).slice(2, 7)}-${safe}`;
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, file, { upsert: false, contentType: file.type || 'application/octet-stream' });
    setBusy('');
    if (error) return setErrors((e) => ({ ...e, [c.id]: error.message }));
    edit(c.id, { url: supabase.storage.from(BUCKET).getPublicUrl(path).data.publicUrl });
  }

  /** Move a card and save the new order (saved cards only). */
  async function move(from: number, to: number) {
    if (from === to || to < 0 || to >= cards.length) return;
    const next = [...cards];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    const ordered = next.map((c, i) => ({ ...c, sort_order: i }));
    const changed = ordered.filter((c) => !c.isNew && saved.current.get(c.id)?.sort_order !== c.sort_order);
    setCards(ordered);
    const supabase = createClient();
    const results = await Promise.all(
      changed.map((c) => {
        const orig = saved.current.get(c.id);
        if (orig) orig.sort_order = c.sort_order;
        return supabase
          .from('link_items')
          .update({ sort_order: c.sort_order } as never)
          .eq('id', c.id);
      })
    );
    const failed = results.find((r) => r.error);
    if (failed) {
      checkSave(failed);
      load();
    } else if (results.length) refreshSite();
  }

  // What visitors see right now (unsaved edits included, so you can check before saving).
  const preview = useMemo<LinkItem[]>(
    () =>
      cards
        .filter((c) => c.published && isLive(c))
        .map((c) => resolveCard(c, catalog)?.card)
        .filter((x): x is LinkItem => Boolean(x)),
    [cards, catalog]
  );

  const groups = ['Basic', 'From my site', 'Grow'] as const;

  return (
    <div className="grid gap-10 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div className="min-w-0 max-w-3xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="mb-1 font-display text-3xl text-[var(--platinum)]">Link in bio</h1>
            <MonoLabel className="text-[var(--mist)]">
              {cards.length} CARDS · {preview.length} LIVE
            </MonoLabel>
            <p className="mt-3 max-w-xl text-sm text-[var(--mist)]">
              Everything on anyisrael.com/links, top to bottom. Drag to reorder; click a card to edit it. Books, courses, coaching, posts
              and free resources fill in from your site and update by themselves.
            </p>
          </div>
          <div className="relative shrink-0">
            <button
              onClick={() => setMenu((v) => !v)}
              aria-expanded={menu}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--white)] px-4 py-2.5 text-sm font-semibold text-[var(--obsidian)]"
            >
              <Plus className="h-4 w-4" /> Add card
            </button>
            {menu && (
              <>
                <button className="fixed inset-0 z-30 cursor-default" aria-label="Close menu" onClick={() => setMenu(false)} />
                <div className="absolute right-0 z-40 mt-2 w-[min(92vw,560px)] rounded-lg border border-[var(--steel)] bg-[var(--graphite)] p-4 shadow-2xl">
                  <div className="mb-3 flex items-center justify-between">
                    <MonoLabel className="text-[var(--platinum)]">WHAT KIND OF CARD?</MonoLabel>
                    <button onClick={() => setMenu(false)} className="text-[var(--mist)] hover:text-[var(--platinum)]" aria-label="Close">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {groups.map((g) => (
                    <div key={g} className="mt-3 first:mt-0">
                      <p className="mb-2 text-[11px] uppercase tracking-[0.14em] text-[var(--mist)]">{g}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {CARD_TYPES.filter((t) => t.group === g).map((t) => {
                          const Icon = ICONS[t.kind];
                          const empty = isCatalogKind(t.kind) && refOptions(t.kind, catalog).length === 0;
                          return (
                            <button
                              key={t.kind}
                              onClick={() => add(t.kind)}
                              disabled={empty}
                              title={empty ? `Nothing published in ${SOURCE[t.kind]?.label} yet` : undefined}
                              className="flex items-start gap-3 rounded-md border border-[var(--steel)] bg-[var(--obsidian)] p-3 text-left transition-colors hover:border-[var(--silver)] disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-[var(--graphite)] text-[var(--platinum)]">
                                <Icon className="h-4 w-4" />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-sm font-semibold text-[var(--platinum)]">{t.label}</span>
                                <span className="block text-xs text-[var(--mist)]">{t.hint}</span>
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>

        <div className="mt-6 space-y-2">
          {loading && <p className="text-[var(--mist)]">Loading…</p>}
          {cards.map((c, i) => {
            const t = cardType(c.kind);
            const Icon = ICONS[c.kind];
            const resolved = resolveCard(c, catalog);
            const isOpen = open.has(c.id);
            const note = scheduleNote(c);
            const counts = t.display === 'freebie' || t.display === 'signup' ? 'sign-ups' : 'clicks';
            return (
              <div
                key={c.id}
                id={`card-${c.id}`}
                onDragOver={(e) => {
                  if (!drag) return;
                  e.preventDefault();
                  if (drag.over !== i) setDrag({ ...drag, over: i });
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (drag) move(drag.from, drag.over);
                  setDrag(null);
                }}
                className={`rounded-md border bg-[var(--graphite)] transition-colors ${
                  drag && drag.over === i && drag.from !== i ? 'border-[var(--silver)]' : 'border-[var(--steel)]'
                } ${drag?.from === i ? 'opacity-50' : ''}`}
              >
                {/* Collapsed row */}
                <div className="flex items-center gap-2 p-2.5 sm:gap-3 sm:p-3">
                  <span
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.effectAllowed = 'move';
                      e.dataTransfer.setData('text/plain', c.id);
                      setDrag({ from: i, over: i });
                    }}
                    onDragEnd={() => setDrag(null)}
                    className="hidden cursor-grab touch-none text-[var(--mist)] hover:text-[var(--platinum)] active:cursor-grabbing sm:block"
                    aria-label="Drag to reorder"
                    title="Drag to reorder"
                  >
                    <GripVertical className="h-5 w-5" />
                  </span>
                  <div className="flex flex-col sm:hidden">
                    <button
                      onClick={() => move(i, i - 1)}
                      disabled={i === 0}
                      className="text-[var(--mist)] disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => move(i, i + 1)}
                      disabled={i === cards.length - 1}
                      className="text-[var(--mist)] disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <button
                    onClick={() => setOpen((o) => toggle(o, c.id))}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                    aria-expanded={isOpen}
                  >
                    <span className="relative grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-md bg-[var(--obsidian)] text-[var(--platinum)]">
                      {resolved?.card.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={resolved.card.image_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <Icon className="h-4 w-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm text-[var(--platinum)]">
                        {resolved?.card.title && resolved.card.title !== 'Untitled' ? (
                          resolved.card.title
                        ) : (
                          <em className="text-[var(--mist)]">Untitled</em>
                        )}
                      </span>
                      <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-[var(--mist)]">
                        <span className="inline-flex items-center gap-1">
                          <Icon className="h-3 w-3" /> {t.label}
                        </span>
                        {resolved?.card.price && <span>· {resolved.card.price}</span>}
                        {!c.isNew && (
                          <span>
                            · {c.clicks} {counts}
                          </span>
                        )}
                        {note && (
                          <span className={`inline-flex items-center gap-1 ${note.tone === 'warn' ? 'text-[var(--warning)]' : ''}`}>
                            · <CalendarClock className="h-3 w-3" /> {note.text}
                          </span>
                        )}
                        {!resolved && isCatalogKind(c.kind) && <span className="text-[var(--danger)]">· item missing or unpublished</span>}
                        {dirty.has(c.id) && <span className="text-[var(--warning)]">· unsaved</span>}
                      </span>
                    </span>
                  </button>
                  <label
                    className="flex shrink-0 cursor-pointer items-center gap-2 text-xs text-[var(--mist)]"
                    title={c.published ? 'Showing on the page' : 'Hidden'}
                  >
                    <span className="hidden sm:inline">{c.published ? 'Active' : 'Hidden'}</span>
                    <input
                      type="checkbox"
                      className="peer sr-only"
                      checked={c.published}
                      onChange={(e) => setActive(c, e.target.checked)}
                    />
                    <span className="relative h-5 w-9 rounded-full bg-[var(--steel)] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-[var(--white)] after:transition-transform peer-checked:bg-[var(--success,#16a34a)] peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--silver)]" />
                  </label>
                  <button
                    onClick={() => setOpen((o) => toggle(o, c.id))}
                    className="shrink-0 text-[var(--mist)] hover:text-[var(--platinum)]"
                    aria-label={isOpen ? 'Collapse' : 'Edit'}
                  >
                    <ChevronDown className={`h-5 w-5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                </div>

                {/* Expanded editor */}
                {isOpen && (
                  <CardForm
                    card={c}
                    catalog={catalog}
                    error={errors[c.id]}
                    busy={busy}
                    onChange={(patch) => edit(c.id, patch)}
                    onUpload={(f) => upload(c, f)}
                    onUploadFile={(f) => uploadFile(c, f)}
                    onSave={() => save(c)}
                    onCancel={() => cancel(c)}
                    onDelete={() => remove(c)}
                    dirty={dirty.has(c.id)}
                  />
                )}
              </div>
            );
          })}
          {!loading && cards.length === 0 && (
            <p className="py-10 text-center text-[var(--mist)]">No cards yet — click “Add card” to start.</p>
          )}
        </div>

        <p className="mt-8 max-w-3xl text-xs text-[var(--mist)]">
          The page also shows your photo, the bio and newsletter text from{' '}
          <Link href={adm('/settings')} className="underline hover:text-[var(--platinum)]">
            Settings
          </Link>
          , your social links, and buttons to your website and portfolio. Sign-ups from free downloads and email cards land in{' '}
          <Link href={adm('/subscribers')} className="underline hover:text-[var(--platinum)]">
            Subscribers
          </Link>
          .
        </p>
      </div>

      {/* Live phone preview */}
      <aside className="hidden xl:block">
        <div className="sticky top-6">
          <div className="mb-3 flex items-center justify-between">
            <MonoLabel className="text-[var(--mist)]">LIVE PREVIEW</MonoLabel>
            <a
              href="/links"
              target="_blank"
              rel="noopener noreferrer"
              className="mono-label text-[var(--silver)] hover:text-[var(--white)]"
            >
              Open page ↗
            </a>
          </div>
          <div className="rounded-[46px] border border-[var(--steel)] bg-[#111] p-3 shadow-2xl">
            <div className="relative h-[720px] overflow-y-auto overflow-x-hidden rounded-[36px] bg-black [scrollbar-width:none]">
              {settings ? (
                <LinksView s={settings} items={preview} preview />
              ) : (
                <div className="grid h-full place-items-center text-white/40">
                  <Loader2 className="h-5 w-5 animate-spin" />
                </div>
              )}
            </div>
          </div>
          <p className="mt-3 text-center text-xs text-[var(--mist)]">Shows unsaved changes. Hidden and scheduled cards are left out.</p>
        </div>
      </aside>
    </div>
  );
}

function CardForm({
  card: c,
  catalog,
  error,
  busy,
  dirty,
  onChange,
  onUpload,
  onUploadFile,
  onSave,
  onCancel,
  onDelete,
}: {
  card: Card;
  catalog: LinkCatalog;
  error?: string;
  busy: string;
  dirty: boolean;
  onChange: (patch: Partial<Card>) => void;
  onUpload: (f: File) => void;
  onUploadFile: (f: File) => void;
  onSave: () => void;
  onCancel: () => void;
  onDelete: () => void;
}) {
  const t = cardType(c.kind);
  const has = (f: CardField) => t.fields.includes(f);
  const options = refOptions(c.kind, catalog);
  const source = SOURCE[c.kind];
  const groups = [...new Set(options.map((o) => o.group).filter(Boolean))] as string[];
  const label = (text: string, req?: boolean) => (
    <label className="mb-1.5 block text-[11px] uppercase tracking-[0.12em] text-[var(--mist)]">
      {text}
      {req ? ' *' : ''}
    </label>
  );
  const val = (k: keyof Card) => (c[k] == null ? '' : String(c[k]));

  function changeKind(kind: LinkKind) {
    onChange({
      kind,
      ref: isCatalogKind(kind) ? (refOptions(kind, catalog)[0]?.value ?? null) : null,
    });
  }

  return (
    <div className="border-t border-[var(--steel)] p-4 sm:p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          {label('Card type')}
          <select className={input} value={c.kind} onChange={(e) => changeKind(e.target.value as LinkKind)}>
            {CARD_TYPES.map((x) => (
              <option key={x.kind} value={x.kind}>
                {x.label} — {x.hint}
              </option>
            ))}
          </select>
        </div>

        {has('ref') && (
          <div className="sm:col-span-2">
            {label(t.label, true)}
            <select className={input} value={c.ref ?? ''} onChange={(e) => onChange({ ref: e.target.value })}>
              {!options.some((o) => o.value === c.ref) && <option value={c.ref ?? ''}>— Choose —</option>}
              {groups.length
                ? groups.map((g) => (
                    <optgroup key={g} label={g}>
                      {options
                        .filter((o) => o.group === g)
                        .map((o) => (
                          <option key={o.value} value={o.value}>
                            {o.label}
                          </option>
                        ))}
                    </optgroup>
                  ))
                : options.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
            </select>
            {source && (
              <p className="mt-1.5 text-xs text-[var(--mist)]">
                {source.what} come straight from it and update automatically. Edit them in{' '}
                <Link href={source.href} className="underline hover:text-[var(--platinum)]">
                  {source.label}
                </Link>
                .
              </p>
            )}
          </div>
        )}

        {has('title') && (
          <div className={has('url') ? '' : 'sm:col-span-2'}>
            {label(c.kind === 'signup' ? 'Heading' : c.kind === 'product' || c.kind === 'freebie' ? 'Name' : 'Label', true)}
            <input
              className={input}
              value={val('title')}
              onChange={(e) => onChange({ title: e.target.value })}
              placeholder={c.kind === 'signup' ? 'Join the Massive Action letter' : 'e.g. Book a free call'}
            />
          </div>
        )}
        {has('url') && (
          <div>
            {label(c.kind === 'freebie' ? 'Download link (file or page)' : c.kind === 'product' ? 'Store link' : 'URL', true)}
            <input
              className={input}
              value={val('url')}
              onChange={(e) => onChange({ url: e.target.value })}
              placeholder={c.kind === 'freebie' ? 'Upload a file below, or paste a link' : 'https://…'}
              inputMode="url"
            />
            {c.kind === 'freebie' && (
              <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-[var(--mist)]">
                <label
                  className={`inline-flex cursor-pointer items-center gap-2 rounded-md border border-[var(--steel)] px-3 py-2 text-[var(--platinum)] hover:border-[var(--mist)] ${busy === `file-${c.id}` ? 'pointer-events-none opacity-60' : ''}`}
                >
                  {busy === `file-${c.id}` ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
                  {busy === `file-${c.id}` ? 'Uploading…' : c.url && fileName(c.url) ? 'Replace file' : 'Upload a file'}
                  <input
                    type="file"
                    className="sr-only"
                    accept=".pdf,.zip,.epub,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.csv,.txt,.mp3,.mp4,.png,.jpg,.jpeg"
                    disabled={busy === `file-${c.id}`}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (f) onUploadFile(f);
                    }}
                  />
                </label>
                {c.url && fileName(c.url) ? (
                  <span className="truncate">Uploaded: {fileName(c.url)}</span>
                ) : (
                  <span>PDF or other file, up to {MAX_FILE_MB} MB</span>
                )}
              </div>
            )}
          </div>
        )}
        {has('price') && (
          <div>
            {label('Price')}
            <input className={input} value={val('price')} onChange={(e) => onChange({ price: e.target.value })} placeholder="₦7,500" />
          </div>
        )}

        {has('image_url') && (
          <div className="sm:col-span-2">
            {label(c.kind === 'link' ? 'Icon (optional)' : 'Image (optional)')}
            <div className="flex flex-wrap items-center gap-4">
              <div
                className={`flex shrink-0 items-center justify-center overflow-hidden rounded-md border border-dashed border-[var(--steel)] bg-[var(--obsidian)] ${c.kind === 'banner' ? 'h-24 w-40' : 'h-20 w-20'}`}
              >
                {busy === `img-${c.id}` ? (
                  <Loader2 className="h-5 w-5 animate-spin text-[var(--mist)]" />
                ) : c.image_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={c.image_url} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="text-xs text-[var(--mist)]">No image</span>
                )}
              </div>
              <div className="space-y-2">
                <input
                  type="file"
                  accept="image/*"
                  disabled={busy === `img-${c.id}`}
                  onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])}
                  className="text-sm text-[var(--mist)]"
                />
                {c.image_url && (
                  <button
                    type="button"
                    onClick={() => onChange({ image_url: null })}
                    className="mono-label block text-[var(--mist)] hover:text-[var(--danger)]"
                  >
                    Remove image
                  </button>
                )}
                {c.kind === 'banner' && <p className="text-xs text-[var(--mist)]">Wide images work best (16:9).</p>}
              </div>
            </div>
          </div>
        )}

        <div className="sm:col-span-2">
          {label(has('ref') ? 'Description (optional — overrides the one from your site)' : 'Description (optional)')}
          <textarea
            rows={2}
            className={`${input} resize-y`}
            value={val('description')}
            onChange={(e) => onChange({ description: e.target.value })}
          />
        </div>

        {has('button_label') && (
          <div>
            {label('Button text (optional)')}
            <input
              className={input}
              value={val('button_label')}
              onChange={(e) => onChange({ button_label: e.target.value })}
              placeholder={t.defaultButton ?? ''}
            />
          </div>
        )}

        <div className="sm:col-span-2 rounded-md border border-[var(--steel)] bg-[var(--obsidian)] p-3">
          <p className="mb-2 flex items-center gap-1.5 text-[11px] uppercase tracking-[0.12em] text-[var(--mist)]">
            <CalendarClock className="h-3.5 w-3.5" /> Schedule (optional)
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs text-[var(--mist)]">Show from</label>
              <input
                type="datetime-local"
                className={input}
                value={toLocal(c.starts_at)}
                onChange={(e) => onChange({ starts_at: fromLocal(e.target.value) })}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-[var(--mist)]">Show until</label>
              <input
                type="datetime-local"
                className={input}
                value={toLocal(c.ends_at)}
                onChange={(e) => onChange({ ends_at: fromLocal(e.target.value) })}
              />
            </div>
          </div>
          <p className="mt-2 text-xs text-[var(--mist)]">Leave empty to show it all the time. Good for launches, events and sales.</p>
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-[var(--danger)]">{error}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          onClick={onSave}
          disabled={busy === c.id || (!dirty && !c.isNew)}
          className="inline-flex items-center gap-2 rounded-md bg-[var(--white)] px-5 py-2.5 text-sm font-semibold text-[var(--obsidian)] disabled:opacity-50"
        >
          {busy === c.id && <Loader2 className="h-4 w-4 animate-spin" />} {c.isNew ? 'Add to page' : 'Save'}
        </button>
        <button onClick={onCancel} className="mono-label text-[var(--mist)] hover:text-[var(--platinum)]">
          {c.isNew ? 'Discard' : dirty ? 'Undo changes' : 'Close'}
        </button>
        <button
          onClick={onDelete}
          className="ml-auto inline-flex items-center gap-1.5 text-xs text-[var(--mist)] hover:text-[var(--danger)]"
        >
          <Trash2 className="h-4 w-4" /> Delete
        </button>
      </div>
    </div>
  );
}
