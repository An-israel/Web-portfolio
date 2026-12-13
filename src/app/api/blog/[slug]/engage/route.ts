import { NextRequest, NextResponse } from 'next/server';
import { SUPABASE_CONFIGURED } from '@/lib/site-config';
import { visitorIdSchema } from '@/lib/schemas';
import { engagementFor, publishedPostId } from '@/lib/server/blog-engagement';

// Likes + approved comments for a post. Fetched by the browser so the
// post page itself can stay statically cached.
export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const empty = { ok: true, likes: 0, liked: false, comments: [] };
  if (!SUPABASE_CONFIGURED) return NextResponse.json(empty);
  try {
    const { slug } = await params;
    const postId = await publishedPostId(slug);
    if (!postId) return NextResponse.json(empty);
    const v = visitorIdSchema.safeParse(req.nextUrl.searchParams.get('v'));
    const data = await engagementFor(postId, v.success ? v.data : null);
    return NextResponse.json({ ok: true, ...data }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (err) {
    console.error('[engage] unexpected:', err);
    return NextResponse.json(empty);
  }
}
