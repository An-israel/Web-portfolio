-- ============================================================
-- Phase 3 — link in bio (anyisrael.com/links) + newsletter
-- Run in the Supabase SQL Editor. Safe to re-run.
-- ============================================================

create extension if not exists "pgcrypto";

-- One table for everything on the page, in the order you set.
--   link     → a plain button
--   banner   → a large image card (featured)
--   product  → paid item with a "Buy now" button to your store
--   freebie  → free download, unlocked after the visitor leaves an email
create table if not exists public.link_items (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'link' check (kind in ('link', 'banner', 'product', 'freebie')),
  title text not null,
  description text,
  url text,              -- destination / store link / download file
  image_url text,
  price text,            -- products only, free text e.g. "₦7,500"
  button_label text,     -- optional override ("Buy now", "Get it free"…)
  clicks int not null default 0,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null,
  name text,
  source text not null default 'newsletter',      -- 'newsletter' or the freebie's title
  freebie_id uuid references public.link_items(id) on delete set null,
  created_at timestamptz not null default now()
);
create unique index if not exists subscribers_email_key on public.subscribers (lower(email));

drop trigger if exists link_items_touch on public.link_items;
create trigger link_items_touch before update on public.link_items
  for each row execute function public.touch_updated_at();

alter table public.link_items  enable row level security;
alter table public.subscribers enable row level security;

drop policy if exists link_items_public_read on public.link_items;
create policy link_items_public_read on public.link_items
  for select using (published = true or public.is_admin());
drop policy if exists link_items_admin_write on public.link_items;
create policy link_items_admin_write on public.link_items
  for all using (public.is_admin()) with check (public.is_admin());

-- Sign-ups arrive through /api/subscribe (server, spam-checked); only the admin reads them.
drop policy if exists subscribers_admin_all on public.subscribers;
create policy subscribers_admin_all on public.subscribers
  for all using (public.is_admin()) with check (public.is_admin());

-- Visitors never read destination URLs directly: every click goes through
-- /go/[id] (counted) and freebie downloads only come back from /api/subscribe
-- after an email is left. So anonymous reads get every column except url/clicks.
revoke select on public.link_items from anon;
grant select (id, kind, title, description, image_url, price, button_label, published, sort_order, created_at, updated_at)
  on public.link_items to anon;

-- Click counter used by /go/[id] (runs with the service role).
create or replace function public.bump_link_click(item uuid)
returns void language sql security definer set search_path = public as $$
  update public.link_items set clicks = clicks + 1 where id = item;
$$;
revoke all on function public.bump_link_click(uuid) from public, anon, authenticated;
grant execute on function public.bump_link_click(uuid) to service_role;
