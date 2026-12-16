import type { Metadata } from 'next';
import Link from 'next/link';
import { Check } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { Reveal } from '@/components/site/Reveal';
import { SERVICES } from '@/lib/data/services';
import { PACKAGES, ADD_ONS, CARE_PLANS, PACKAGE_TERMS, PACKAGES_FROM, type Package } from '@/lib/data/packages';
import { p } from '@/lib/links';

export const metadata: Metadata = {
  title: 'Services',
  description:
    `Brand, website and online store packages from ${PACKAGES_FROM}, plus monthly care plans. Designed and built end to end by SwiftCreator.`,
  alternates: { canonical: p('/services') },
};

const STEPS = [
  ['Tell us what you need', 'Chat us on WhatsApp or fill in a short form. For bigger projects we send a detailed brief to complete at your own pace.'],
  ['Get a clear quote', 'We review everything and come back with a plan, timeline and price, usually within a few hours.'],
  ['Design, then build', 'You see the design first. Once you’re happy, we build it fast and keep you updated as it comes together.'],
  ['Launch and beyond', 'We go live (a business website within 24 hours), show you how to manage it, and stay on hand for care, ads and new ideas.'],
] as const;

function PackageCard({ pkg, delay = 0 }: { pkg: Package; delay?: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <div
        id={pkg.key}
        className={`h-full flex flex-col rounded-[28px] border p-7 sm:p-8 scroll-mt-28 ${
          pkg.highlight ? 'border-white/40 bg-white/[0.04]' : 'border-white/15'
        }`}
      >
        <h3 className="font-display text-2xl text-[var(--platinum)]">{pkg.title}</h3>
        <p className="mt-5 flex items-baseline gap-2">
          <span className="font-display text-4xl sm:text-5xl font-bold tracking-tight text-white">{pkg.price}</span>
          <span className="text-sm text-[var(--mist)]">{pkg.priceNote}</span>
        </p>
        {pkg.timeline && <p className="mt-1 text-sm text-[var(--mist)]">Ready in {pkg.timeline}</p>}
        <p className="mt-4 text-[var(--mist)]">{pkg.summary}</p>
        <ul className="mt-6 space-y-2 flex-1">
          {pkg.includes.map((item) => (
            <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--platinum)]">
              <Check className="w-4 h-4 text-[var(--silver)] shrink-0 mt-0.5" />
              {item}
            </li>
          ))}
        </ul>
        <Link
          href={p(`/hire?service=${pkg.service}`)}
          className={`mt-8 self-start inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-medium transition-colors ${
            pkg.highlight
              ? 'bg-white text-[#000] hover:bg-[var(--red)] hover:text-[var(--on-red)]'
              : 'border border-white/30 text-[var(--white)] hover:bg-[var(--white)] hover:text-[var(--obsidian)]'
          }`}
        >
          Start with {pkg.title}
        </Link>
      </div>
    </Reveal>
  );
}

export default function ServicesPage() {
  return (
    <>
      <PageHero
        eyebrow="SERVICES"
        title="Design and build, under one"
        accent="roof."
        intro={`From your logo to your live website, one person designs it, builds it and keeps it running. Packages start from ${PACKAGES_FROM}.`}
      />

      {/* ---------- PACKAGES ---------- */}
      <section id="packages" className="scroll-mt-28">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 pt-16">
          <h2 className="font-display text-3xl sm:text-4xl text-[var(--platinum)]">Packages, from {PACKAGES_FROM}</h2>
          <p className="mt-3 max-w-[640px] text-[var(--mist)]">Fixed prices in US dollars, so you know the cost before we start.</p>
          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {PACKAGES.map((pkg, i) => (
              <PackageCard key={pkg.key} pkg={pkg} delay={i * 80} />
            ))}
          </div>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...ADD_ONS, ...CARE_PLANS].map((pkg, i) => (
              <PackageCard key={pkg.key} pkg={pkg} delay={i * 80} />
            ))}
          </div>
          <p className="mt-8 text-sm text-[var(--mist)]">{PACKAGE_TERMS} Need something different? Every service below can be quoted on its own.</p>
        </div>
      </section>

      <section>
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-16 grid grid-cols-1 lg:grid-cols-2 gap-x-16">
          {SERVICES.map((s, i) => (
            <Reveal key={s.key} delay={(i % 2) * 80}>
              <div id={s.key} className="h-full flex flex-col border-t border-white/15 pt-8 pb-14 scroll-mt-28">
                <div className="flex items-start justify-between gap-4">
                  <h2 className="font-display text-2xl text-[var(--platinum)]">{s.title}</h2>
                  {s.monthly && <span className="shrink-0 mt-1.5 text-sm text-[var(--mist)]">Monthly plan</span>}
                </div>
                <p className="mt-3 text-[var(--mist)]">{s.summary}</p>
                <ul className="mt-6 space-y-2">
                  {s.includes.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[var(--platinum)]">
                      <Check className="w-4 h-4 text-[var(--silver)] shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm text-[var(--mist)]">
                  <span className="text-white/80">Ideal for: </span>
                  {s.idealFor}
                </p>
                <div className="mt-8 flex-1 flex items-end">
                  <Link
                    href={p(`/hire?service=${s.key}`)}
                    className="group inline-flex items-center gap-2 rounded-full border border-white/30 px-5 py-3 text-sm font-medium text-[var(--white)] hover:bg-[var(--white)] hover:text-[var(--obsidian)] transition-colors"
                  >
                    Start this project
                  </Link>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="border-t border-[var(--steel)]">
        <div className="max-w-[1280px] mx-auto px-6 lg:px-8 py-20">
          <h2 className="font-display text-3xl sm:text-4xl text-[var(--platinum)]">How it works</h2>
          <ol className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {STEPS.map(([title, body], i) => (
              <Reveal key={title} as="li" delay={i * 60}>
                <h3 className="font-display text-xl text-[var(--platinum)]">
                  <span className="text-[var(--mist)]">{i + 1}.</span> {title}
                </h3>
                <p className="mt-2 text-sm text-[var(--mist)] leading-relaxed">{body}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="border-t border-[var(--steel)]">
        <div className="max-w-[760px] mx-auto px-6 lg:px-8 py-24 text-center">
          <h2 className="font-display text-3xl sm:text-4xl text-[var(--platinum)]">Not sure what you need?</h2>
          <p className="mt-4 text-[var(--mist)]">Tell us about your business and we’ll recommend the right mix.</p>
          <Link
            href={p('/hire')}
            className="mt-8 inline-block rounded-full bg-white text-[#000] hover:bg-[var(--red)] hover:text-[var(--on-red)] px-7 py-3.5 text-sm font-semibold hover:opacity-90"
          >
            Start your project
          </Link>
        </div>
      </section>
    </>
  );
}
