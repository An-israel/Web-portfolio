import { Nav } from '@/components/site/Nav';
import { Footer } from '@/components/site/Footer';
import { PageViewLogger } from '@/components/site/PageViewLogger';
import { SmoothScroll } from '@/components/site/SmoothScroll';
import { fetchSiteSettings } from '@/lib/data/queries';
import { SITE_NAV } from '@/lib/nav';
import { m } from '@/lib/links';

// anyisrael.com — the personal site.
export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await fetchSiteSettings();
  const cta = { href: m('/contact'), label: 'Work with me' };
  return (
    <>
      <div className="ambient" aria-hidden="true" />
      <SmoothScroll />
      <Nav logoUrl={settings.logo_url} links={SITE_NAV} home={m('/')} cta={cta} />
      <main className="flex-1">{children}</main>
      <Footer
        links={[{ href: m('/'), label: 'Home' }, ...SITE_NAV, { href: m('/contact'), label: 'Contact' }]}
        cta={cta}
        blurb="Designer, mindset coach and speaker — helping ambitious people build skills, brands and lives of impact."
      />
      <PageViewLogger />
    </>
  );
}
