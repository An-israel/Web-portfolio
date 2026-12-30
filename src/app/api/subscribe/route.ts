import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { subscribeApiSchema } from '@/lib/schemas';
import { clientIp, isRateLimited } from '@/lib/server/rate-limit';
import { findFreeResource } from '@/lib/free-resources';
import { downloadPath, makeDownloadToken } from '@/lib/server/download-token';
import { SUPABASE_CONFIGURED } from '@/lib/site-config';

// Newsletter sign-up and the email step in front of downloads:
//  - link-in-bio freebies (freebie_id)  → returns the freebie's link
//  - the 100 free resources (resource)   → returns a signed one-hour download link
// Returns { ok, url? }.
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
    const d = parsed.data;
    // Returning visitors download several resources in a row (email remembered), so a looser limit there.
    const limited = d.resource
      ? isRateLimited(`resource:${clientIp(req)}`, 40)
      : isRateLimited(`subscribe:${clientIp(req)}`, 8);
    if (limited) {
      return NextResponse.json({ ok: false, error: 'Too many tries — please wait a few minutes.' }, { status: 429 });
    }

    if (d.resource) {
      const item = findFreeResource(d.resource);
      if (!item) return NextResponse.json({ ok: false, error: 'That resource is no longer available.' }, { status: 404 });
      if (SUPABASE_CONFIGURED) {
        const supabase = createAdminClient();
        const sub = await supabase.from('subscribers').insert({ email: d.email, name: d.name || null, source: item.title });
        if (sub.error && sub.error.code !== '23505') console.error('[subscribe] resource sign-up:', sub.error.message);
        const log = await supabase.from('resource_downloads').insert({
          email: d.email,
          name: d.name || null,
          resource_slug: item.slug,
          resource_title: item.title,
        });
        if (log.error) console.error('[subscribe] download log:', log.error.message);
        if (d.link_id) await supabase.rpc('bump_link_click', { item: d.link_id });
      }
      // Never block the download on a database hiccup — the email step already happened.
      return NextResponse.json({ ok: true, url: downloadPath(item.slug, makeDownloadToken(item.slug)) });
    }

    const supabase = createAdminClient();

    let freebie: { id: string; title: string | null; url: string | null } | null = null;
    if (d.freebie_id) {
      const { data, error: lookupError } = await supabase
        .from('link_items')
        .select('id, title, url, kind, published')
        .eq('id', d.freebie_id)
        .maybeSingle();
      // A failed lookup (for example a wrong SUPABASE_SERVICE_ROLE_KEY) is our problem,
      // not a missing download — say so, and log why.
      if (lookupError) {
        console.error('[subscribe] freebie lookup failed:', lookupError.message);
        return NextResponse.json({ ok: false, error: 'Something went wrong on our side. Please try again shortly.' }, { status: 500 });
      }
      if (!data || data.kind !== 'freebie' || !data.published) {
        return NextResponse.json({ ok: false, error: 'That download is no longer available.' }, { status: 404 });
      }
      freebie = data;
    }

    const { error } = await supabase.from('subscribers').insert({
      email: d.email,
      name: d.name || null,
      source: freebie ? freebie.title || 'Freebie' : 'newsletter',
      freebie_id: freebie?.id ?? null,
    });
    // 23505 = already subscribed: that's fine, they still get the download.
    if (error && error.code !== '23505') {
      console.error('[subscribe] insert error:', error.message);
      return NextResponse.json({ ok: false }, { status: 500 });
    }

    if (!freebie && d.link_id) await supabase.rpc('bump_link_click', { item: d.link_id });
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
