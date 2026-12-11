import { createPublicClient } from '@/lib/supabase/public';
import { SUPABASE_CONFIGURED } from '@/lib/site-config';
import {
  SITE_SETTINGS as SEED_SETTINGS,
  getAllProjects as seedAll,
  getFeaturedProjects as seedFeatured,
  getProjectBySlug as seedBySlug,
  mergeSettings,
} from '@/lib/data/site';
import { DEFAULT_BOOKS } from '@/lib/data/books';
import type {
  WorkProject,
  SiteSettings,
  Testimonial,
  Design,
  Course,
  SpeakingEvent,
  CoachingOffer,
  Resource,
  TrustedBrand,
  LinkItem,
  Post,
  Book,
} from '@/types';
import { isLive, resolveCard, type LinkCatalog, type LinkRow } from '@/lib/link-cards';

// ------------------------------------------------------------
// Server-side public reads (cookie-free, so pages can be cached).
// The built-in sample projects are used only when Supabase isn't
// configured or can't be reached — never when you've deliberately
// unpublished or deleted something.
// ------------------------------------------------------------

export async function fetchAllProjects(): Promise<WorkProject[]> {
  if (!SUPABASE_CONFIGURED) return seedAll();
  try {
    const { data, error } = await createPublicClient()
      .from('projects')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return seedAll();
    return data as unknown as WorkProject[];
  } catch {
    return seedAll();
  }
}

export async function fetchFeaturedProjects(): Promise<WorkProject[]> {
  if (!SUPABASE_CONFIGURED) return seedFeatured();
  try {
    const { data, error } = await createPublicClient()
      .from('projects')
      .select('*')
      .eq('published', true)
      .eq('featured', true)
      .order('sort_order', { ascending: true });
    if (error || !data) return seedFeatured();
    return data as unknown as WorkProject[];
  } catch {
    return seedFeatured();
  }
}

export async function fetchProjectBySlug(slug: string): Promise<WorkProject | null> {
  if (!SUPABASE_CONFIGURED) return seedBySlug(slug) ?? null;
  try {
    const { data, error } = await createPublicClient()
      .from('projects')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();
    if (error) return seedBySlug(slug) ?? null;
    return (data as unknown as WorkProject) ?? null;
  } catch {
    return seedBySlug(slug) ?? null;
  }
}

export async function fetchSiteSettings(): Promise<SiteSettings> {
  if (!SUPABASE_CONFIGURED) return SEED_SETTINGS;
  try {
    const { data, error } = await createPublicClient().from('site_settings').select('key, value');
    if (error || !data) return SEED_SETTINGS;
    return mergeSettings(new Map(data.map((r) => [r.key, r.value])));
  } catch {
    return SEED_SETTINGS;
  }
}

export async function fetchTestimonials(): Promise<Testimonial[]> {
  if (!SUPABASE_CONFIGURED) return [];
  try {
    const { data, error } = await createPublicClient()
      .from('testimonials')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data as unknown as Testimonial[];
  } catch {
    return [];
  }
}

export async function fetchDesigns(opts: { featured?: boolean; limit?: number } = {}): Promise<Design[]> {
  if (!SUPABASE_CONFIGURED) return [];
  try {
    let q = createPublicClient()
      .from('designs')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (opts.featured) q = q.eq('featured', true);
    if (opts.limit) q = q.limit(opts.limit);
    const { data, error } = await q;
    if (error || !data) return [];
    return data as unknown as Design[];
  } catch {
    return [];
  }
}

export const fetchFeaturedDesigns = (limit = 3) => fetchDesigns({ featured: true, limit });

export async function fetchCourses(): Promise<Course[]> {
  if (!SUPABASE_CONFIGURED) return [];
  try {
    const { data, error } = await createPublicClient()
      .from('courses')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data as unknown as Course[];
  } catch {
    return [];
  }
}

export async function fetchDesignBySlug(slug: string): Promise<Design | null> {
  if (!SUPABASE_CONFIGURED) return null;
  try {
    const { data, error } = await createPublicClient()
      .from('designs')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();
    if (error || !data) return null;
    return data as unknown as Design;
  } catch {
    return null;
  }
}

// ---------- Personal site (anyisrael.com) ----------

async function publishedRows<T>(
  table: 'speaking_events' | 'coaching_offers' | 'resources' | 'trusted_brands'
): Promise<T[]> {
  if (!SUPABASE_CONFIGURED) return [];
  try {
    const { data, error } = await createPublicClient()
      .from(table)
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    return data as unknown as T[];
  } catch {
    return [];
  }
}

export const fetchSpeakingEvents = () => publishedRows<SpeakingEvent>('speaking_events');
export const fetchCoachingOffers = () => publishedRows<CoachingOffer>('coaching_offers');
export const fetchResources = () => publishedRows<Resource>('resources');
export const fetchTrustedBrands = () => publishedRows<TrustedBrand>('trusted_brands');

// ---------- Link in bio ----------

/** Public columns only — destination URLs stay on the server (see /go/[id] and /api/subscribe). */
export const LINK_PUBLIC_COLUMNS = 'id, kind, title, description, image_url, price, button_label, ref, starts_at, ends_at';

/** The site items link cards can point at — only fetched for the kinds in use. */
export async function fetchLinkCatalog(kinds: Iterable<string>): Promise<LinkCatalog> {
  const need = new Set(kinds);
  const [books, courses, coaching, posts] = await Promise.all([
    need.has('book') ? fetchBooks() : [],
    need.has('course') ? fetchCourses() : [],
    need.has('coaching') ? fetchCoachingOffers() : [],
    need.has('post') ? fetchPosts() : [],
  ]);
  return { books, courses, coaching, posts };
}

/** Cards for /links: published, inside their schedule, filled in from the site. */
export async function fetchLinkItems(): Promise<LinkItem[]> {
  if (!SUPABASE_CONFIGURED) return [];
  try {
    const { data, error } = await createPublicClient()
      .from('link_items')
      .select(LINK_PUBLIC_COLUMNS)
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error || !data) return [];
    const rows = (data as unknown as LinkRow[]).filter((r) => isLive(r));
    const catalog = await fetchLinkCatalog(rows.map((r) => r.kind));
    // resolveCard returns only public fields, so a destination URL never reaches the browser.
    return rows.map((r) => resolveCard(r, catalog)?.card).filter((c): c is LinkItem => Boolean(c));
  } catch {
    return [];
  }
}

// ---------- Blog ----------

export async function fetchPosts(): Promise<Post[]> {
  if (!SUPABASE_CONFIGURED) return [];
  try {
    const { data, error } = await createPublicClient()
      .from('posts')
      .select('*')
      .eq('published', true)
      .lte('published_at', new Date().toISOString())
      .order('published_at', { ascending: false });
    if (error || !data) return [];
    return data as unknown as Post[];
  } catch {
    return [];
  }
}

export async function fetchPostBySlug(slug: string): Promise<Post | null> {
  if (!SUPABASE_CONFIGURED) return null;
  try {
    const { data, error } = await createPublicClient()
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .eq('published', true)
      .maybeSingle();
    if (error || !data) return null;
    return data as unknown as Post;
  } catch {
    return null;
  }
}

// ---------- Books ----------
// Falls back to the built-in book until migration 0014 has been run.

export async function fetchBooks(): Promise<Book[]> {
  if (!SUPABASE_CONFIGURED) return DEFAULT_BOOKS;
  try {
    const { data, error } = await createPublicClient()
      .from('books')
      .select('*')
      .eq('published', true)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (error || !data) return DEFAULT_BOOKS;
    return data as unknown as Book[];
  } catch {
    return DEFAULT_BOOKS;
  }
}

export async function fetchBookBySlug(slug: string): Promise<Book | null> {
  const all = await fetchBooks();
  return all.find((b) => b.slug === slug) ?? null;
}
