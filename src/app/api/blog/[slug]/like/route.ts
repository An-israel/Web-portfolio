import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createAdminClient } from '@/lib/supabase/admin';
import { SUPABASE_CONFIGURED } from '@/lib/site-config';
import { visitorIdSchema } from '@/lib/schemas';
import { clientIp, isRateLimited } from '@/lib/server/rate-limit';
import { publishedPostId } from '@/lib/server/blog-engagement';

const likeSchema = z.object({ visitor: visitorIdSchema, like: z.boolean() });

// Like / unlike a post. One like per browser (visitor id) per post.
export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const parsed = likeSchema.safeParse(await req.json().catch(() => null));
    if (!parsed.success) return NextResponse.json({ ok: false }, { status: 400 });
    if (!SUPABASE_CONFIGURED) return NextResponse.json({ ok: true, likes: parsed.data.like ? 1 : 0 });
    if (isRateLimited(`like:${clientIp(req)}`, 60)) return NextResponse.json({ ok: false }, { status: 429 });

    const { slug } = await params;
    const postId = await publishedPostId(slug);
    if (!postId) return NextResponse.json({ ok: false }, { status: 404 });

    const db = createAdminClient();
    const { visitor, like } = parsed.data;
    const res = like
      ? await db.from('post_likes').upsert({ post_id: postId, visitor }, { onConflict: 'post_id,visitor', ignoreDuplicates: true })
      : await db.from('post_likes').delete().eq('post_id', postId).eq('visitor', visitor);
    if (res.error) {
      console.error('[like]', res.error.message);
      return NextResponse.json({ ok: false }, { status: 500 });
    }
    const { count } = await db.from('post_likes').select('visitor', { count: 'exact', head: true }).eq('post_id', postId);
    return NextResponse.json({ ok: true, likes: count ?? 0, liked: like });
  } catch (err) {
    console.error('[like] unexpected:', err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
