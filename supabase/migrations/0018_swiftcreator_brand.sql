-- ============================================================
-- SwiftCreator: the portfolio (portfolio.anyisrael.com) now runs as
-- the SwiftCreator agency brand. Updates only the three settings the
-- portfolio home page uses; the personal site (anyisrael.com) keeps
-- its own settings. Edit them any time in Admin → Settings.
-- Safe to re-run.
-- ============================================================

insert into public.site_settings (key, value) values
  ('hero_headline', to_jsonb('Your website. Live in 24 hours.'::text)),
  ('hero_subline', to_jsonb('SwiftCreator is a design and web studio. We build professional websites in 24 hours, design brands people trust, and run ads that bring customers.'::text)),
  ('home_approach', to_jsonb('Most businesses hire a designer, then a developer, then someone for ads, and pay for everything that falls between them. At SwiftCreator one team handles your brand, your website and your ads, so it all works together and goes live fast.'::text))
on conflict (key) do update set value = excluded.value;
