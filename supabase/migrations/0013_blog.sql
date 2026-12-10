-- ============================================================
-- Blog (anyisrael.com/blog). Safe to re-run.
--   mode = 'original'  → written here; this page is the original
--   mode = 'linkout'   → published elsewhere; the blog card opens original_url
--   mode = 'republish' → full text here + "Originally published on <outlet>",
--                        with a canonical link to original_url (no duplicate-content penalty)
-- ============================================================

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  excerpt text,
  cover_url text,
  body_html text not null default '',
  topic text not null default 'Mindset',
  mode text not null default 'original' check (mode in ('original', 'linkout', 'republish')),
  original_url text,
  outlet text,                       -- "Medium", "LinkedIn", "TechCabal"…
  seo_title text,
  seo_description text,
  published boolean not null default false,
  published_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint posts_external_needs_url check (mode = 'original' or original_url is not null)
);
create index if not exists posts_published_idx on public.posts (published, published_at desc);

drop trigger if exists posts_touch on public.posts;
create trigger posts_touch before update on public.posts
  for each row execute function public.touch_updated_at();

alter table public.posts enable row level security;

drop policy if exists posts_public_read on public.posts;
create policy posts_public_read on public.posts
  for select using (published = true or public.is_admin());
drop policy if exists posts_admin_write on public.posts;
create policy posts_admin_write on public.posts
  for all using (public.is_admin()) with check (public.is_admin());
