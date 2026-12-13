import type { Metadata } from 'next';
import { Nav } from '@/components/site/Nav';
import { Footer } from '@/components/site/Footer';
import { PageViewLogger } from '@/components/site/PageViewLogger';
import { SmoothScroll } from '@/components/site/SmoothScroll';
import { fetchSiteSettings } from '@/lib/data/queries';
import { PORTFOLIO_NAV } from '@/lib/nav';
import { p } from '@/lib/links';
import { SWIFT } from '@/lib/swift';

// portfolio.anyisrael.com — the SwiftCreator agency site (gold theme).
// The personal site keeps its own red brand; only this subtree is gold.
export const metadata: Metadata = {
  title: { default: `${SWIFT.name} — ${SWIFT.tagline}`, template: `%s — ${SWIFT.name}` },
  description: SWIFT.description,
  applicationName: SWIFT.name,
  openGraph: { siteName: SWIFT.name },
};

export default async function PortfolioLayout({ children }: { children: React.ReactNode }) {
  const settings = await fetchSiteSettings();
  return (
    <div className="theme-swift contents">
      <div className="ambient" aria-hidden="true" />
      <SmoothScroll />
      <Nav logoUrl={settings.logo_url} brand="swift" />
      <main className="flex-1">{children}</main>
      <Footer
        brand="swift"
        links={[...PORTFOLIO_NAV, { href: p('/hire'), label: 'Start a project' }]}
        blurb="Websites live in 24 hours, brand design people trust, and ads that bring customers."
      />
      <PageViewLogger />
    </div>
  );
}
