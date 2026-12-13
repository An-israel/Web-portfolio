-- ============================================================
-- Engagement: blog likes + comments, click tracking for books and
-- products, and one admin summary of every download/click.
-- Safe to re-run.
-- ============================================================

-- ---------- blog likes (one per visitor per post) ----------
create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  visitor text not null,                -- random id kept in the visitor's browser
  created_at timestamptz not null default now(),
  primary key (post_id, visitor)
);

-- ---------- blog comments (+ your replies) ----------
create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  parent_id uuid references public.post_comments(id) on delete cascade,  -- set on your replies
  name text not null,
  email text,                           -- never shown publicly
  body text not null,
  is_admin boolean not null default false,
  status text not null default 'approved' check (status in ('approved', 'pending', 'hidden')),
  created_at timestamptz not null default now()
);
create index if not exists post_comments_post_idx on public.post_comments (post_id, created_at);
create index if not exists post_comments_status_idx on public.post_comments (status, created_at desc);

-- ---------- clicks on things that leave the site (book "Buy", product links) ----------
create table if not exists public.click_events (
  id uuid primary key default gen_random_uuid(),
  kind text not null,                   -- 'book' | 'resource'
  ref text not null,                    -- book slug / resource id
  label text,
  created_at timestamptz not null default now()
);
create index if not exists click_events_ref_idx on public.click_events (kind, ref);

-- Visitors never touch these tables directly: likes, comments and clicks go
-- through the site's server (spam-checked); only you read them in Admin.
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;
alter table public.click_events enable row level security;
drop policy if exists post_likes_admin_all on public.post_likes;
create policy post_likes_admin_all on public.post_likes for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists post_comments_admin_all on public.post_comments;
create policy post_comments_admin_all on public.post_comments for all using (public.is_admin()) with check (public.is_admin());
drop policy if exists click_events_admin_all on public.click_events;
create policy click_events_admin_all on public.click_events for all using (public.is_admin()) with check (public.is_admin());

-- ---------- one summary for Admin → Downloads & clicks ----------
create or replace function public.admin_engagement_summary()
returns jsonb language plpgsql stable security invoker set search_path = public as $$
declare since timestamptz := now() - interval '30 days';
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;
  return jsonb_build_object(
    'resources', coalesce((select jsonb_agg(r) from (
        select resource_slug as slug, max(resource_title) as title, count(*) as total,
               count(*) filter (where created_at >= since) as d30, max(created_at) as last
        from resource_downloads group by resource_slug order by count(*) desc) r), '[]'::jsonb),
    'clicks', coalesce((select jsonb_agg(c) from (
        select kind, ref, max(label) as label, count(*) as total,
               count(*) filter (where created_at >= since) as d30, max(created_at) as last
        from click_events group by kind, ref order by count(*) desc) c), '[]'::jsonb),
    'links', coalesce((select jsonb_agg(l) from (
        select id, kind, title, ref, clicks, published from link_items order by clicks desc) l), '[]'::jsonb),
    'courses', coalesce((select jsonb_agg(e) from (
        select course_title as title, count(*) as total,
               count(*) filter (where created_at >= since) as d30,
               count(*) filter (where status in ('paid', 'confirmed', 'active')) as confirmed
        from enrolments group by course_title order by count(*) desc) e), '[]'::jsonb),
    'posts', coalesce((select jsonb_agg(p) from (
        select p.id, p.slug, p.title,
               (select count(*) from post_likes l where l.post_id = p.id) as likes,
               (select count(*) from post_comments c where c.post_id = p.id and not c.is_admin and c.status <> 'hidden') as comments,
               (select count(*) from post_comments c where c.post_id = p.id and c.status = 'pending') as pending
        from posts p where p.published order by p.published_at desc) p), '[]'::jsonb),
    'subscribers', jsonb_build_object(
        'total', (select count(*) from subscribers),
        'd30', (select count(*) from subscribers where created_at >= since)),
    'downloads_total', (select count(*) from resource_downloads),
    'downloads_d30', (select count(*) from resource_downloads where created_at >= since)
  );
end $$;
revoke all on function public.admin_engagement_summary() from public, anon;
grant execute on function public.admin_engagement_summary() to authenticated;
