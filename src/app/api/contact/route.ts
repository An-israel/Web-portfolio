import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { contactApiSchema, type ContactApiData } from '@/lib/schemas';
import { escapeHtml } from '@/lib/html';
import { clientIp, isRateLimited } from '@/lib/server/rate-limit';
import { CONTACT_EMAIL, SITE_URL } from '@/lib/site-config';

async function notifyOwner(d: ContactApiData) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM || 'Aniekan Israel <onboarding@resend.dev>';
  if (!key) return;
  const e = escapeHtml;
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: CONTACT_EMAIL,
      reply_to: d.email,
      subject: `New message — ${d.topic || 'General'} — ${d.name}`,
      html: `
        <div style="background:#000;color:#fff;font-family:sans-serif;padding:24px">
          <h2 style="margin:0 0 16px">New message from anyisrael.com</h2>
          <p><b>${e(d.name)}</b> &lt;${e(d.email)}&gt;${d.phone ? ` · ${e(d.phone)}` : ''}</p>
          <p>Topic: ${e(d.topic || 'General')}</p>
          <p style="white-space:pre-wrap;color:#bbb">${e(d.message)}</p>
          <p><a href="${SITE_URL}/admin/messages" style="color:#ff0000">Open in admin →</a></p>
        </div>`,
    }),
  }).catch(() => {});
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ ok: false }, { status: 400 });
    if (typeof body.website === 'string' && body.website.length > 0) return NextResponse.json({ ok: true });
    if (typeof body.elapsed_ms === 'number' && body.elapsed_ms < 3000) return NextResponse.json({ ok: true });

    const parsed = contactApiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, errors: parsed.error.flatten().fieldErrors }, { status: 422 });
    }
    if (isRateLimited(`contact:${clientIp(req)}`)) return NextResponse.json({ ok: true });

    const d = parsed.data;
    const { error } = await createAdminClient().from('contact_messages').insert({
      name: d.name,
      email: d.email,
      phone: d.phone || null,
      topic: d.topic || null,
      message: d.message,
    });
    if (error) {
      console.error('[contact] insert error:', error.message);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
    await notifyOwner(d);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[contact] unexpected:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
