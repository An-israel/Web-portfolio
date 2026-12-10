-- ============================================================
-- Free resources: one row per download, so you can see who took
-- what (and which resources are most popular). Sign-ups themselves
-- go to public.subscribers as before. Safe to re-run.
-- ============================================================

create table if not exists public.resource_downloads (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text,
  resource_slug text not null,
  resource_title text not null,
  created_at timestamptz not null default now()
);
create index if not exists resource_downloads_email_idx on public.resource_downloads (lower(email));
create index if not exists resource_downloads_slug_idx on public.resource_downloads (resource_slug);

alter table public.resource_downloads enable row level security;

-- Written by /api/subscribe (server, spam-checked); only the admin reads them.
drop policy if exists resource_downloads_admin_all on public.resource_downloads;
create policy resource_downloads_admin_all on public.resource_downloads
  for all using (public.is_admin()) with check (public.is_admin());
