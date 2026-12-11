-- ============================================================
-- Link in bio: more card types + scheduling. Safe to re-run.
--   link / banner / product / freebie   → as before (your own content)
--   book / course / coaching / post / resource
--                                        → pulled from the site by `ref`
--                                          (title, price, image update automatically)
--   signup                               → an email sign-up box
-- starts_at / ends_at: a card only shows between these times (either can be empty).
-- ============================================================

alter table public.link_items add column if not exists ref text;
alter table public.link_items add column if not exists starts_at timestamptz;
alter table public.link_items add column if not exists ends_at timestamptz;

-- Cards pulled from the site take their title from the item itself.
alter table public.link_items alter column title drop not null;

alter table public.link_items drop constraint if exists link_items_kind_check;
alter table public.link_items add constraint link_items_kind_check
  check (kind in ('link', 'banner', 'product', 'freebie', 'book', 'course', 'coaching', 'post', 'resource', 'signup'));

-- Visitors still never read url/clicks; they may read the new columns.
grant select (id, kind, title, description, image_url, price, button_label, ref, starts_at, ends_at, published, sort_order, created_at, updated_at)
  on public.link_items to anon;
