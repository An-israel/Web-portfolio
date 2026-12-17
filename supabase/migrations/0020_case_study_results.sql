-- ============================================================
-- Lami and GBG Wholesale Hub case studies: add one result each and
-- two more screenshots each of the live sites (taken 16 Dec 2026).
-- Safe to re-run: the result is only added once, and a screenshot is
-- only added if the gallery does not have it yet.
-- ============================================================

update public.projects
set outcome = outcome || ' Since launch in July 2026 the site has had 34 updates go live, and one of her wholesale bundles has already sold out through the new checkout.'
where slug = 'lami-the-migrant-ceo'
  and outcome not like '%34 updates go live%';

update public.projects
set outcome = outcome || ' Buyers have left 11 verified reviews on the new store, averaging 4.82 out of 5, and the 100-piece jewellery clearance box has sold out.'
where slug = 'gbg-wholesale-hub'
  and outcome not like '%11 verified reviews%';

update public.projects
set gallery_urls = coalesce(gallery_urls, '{}')
  || array(select u from unnest(array['/work/lami-home.webp', '/work/lami-wholesale.webp']) u
           where not (u = any(coalesce(gallery_urls, '{}'))))
where slug = 'lami-the-migrant-ceo';

update public.projects
set gallery_urls = coalesce(gallery_urls, '{}')
  || array(select u from unnest(array['/work/gbg-home.webp', '/work/gbg-reviews.webp']) u
           where not (u = any(coalesce(gallery_urls, '{}'))))
where slug = 'gbg-wholesale-hub';
