// ------------------------------------------------------------
// Link-in-bio cards (anyisrael.com/links).
// One saved row per card; catalog cards (book, course, coaching,
// post, resource) point at an item on the site with `ref` and take
// their title, price and image from it, so they stay up to date.
// Shared by the public page, /go/[id] and the admin live preview.
// ------------------------------------------------------------
import { FREE_RESOURCES, categoryLabel } from '@/lib/free-resources';
import { m, p } from '@/lib/links';
import type { LinkDisplay, LinkItem, LinkKind } from '@/types';

/** A saved card (link_items row). `url` is only present on the server/admin. */
export interface LinkRow {
  id: string;
  kind: LinkKind;
  title: string | null;
  description: string | null;
  image_url: string | null;
  price: string | null;
  button_label: string | null;
  ref: string | null;
  url?: string | null;
  starts_at?: string | null;
  ends_at?: string | null;
  published?: boolean;
  sort_order?: number;
  clicks?: number;
}

/** The site items catalog cards can point at (only the fields cards use). */
export interface LinkCatalog {
  books: { slug: string; title: string; subtitle: string | null; tagline: string | null; cover_url: string | null; price_text: string | null; buy_url: string }[];
  courses: { slug: string; title: string; summary: string | null; price_naira: number }[];
  coaching: { id: string; title: string; description: string | null; price: string | null; image_url: string | null; booking_url: string | null }[];
  posts: { slug: string; title: string; excerpt: string | null; cover_url: string | null; mode: string; original_url: string | null }[];
}

export const EMPTY_CATALOG: LinkCatalog = { books: [], courses: [], coaching: [], posts: [] };

export type CardField = 'title' | 'url' | 'price' | 'image_url' | 'description' | 'button_label' | 'ref';

export interface CardType {
  kind: LinkKind;
  label: string;
  /** One line shown in the "Add card" menu. */
  hint: string;
  display: LinkDisplay;
  group: 'Basic' | 'From my site' | 'Grow';
  fields: CardField[];
  /** Required fields (besides ref for catalog cards). */
  required: CardField[];
  defaultButton: string | null;
  badge: string | null;
}

export const CARD_TYPES: CardType[] = [
  { kind: 'link', label: 'Simple link', hint: 'A button to any page', display: 'button', group: 'Basic', fields: ['title', 'url', 'description', 'image_url'], required: ['title', 'url'], defaultButton: null, badge: null },
  { kind: 'banner', label: 'Promo banner', hint: 'A big image card that stands out', display: 'banner', group: 'Basic', fields: ['title', 'url', 'description', 'image_url'], required: ['title', 'url'], defaultButton: null, badge: 'Featured' },
  { kind: 'product', label: 'Product', hint: 'Price + “Buy now” to any store', display: 'product', group: 'Basic', fields: ['title', 'url', 'price', 'description', 'image_url', 'button_label'], required: ['title', 'url'], defaultButton: 'Buy now', badge: null },
  { kind: 'freebie', label: 'Free download', hint: 'Your own file, unlocked with an email', display: 'freebie', group: 'Basic', fields: ['title', 'url', 'description', 'image_url', 'button_label'], required: ['title', 'url'], defaultButton: 'Get it free', badge: 'Free' },
  { kind: 'book', label: 'Book', hint: 'One of your books — price + “Buy now”', display: 'product', group: 'From my site', fields: ['ref', 'description', 'button_label'], required: [], defaultButton: 'Buy now', badge: 'Book' },
  { kind: 'course', label: 'Course', hint: 'One of your courses — price + “Enrol”', display: 'product', group: 'From my site', fields: ['ref', 'description', 'button_label'], required: [], defaultButton: 'Enrol now', badge: 'Course' },
  { kind: 'coaching', label: 'Coaching offer', hint: 'A coaching offer — price + “Book”', display: 'product', group: 'From my site', fields: ['ref', 'description', 'button_label'], required: [], defaultButton: 'Book a session', badge: 'Coaching' },
  { kind: 'post', label: 'Blog post', hint: 'An article from your blog', display: 'product', group: 'From my site', fields: ['ref', 'description', 'button_label'], required: [], defaultButton: 'Read the article', badge: 'Blog' },
  { kind: 'library', label: 'Free resources library', hint: 'One card that opens all your free resources', display: 'library', group: 'From my site', fields: ['title', 'description', 'button_label'], required: [], defaultButton: 'Browse free resources', badge: 'Free' },
  { kind: 'resource', label: 'Free resource', hint: 'Any of your 100 free resources', display: 'freebie', group: 'From my site', fields: ['ref', 'description', 'button_label'], required: [], defaultButton: 'Get it free', badge: 'Free' },
  { kind: 'signup', label: 'Email signup', hint: 'A newsletter box — name + email', display: 'signup', group: 'Grow', fields: ['title', 'description', 'button_label'], required: ['title'], defaultButton: 'Subscribe', badge: 'Newsletter' },
];

export const cardType = (kind: LinkKind): CardType => CARD_TYPES.find((t) => t.kind === kind) ?? CARD_TYPES[0];

/** Catalog kinds: the card's content comes from the item `ref` points at. */
export const isCatalogKind = (kind: LinkKind) => cardType(kind).fields.includes('ref');

/** Is the card inside its schedule (if it has one)? */
export function isLive(row: Pick<LinkRow, 'starts_at' | 'ends_at'>, now = Date.now()): boolean {
  if (row.starts_at && Date.parse(row.starts_at) > now) return false;
  if (row.ends_at && Date.parse(row.ends_at) <= now) return false;
  return true;
}

const naira = (n: number) => (n > 0 ? `₦${n.toLocaleString('en-NG')}` : 'Free');

interface Resolved {
  card: LinkItem;
  /** Where a click goes (server/admin only — never sent to visitors). */
  dest: string | null;
}

/**
 * Fill a saved card in from the site item it points at. Returns null when the
 * item no longer exists (or isn't published), so the card simply doesn't show.
 */
export function resolveCard(row: LinkRow, catalog: LinkCatalog): Resolved | null {
  const t = cardType(row.kind);
  const base = {
    id: row.id,
    kind: row.kind,
    display: t.display,
    badge: t.badge,
    button_label: row.button_label?.trim() || t.defaultButton,
    resource: null as string | null,
  };
  const own = (s: string | null | undefined) => (s && s.trim() ? s.trim() : null);

  switch (row.kind) {
    case 'book': {
      const b = catalog.books.find((x) => x.slug === row.ref);
      if (!b) return null;
      return {
        card: { ...base, title: b.title, description: own(row.description) ?? b.subtitle ?? b.tagline, image_url: b.cover_url, price: b.price_text },
        dest: b.buy_url,
      };
    }
    case 'course': {
      const c = catalog.courses.find((x) => x.slug === row.ref);
      if (!c) return null;
      return {
        card: { ...base, title: c.title, description: own(row.description) ?? c.summary, image_url: null, price: naira(c.price_naira) },
        dest: p('/courses'),
      };
    }
    case 'coaching': {
      const o = catalog.coaching.find((x) => x.id === row.ref);
      if (!o) return null;
      return {
        card: { ...base, title: o.title, description: own(row.description) ?? o.description, image_url: o.image_url, price: o.price },
        dest: o.booking_url || m('/contact?topic=Coaching'),
      };
    }
    case 'post': {
      const x = catalog.posts.find((y) => y.slug === row.ref);
      if (!x) return null;
      return {
        card: { ...base, title: x.title, description: own(row.description) ?? x.excerpt, image_url: x.cover_url, price: null },
        dest: x.mode === 'linkout' && x.original_url ? x.original_url : m(`/blog/${x.slug}`),
      };
    }
    case 'resource': {
      const r = FREE_RESOURCES.find((y) => y.slug === row.ref);
      if (!r) return null;
      return {
        card: { ...base, title: r.title, description: own(row.description) ?? r.subtitle, image_url: r.cover, price: null, badge: `Free · ${categoryLabel(r.category)}`, resource: r.slug },
        dest: m(`/resources/${r.slug}`),
      };
    }
    case 'library': {
      // One cover from each category, so the card shows the range.
      const covers = FREE_RESOURCES.filter((r, i, a) => a.findIndex((x) => x.category === r.category) === i).map((r) => r.cover);
      return {
        card: {
          ...base,
          title: own(row.title) ?? 'Get my free resources',
          description:
            own(row.description) ?? `${FREE_RESOURCES.length} free guides, templates and toolkits on AI, design, video, websites and mindset.`,
          image_url: null,
          price: null,
          badge: `${FREE_RESOURCES.length} free resources`,
          images: covers.slice(0, 5),
        },
        dest: m('/resources'),
      };
    }
    default:
      return {
        card: {
          ...base,
          title: own(row.title) ?? 'Untitled',
          description: own(row.description),
          image_url: own(row.image_url),
          price: row.kind === 'product' ? own(row.price) : null,
          button_label: t.defaultButton ? base.button_label : own(row.button_label),
        },
        dest: own(row.url),
      };
  }
}

/** A short label for the admin list: what a catalog card points at. */
export function refOptions(kind: LinkKind, catalog: LinkCatalog): { value: string; label: string; group?: string }[] {
  switch (kind) {
    case 'book':
      return catalog.books.map((b) => ({ value: b.slug, label: `${b.title}${b.price_text ? ` — ${b.price_text}` : ''}` }));
    case 'course':
      return catalog.courses.map((c) => ({ value: c.slug, label: `${c.title} — ${naira(c.price_naira)}` }));
    case 'coaching':
      return catalog.coaching.map((o) => ({ value: o.id, label: `${o.title}${o.price ? ` — ${o.price}` : ''}` }));
    case 'post':
      return catalog.posts.map((x) => ({ value: x.slug, label: x.title }));
    case 'resource':
      return FREE_RESOURCES.map((r) => ({ value: r.slug, label: r.title, group: categoryLabel(r.category) }));
    default:
      return [];
  }
}
