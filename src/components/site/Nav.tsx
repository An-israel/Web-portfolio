'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { p } from '@/lib/links';
import { PORTFOLIO_NAV, type NavLink } from '@/lib/nav';
import { SwiftLogo } from './SwiftLogo';

/** Which brand a page belongs to: the personal site, or SwiftCreator (the portfolio). */
export type SiteBrand = 'personal' | 'swift';

/** Wordmark, or the uploaded logo from Settings. The portfolio is the SwiftCreator brand. */
export function Brand({ logoUrl, className, brand = 'personal' }: { logoUrl?: string | null; className?: string; brand?: SiteBrand }) {
  if (brand === 'swift') return <SwiftLogo className={className} />;
  return logoUrl ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logoUrl} alt="Aniekan Israel" className={cn('h-7 w-auto', className)} />
  ) : (
    <span className={cn('font-display text-[15px] font-bold tracking-[0.08em] text-white whitespace-nowrap', className)}>
      ANIEKAN ISRAEL<span className="text-[var(--red)]">.</span>
    </span>
  );
}

export function Nav({
  logoUrl,
  links = PORTFOLIO_NAV,
  home = p('/'),
  cta = { href: p('/hire'), label: 'Start a project' },
  brand = 'personal',
}: {
  logoUrl?: string | null;
  brand?: SiteBrand;
  links?: NavLink[];
  home?: string;
  cta?: NavLink;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  // Works on /portfolio/work (main host) and /work (portfolio subdomain).
  const isActive = (href: string) => {
    const path = href.replace(/^https?:\/\/[^/]+/, '');
    const bare = path.replace(/^\/portfolio/, '') || '/';
    return [path, bare].some((h) => h !== '/' && (pathname === h || pathname.startsWith(`${h}/`)));
  };

  return (
    <>
      <header className="fixed top-0 inset-x-0 z-50 px-4 sm:px-6 pt-4">
        <nav
          className={cn(
            'mx-auto max-w-[1280px] h-16 rounded-full px-5 sm:px-7 flex items-center justify-between transition-all duration-500',
            scrolled ? 'glass-strong !bg-[#000]/75 shadow-[0_20px_60px_-30px_rgba(0,0,0,0.9)]' : 'bg-transparent border border-transparent'
          )}
        >
          <Link href={home} aria-label="Home" onClick={() => setMobileOpen(false)}>
            <Brand logoUrl={logoUrl} brand={brand} />
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                aria-current={isActive(link.href) ? 'page' : undefined}
                className={cn(
                  'relative rounded-full px-4 py-2 text-sm transition-colors',
                  isActive(link.href) ? 'text-white bg-white/10' : 'text-white/65 hover:text-white'
                )}
              >
                {link.label}
                {isActive(link.href) && <span className="absolute left-1/2 -bottom-0.5 h-1 w-1 -translate-x-1/2 rounded-full bg-[var(--red)]" />}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Link href={cta.href} className="hidden sm:inline-flex btn-primary !py-2.5 !px-5">
              {cta.label} <ArrowUpRight className="w-4 h-4" />
            </Link>
            <button
              className="md:hidden h-10 w-10 rounded-full glass flex items-center justify-center text-white"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu */}
      <div
        className={cn(
          'fixed inset-0 z-40 md:hidden transition-all duration-500',
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        )}
      >
        <div className="absolute inset-0 bg-[var(--obsidian)]/90 backdrop-blur-2xl" />
        <div className="relative h-full flex flex-col justify-center px-8 gap-2">
          {links.map((link, i) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                'font-display text-5xl font-semibold tracking-tight transition-all duration-500',
                mobileOpen ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0',
                isActive(link.href) ? 'text-[var(--red)]' : 'text-white'
              )}
              style={{ transitionDelay: mobileOpen ? `${80 + i * 60}ms` : '0ms' }}
            >
              {link.label}
            </Link>
          ))}
          <Link href={cta.href} onClick={() => setMobileOpen(false)} className="btn-primary mt-10 self-start">
            {cta.label} <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </>
  );
}
