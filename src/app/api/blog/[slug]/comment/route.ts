import { NextRequest, NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { commentApiSchema, type CommentApiData } from '@/lib/schemas';
import { escapeHtml } from '@/lib/html';
import { clientIp, isRateLimited } from '@/lib/server/rate-limit';
import { CONTACT_EMAIL, SITE_URL, SUPABASE_CONFIGURED } from '@/lib/site-config';
import { ADMIN_URL } from '@/lib/links';
import { publishedPostId } from '@/lib/server/blog-engagement';

// Comments show at once; one with a link waits in Admin → Comments for approval.
const HAS_LINK = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|io|co|ng|xyz|info|biz|ru|top|site|online|link|me|app)\b)/i;

async function notifyOwner(d: CommentApiData, post: { slug: string; title: string }, held: boolean) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM || 'Aniekan Israel <onboarding@resend.dev>';
  if (!key) return;
  const e = escapeHtml;
  const adminLink = ADMIN_URL ? `${ADMIN_URL}/comments` : `${SITE_URL}/admin/comments`;
  await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from,
      to: CONTACT_EMAIL,
      reply_to: d.email,
      subject: `${held ? 'Comment waiting for approval' : 'New comment'} — ${post.title}`,
      html: `
        <div style="background:#000;color:#fff;font-family:sans-serif;padding:24px">
          <h2 style="margin:0 0 16px">New comment on “${e(post.title)}”</h2>
          <p><b>${e(d.name)}</b> &lt;${e(d.email)}&gt;</p>
          ${held ? '<p style="color:#FFD159">It contains a link, so it is hidden until you approve it.</p>' : ''}
          <p style="white-space:pre-wrap;color:#bbb">${e(d.body)}</p>
          <p><a href="${adminLink}" style="color:#ff0000">Reply in admin →</a> &nbsp;·&nbsp;
             <a href="${SITE_URL}/blog/${e(post.slug)}#comments" style="color:#999">View post</a></p>
        </div>`,
    }),
  }).catch(() => {});
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ ok: false }, { status: 400 });
    // Bots: pretend it worked.
    if (typeof body.website === 'string' && body.website.length > 0) return NextResponse.json({ ok: true, status: 'approved' });
    if (typeof body.elapsed_ms === 'number' && body.elapsed_ms < 3000) return NextResponse.json({ ok: true, status: 'approved' });

    const parsed = commentApiSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ ok: false, errors: parsed.error.flatten().fieldErrors }, { status: 422 });
    }
    if (isRateLimited(`comment:${clientIp(req)}`, 5)) {
      return NextResponse.json({ ok: false, error: 'Too many comments — please wait a few minutes.' }, { status: 429 });
    }
    const d = parsed.data;
    const status = HAS_LINK.test(d.body) ? 'pending' : 'approved';
    if (!SUPABASE_CONFIGURED) return NextResponse.json({ ok: true, status });

    const { slug } = await params;
    const postId = await publishedPostId(slug);
    if (!postId) return NextResponse.json({ ok: false, error: 'This post is not open for comments.' }, { status: 404 });

    const db = createAdminClient();
    const { data: row, error } = await db
      .from('post_comments')
      .insert({ post_id: postId, name: d.name, email: d.email, body: d.body, status })
      .select('id, parent_id, name, body, is_admin, created_at')
      .single();
    if (error) {
      console.error('[comment] insert:', error.message);
      return NextResponse.json({ ok: false, error: 'Could not post your comment. Please try again.' }, { status: 500 });
    }

    // Commenters join the mailing list (the form says so).
    const sub = await db.from('subscribers').insert({ email: d.email, name: d.name, source: 'Blog comment' });
    if (sub.error && sub.error.code !== '23505') console.error('[comment] subscriber:', sub.error.message);

    const { data: post } = await db.from('posts').select('slug, title').eq('id', postId).single();
    await notifyOwner(d, post ?? { slug, title: slug }, status === 'pending');

    return NextResponse.json({ ok: true, status, comment: status === 'approved' ? row : null });
  } catch (err) {
    console.error('[comment] unexpected:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
