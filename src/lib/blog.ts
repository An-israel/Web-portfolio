// Blog helpers shared by the public pages, RSS and admin.
export const BLOG_TOPICS = ['Mindset', 'Personal brand', 'Design', 'Websites & code', 'AI', 'Content & video', 'Business', 'Life'];

export const POST_MODES = [
  { value: 'original', label: 'My article — written here' },
  { value: 'republish', label: 'Republished — full text here, “Originally published on…”' },
  { value: 'linkout', label: 'Link to another site — card opens the original' },
] as const;

/** "How I Built X in 48 Hours!" → "how-i-built-x-in-48-hours" */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '');
}

export const stripHtml = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();

export function readingMinutes(html: string): number {
  const words = stripHtml(html).split(' ').filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** Short description for search results: the excerpt, or the start of the article. */
export function summaryOf(p: { excerpt: string | null; seo_description?: string | null; body_html: string }, max = 158): string {
  const s = (p.seo_description || p.excerpt || stripHtml(p.body_html)).trim();
  return s.length <= max ? s : `${s.slice(0, max - 1).replace(/\s+\S*$/, '')}…`;
}

export const formatPostDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

/** Host name for "Originally published on …" when no outlet name was given. */
export function outletOf(p: { outlet: string | null; original_url: string | null }): string {
  if (p.outlet) return p.outlet;
  try {
    return new URL(p.original_url ?? '').hostname.replace(/^www\./, '');
  } catch {
    return 'another site';
  }
}
