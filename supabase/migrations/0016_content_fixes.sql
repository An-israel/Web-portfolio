-- ============================================================
-- Content fixes from the site audit. Safe to re-run: every change
-- only touches text that still has the old wording.
--   • One set of numbers everywhere: 20+ products shipped, 6+ years
--     (main site, portfolio and the About timeline, which now starts in 2020).
--   • Portfolio "Stack depth" stat gets a number: 3 disciplines.
--   • Typos: "designs that converts", "Fiigma", "Illutrator", "Twenty-ish".
--   • Flyer Designs gets a short description if it has none.
-- ============================================================

-- Portfolio stats (stored as one JSON object).
update public.site_settings
set value = coalesce(value, '{}'::jsonb)
  || jsonb_build_object('products_shipped', '20+', 'years_building', '6+', 'stack_depth', '3')
where key = 'stats';

-- Main-site stats ("Number | label" per line).
update public.site_settings
set value = to_jsonb(
  regexp_replace(
    regexp_replace(value #>> '{}', '(^|\n)[^|\n]*\|\s*Products shipped', '\120+ | Products shipped', 'gi'),
    '(^|\n)[^|\n]*\|\s*Years (experience|building)', '\16+ | Years \2', 'gi'))
where key = 'me_stats' and jsonb_typeof(value) = 'string';

-- About timeline starts in 2020 (six years of design).
update public.site_settings
set value = to_jsonb(regexp_replace(value #>> '{}', '(^|\n)2022(\s*\|\s*Designing on a phone)', '\12020\2'))
where key = 'about_timeline' and jsonb_typeof(value) = 'string';

-- Portfolio hero grammar.
update public.site_settings
set value = to_jsonb(regexp_replace(value #>> '{}', '(designs) that converts', '\1 that convert', 'gi'))
where jsonb_typeof(value) = 'string' and value #>> '{}' ~* 'designs that converts';

-- Typos in every text / text[] column of projects and designs.
do $$
declare
  c record;
  fix text := $f$replace(replace(replace(%1$s, 'Fiigma', 'Figma'), 'Illutrator', 'Illustrator'), 'Twenty-ish', 'Twentish')$f$;
begin
  for c in
    select table_name, column_name, data_type
    from information_schema.columns
    where table_schema = 'public' and table_name in ('projects', 'designs')
      and (data_type = 'text' or (data_type = 'ARRAY' and udt_name = '_text'))
      and column_name not in ('slug', 'id')
  loop
    if c.data_type = 'text' then
      execute format('update public.%I set %I = ' || format(fix, '%I') || ' where %I ~ ''Fiigma|Illutrator|Twenty-ish''',
        c.table_name, c.column_name, c.column_name, c.column_name);
    else
      execute format('update public.%I set %I = (select coalesce(array_agg(' || format(fix, 'x') || ' order by i), ''{}'') from unnest(%I) with ordinality as u(x, i))'
        || ' where array_to_string(%I, '','') ~ ''Fiigma|Illutrator|Twenty-ish''',
        c.table_name, c.column_name, c.column_name, c.column_name);
    end if;
  end loop;
end $$;

-- Flyer Designs: a description where there is none (edit it in Admin → Designs).
update public.designs
set summary = 'Event and promotional flyers designed in Figma and Illustrator, built to be read at a glance and shared.'
where title ilike 'flyer%' and coalesce(trim(summary), '') = '';
