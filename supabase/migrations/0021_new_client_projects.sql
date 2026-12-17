-- ============================================================
-- Four new client projects, shown first in the portfolio:
-- Ornis, GBG Bargain Shop, AWLEL Journal and JHTCS.
-- Screenshots of the live sites were taken on 17 Dec 2026.
-- Safe to re-run: existing rows are updated.
-- ============================================================

insert into public.projects
  (slug, title, category, one_liner, problem, architecture, build_notes, outcome,
   stack, role, year, status, live_url, cover_image_url, gallery_urls, featured, sort_order, published)
values
  ('ornis', 'Ornis', 'Client Website', 'UK online store for women’s, men’s and children’s fashion, beauty and gifts, built on Shopify.', 'Ornis sells women’s, men’s and children’s fashion, beauty products and seasonal gifts to shoppers across the UK. The catalogue is large, and most products come in many colours and sizes.

The store had to make that catalogue easy to browse, and answer the questions shoppers have before they pay: what delivery costs, whether they can return things, and how they can pay.', 'A Shopify store set up and styled for the brand. Products, collections, stock, orders and payments are all managed in Shopify, so the owner runs the shop from one dashboard.

Klarna’s Pay in 3 is available at checkout, and a newsletter sign-up collects emails for new arrivals and offers.', 'The header puts search first (“Search for jumpers, dresses, gifts”), and a strip under the menu repeats the four things shoppers look for: free UK delivery over £30, 14-day returns, Pay in 3 with Klarna and Christmas gifts from £10.

The home page leads with a seasonal Christmas shop, then shop-by-category tiles for Women, Men, Kids, Beauty and Gifts. Product cards show every colour a product comes in and let shoppers pick options without leaving the page.', 'A live UK store, ready for the Christmas season, that the owner updates from Shopify.', array['Shopify', 'Liquid', 'Klarna']::text[], 'Design & Development', '2026', 'Live', 'https://ornis.shop', '/work/ornis-home.webp', array['/work/ornis-home.webp', '/work/ornis-detail.webp']::text[], true, -6, true),
  ('gbg-bargain-shop', 'GBG Bargain Shop', 'Client Website', 'Online shop for a Liverpool bargain store, with click and collect from its market unit.', 'GBG Bargain Shop sells discounted bags, shoes, jewellery, perfume, homeware and fashion clearance from Unit M10 in Stanley Meat Market, Liverpool.

It needed an online shop that sells the same bargains across the UK, while still bringing local shoppers into the physical store, where there is always more stock than online.', 'A Shopify store. Products, stock, orders and payments are managed in Shopify, and Shopify’s local pickup powers free click and collect from the Liverpool unit.', 'A rotating hero promotes the current deals, such as the Christmas clearance sale and bags from £7. Under it sit three promises: free click and collect, same-day dispatch on orders placed by 2pm Monday to Friday, and free UK delivery over £80.

Shoppers can browse by category or by price point (£1 branded jewellery, £3 fashion clearance, 4 jewellery pieces for £30), and a Today’s finds row shows each sale price next to the original. A Visit the shop section gives the address, a map link and the phone number, and a newsletter sign-up tells subscribers when new stock lands.', 'A live store that sells bargains online across the UK and sends local customers to the Liverpool shop.', array['Shopify', 'Liquid', 'Local pickup']::text[], 'Design & Development', '2026', 'Live', 'https://gbgbargainshop.co.uk', '/work/gbg-bargain-shop-home.webp', array['/work/gbg-bargain-shop-home.webp', '/work/gbg-bargain-shop-detail.webp']::text[], true, -5, true),
  ('awlel-journal', 'AWLEL Journal', 'Client Website', 'Website for a peer-reviewed University of Nigeria journal of literature and language, with a searchable archive of every issue.', 'AWLEL (African, World Literature and English Language) is the peer-reviewed journal of the Department of English and Literary Studies at the University of Nigeria, Nsukka (ISSN 2315-5493).

As an open-access journal, it needed a site where anyone can find, read and download any article from any issue, and where authors can send in new work.', 'A Next.js site hosted on Vercel, with Supabase behind it. Pages are pre-rendered, so issues and articles load quickly.', 'The home page shows the latest issue (Volume 25, Issue 2, September 2025), listing every article with its section, page range, authors and a PDF download. A search box covers titles, abstracts, keywords and author names across every issue.

Authors can sign in and submit a manuscript, and the menu covers the journal archive, scope, submission guidelines, the editorial board, the department and contact details.', 'A live open-access journal site where the whole archive is free to search, read and download.', array['Next.js', 'Supabase', 'Vercel']::text[], 'Design & Development', '2026', 'Live', 'https://www.awleljournal.com', '/work/awlel-journal-home.webp', array['/work/awlel-journal-home.webp', '/work/awlel-journal-detail.webp']::text[], true, -4, true),
  ('jhtcs', 'JHTCS', 'Client Website', 'Website for a new quarterly humanities journal at the University of Nigeria, built to take submissions for its first issue.', 'JHTCS (Journal of Humanities and Transcultural Studies) is a new peer-reviewed, open-access quarterly from the Use of English Unit, School of General Studies, University of Nigeria, Nsukka.

Before its first issue, it needed a site that attracts good submissions: one that explains the journal’s scope, review process and fees, shows the editorial board, and takes manuscripts.', 'A Next.js site hosted on Vercel, with pre-rendered pages, site-wide search (Ctrl K) and a dark mode.', 'The home page leads with the call for papers for Vol. 1 No. 1 (March 2027) and its 15 January 2027 deadline. Nine subject areas, from Humanities and Social Sciences to Interdisciplinary and Applied Research, each get a short description.

A For authors section explains double-blind review, quarterly publication, open access and transparent fees, and the full editorial board is listed. Authors can sign in and submit a manuscript.', 'A live journal site taking submissions for its inaugural issue.', array['Next.js', 'Vercel']::text[], 'Design & Development', '2026', 'Live', 'https://www.jhtcs.org', '/work/jhtcs-home.webp', array['/work/jhtcs-home.webp', '/work/jhtcs-detail.webp']::text[], true, -3, true)
on conflict (slug) do update set
  title = excluded.title,
  category = excluded.category,
  one_liner = excluded.one_liner,
  problem = excluded.problem,
  architecture = excluded.architecture,
  build_notes = excluded.build_notes,
  outcome = excluded.outcome,
  stack = excluded.stack,
  role = excluded.role,
  year = excluded.year,
  status = excluded.status,
  live_url = excluded.live_url,
  cover_image_url = excluded.cover_image_url,
  gallery_urls = excluded.gallery_urls,
  featured = excluded.featured,
  sort_order = excluded.sort_order,
  published = excluded.published;
