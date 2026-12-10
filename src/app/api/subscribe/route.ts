import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { subscribeApiSchema } from '@/lib/schemas';
import { clientIp, isRateLimited } from '@/lib/server/rate-limit';

// Newsletter sign-up and the email step in front of freebie downloads.
// Returns { ok, url? } — url is the download link when a freebie was asked for.
export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ ok: false }, { status: 400 });
    // Bots: pretend it worked, give nothing away.
    if (typeof body.website === 'string' && body.website.length > 0) return NextResponse.json({ ok: true });
    if (typeof body.elapsed_ms === 'number' && body.elapsed_ms < 1200) return NextResponse.json({ ok: true });

    const parsed = subscribeApiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, errors: parsed.error.flatten().fieldErrors }, { status: 422 });
    }
    if (isRateLimited(`subscribe:${clientIp(req)}`, 8)) {
      return NextResponse.json({ ok: false, error: 'Too many tries — please wait a few minutes.' }, { status: 429 });
    }

    const d = parsed.data;
    const supabase = createAdminClient();

    let freebie: { id: string; title: string; url: string | null } | null = null;
    if (d.freebie_id) {
      const { data } = await supabase
        .from('link_items')
        .select('id, title, url, kind, published')
        .eq('id', d.freebie_id)
        .maybeSingle();
      if (!data || data.kind !== 'freebie' || !data.published) {
        return NextResponse.json({ ok: false, error: 'That download is no longer available.' }, { status: 404 });
      }
      freebie = data;
    }

    const { error } = await supabase.from('subscribers').insert({
      email: d.email,
      name: d.name || null,
      source: freebie ? freebie.title : 'newsletter',
      freebie_id: freebie?.id ?? null,
    });
    // 23505 = already subscribed: that's fine, they still get the download.
    if (error && error.code !== '23505') {
      console.error('[subscribe] insert error:', error.message);
      return NextResponse.json({ ok: false }, { status: 500 });
    }

    if (freebie) {
      await supabase.rpc('bump_link_click', { item: freebie.id });
      return NextResponse.json({ ok: true, url: freebie.url });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[subscribe] unexpected:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
