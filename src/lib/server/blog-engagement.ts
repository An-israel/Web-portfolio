import { createAdminClient } from '@/lib/supabase/admin';

/** A comment as visitors see it — never includes the email. */
export type PublicComment = {
  id: string;
  parent_id: string | null;
  name: string;
  body: string;
  is_admin: boolean;
  created_at: string;
};

/** Id of a published post, or null. Likes and comments only attach to live posts. */
export async function publishedPostId(slug: string): Promise<string | null> {
  if (!/^[a-z0-9-]{1,200}$/.test(slug)) return null;
  const { data } = await createAdminClient()
    .from('posts')
    .select('id, published')
    .eq('slug', slug)
    .maybeSingle();
  return data?.published ? data.id : null;
}

export async function engagementFor(postId: string, visitor: string | null) {
  const db = createAdminClient();
  const [likes, mine, comments] = await Promise.all([
    db.from('post_likes').select('visitor', { count: 'exact', head: true }).eq('post_id', postId),
    visitor
      ? db.from('post_likes').select('visitor').eq('post_id', postId).eq('visitor', visitor).maybeSingle()
      : Promise.resolve({ data: null }),
    db
      .from('post_comments')
      .select('id, parent_id, name, body, is_admin, created_at')
      .eq('post_id', postId)
      .eq('status', 'approved')
      .order('created_at', { ascending: true })
      .limit(500),
  ]);
  return {
    likes: likes.count ?? 0,
    liked: Boolean(mine.data),
    comments: (comments.data ?? []) as PublicComment[],
  };
}
