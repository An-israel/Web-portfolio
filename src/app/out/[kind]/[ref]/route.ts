import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { SUPABASE_CONFIGURED } from '@/lib/site-config';
import { DEFAULT_BOOKS } from '@/lib/data/books';

// Counted links to things that leave the site: a book's "Buy" (Selar…)
// and products/programmes from Admin → Resources. Each click is logged
// in click_events (Admin → Downloads & clicks), then the visitor goes on.
// The destination always comes from the database, never from the URL.
export const dynamic = 'force-dynamic';

const SAFE_URL = /^https?:\/\//i;
const BOT = /bot|crawler|spider|preview|facebookexternalhit|whatsapp|slackbot|discordbot|telegram/i;

async function destination(kind: string, ref: string): Promise<{ url: string; label: string } | null> {
  if (!SUPABASE_CONFIGURED) {
    const b = kind === 'book' ? DEFAULT_BOOKS.find((x) => x.slug === ref) : null;
    return b ? { url: b.buy_url, label: b.title } : null;
  }
  const db = createAdminClient();
  if (kind === 'book') {
    const { data } = await db.from('books').select('title, buy_url, published').eq('slug', ref).maybeSingle();
    if (data?.published) return { url: data.buy_url, label: data.title };
    const b = DEFAULT_BOOKS.find((x) => x.slug === ref);
    return !data && b ? { url: b.buy_url, label: b.title } : null;
  }
  if (kind === 'resource' && /^[0-9a-f-]{36}$/i.test(ref)) {
    const { data } = await db.from('resources').select('title, file_url, published').eq('id', ref).maybeSingle();
    return data?.published && data.file_url ? { url: data.file_url, label: data.title } : null;
  }
  return null;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ kind: string; ref: string }> }) {
  const { kind, ref } = await params;
  const back = NextResponse.redirect(new URL('/', req.url), 302);
  try {
    const dest = await destination(kind, ref);
    if (!dest || !SAFE_URL.test(dest.url)) return back;
    if (SUPABASE_CONFIGURED && !BOT.test(req.headers.get('user-agent') || '')) {
      await createAdminClient().from('click_events').insert({ kind, ref, label: dest.label });
    }
    const res = NextResponse.redirect(dest.url, 302);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch {
    return back;
  }
}
