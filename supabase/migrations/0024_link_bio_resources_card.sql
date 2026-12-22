-- ============================================================
-- Link in bio: one "Get my free resources" card that opens the
-- Resources page, instead of a card per resource.
-- Adds the new card kind and places the card at the top of /links.
-- Safe to re-run: the card is only added once.
-- ============================================================

alter table public.link_items drop constraint if exists link_items_kind_check;
alter table public.link_items add constraint link_items_kind_check
  check (kind in ('link', 'banner', 'product', 'freebie', 'book', 'course', 'coaching', 'post', 'resource', 'library', 'signup'));

insert into public.link_items (kind, title, button_label, published, sort_order)
select 'library', 'Get my free resources', 'Browse free resources', true,
       coalesce((select min(sort_order) from public.link_items), 0) - 1
where not exists (select 1 from public.link_items where kind = 'library');
