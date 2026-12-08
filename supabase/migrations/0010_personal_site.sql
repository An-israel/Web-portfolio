-- ============================================================
-- Phase 2 — the personal site (anyisrael.com)
-- Speaking, mindset coaching offers, resources, trusted brands
-- and contact messages. Run in the Supabase SQL Editor.
-- Safe to re-run.
-- ============================================================

create extension if not exists "pgcrypto";

-- ---------- Speaking ----------
create table if not exists public.speaking_events (
  id uuid primary key default gen_random_uuid(),
  title text not null,              -- talk title
  event_name text,                  -- conference / organisation
  event_date date,
  location text,
  description text,
  image_url text,
  registration_url text,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Mindset coaching offers ----------
create table if not exists public.coaching_offers (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  offer_type text not null default '1:1 session',   -- 1:1 session | Programme | Group | Workshop
  price text,                                        -- free text, e.g. "₦50,000" or "Free"
  duration text,
  image_url text,
  booking_url text,                                  -- Calendly, WhatsApp, payment link…
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Resources ----------
create table if not exists public.resources (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  category text not null default 'Mindset',
  is_free boolean not null default true,
  price text,
  image_url text,
  file_url text,        -- download link (free) or store link (paid)
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------- Brands I've worked with ----------
create table if not exists public.trusted_brands (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  logo_url text,
  website_url text,
  published boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------- Contact form ----------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  phone text,
  topic text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

-- ---------- Triggers ----------
drop trigger if exists speaking_events_touch on public.speaking_events;
create trigger speaking_events_touch before update on public.speaking_events
  for each row execute function public.touch_updated_at();
drop trigger if exists coaching_offers_touch on public.coaching_offers;
create trigger coaching_offers_touch before update on public.coaching_offers
  for each row execute function public.touch_updated_at();
drop trigger if exists resources_touch on public.resources;
create trigger resources_touch before update on public.resources
  for each row execute function public.touch_updated_at();

-- ---------- Row-level security ----------
alter table public.speaking_events  enable row level security;
alter table public.coaching_offers  enable row level security;
alter table public.resources        enable row level security;
alter table public.trusted_brands   enable row level security;
alter table public.contact_messages enable row level security;

do $$
declare t text;
begin
  foreach t in array array['speaking_events', 'coaching_offers', 'resources', 'trusted_brands'] loop
    execute format('drop policy if exists %I on public.%I', t || '_public_read', t);
    execute format('create policy %I on public.%I for select using (published = true or public.is_admin())', t || '_public_read', t);
    execute format('drop policy if exists %I on public.%I', t || '_admin_write', t);
    execute format('create policy %I on public.%I for all using (public.is_admin()) with check (public.is_admin())', t || '_admin_write', t);
  end loop;
end $$;

-- Messages arrive through /api/contact (server, spam-checked); only the admin reads them.
drop policy if exists contact_messages_admin_all on public.contact_messages;
create policy contact_messages_admin_all on public.contact_messages
  for all using (public.is_admin()) with check (public.is_admin());
