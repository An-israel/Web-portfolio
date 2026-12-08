import { Nav } from '@/components/site/Nav';
import { Footer } from '@/components/site/Footer';
import { PageViewLogger } from '@/components/site/PageViewLogger';
import { SmoothScroll } from '@/components/site/SmoothScroll';
import { fetchSiteSettings } from '@/lib/data/queries';

export default async function PortfolioLayout({ children }: { children: React.ReactNode }) {
  const settings = await fetchSiteSettings();
  return (
    <>
      <div className="ambient" aria-hidden="true" />
      <SmoothScroll />
      <Nav logoUrl={settings.logo_url} />
      <main className="flex-1">{children}</main>
      <Footer />
      <PageViewLogger />
    </>
  );
}
