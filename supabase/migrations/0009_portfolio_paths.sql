-- ============================================================
-- The portfolio now lives under /portfolio (portfolio.anyisrael.com).
-- Count Hire-page views at both the old and new address.
-- Run in the Supabase SQL Editor. Safe to re-run.
-- ============================================================

create or replace function public.page_view_stats(since timestamptz)
returns json
language sql stable security definer set search_path = public
as $$
  select case when not public.is_admin() then null else json_build_object(
    'total', (select count(*) from page_views where created_at >= since),
    'hire', (select count(*) from page_views where created_at >= since and path in ('/hire', '/portfolio/hire')),
    'by_day', (
      select coalesce(json_agg(json_build_object('day', day, 'n', n) order by day), '[]'::json)
      from (
        select to_char(created_at at time zone 'Africa/Lagos', 'YYYY-MM-DD') as day, count(*) as n
        from page_views where created_at >= since group by 1
      ) d
    ),
    'by_path', (
      select coalesce(json_agg(json_build_object('key', path, 'n', n) order by n desc), '[]'::json)
      from (
        select path, count(*) as n from page_views where created_at >= since
        group by path order by n desc limit 10
      ) p
    ),
    'by_ref', (
      select coalesce(json_agg(json_build_object('key', host, 'n', n) order by n desc), '[]'::json)
      from (
        select coalesce(substring(referrer from '^https?://([^/:]+)'), 'direct') as host, count(*) as n
        from page_views where created_at >= since
        group by 1 order by n desc limit 10
      ) r
    )
  ) end;
$$;
grant execute on function public.page_view_stats(timestamptz) to authenticated;
