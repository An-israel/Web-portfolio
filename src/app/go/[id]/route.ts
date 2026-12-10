import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { SUPABASE_CONFIGURED } from '@/lib/site-config';

// Link-in-bio click-through: count the click, then send the visitor on.
// Freebies never redirect here — their download only comes back from
// /api/subscribe once an email has been left.
export const dynamic = 'force-dynamic';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SAFE_URL = /^(https?:\/\/|mailto:|tel:)/i;

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const back = NextResponse.redirect(new URL('/links', req.url), 302);
  if (!SUPABASE_CONFIGURED || !UUID_RE.test(id)) return back;

  try {
    const supabase = createAdminClient();
    const { data } = await supabase
      .from('link_items')
      .select('url, kind, published')
      .eq('id', id)
      .maybeSingle();
    if (!data || !data.published || data.kind === 'freebie' || !data.url || !SAFE_URL.test(data.url)) return back;

    // Bots and link previews shouldn't inflate the count.
    const ua = req.headers.get('user-agent') || '';
    if (!/bot|crawler|spider|preview|facebookexternalhit|whatsapp|slackbot|discordbot/i.test(ua)) {
      await supabase.rpc('bump_link_click', { item: id });
    }
    const res = NextResponse.redirect(data.url, 302);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch {
    return back;
  }
}
