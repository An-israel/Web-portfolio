import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { MonoLabel } from '@/components/site/MonoLabel';
import { Reveal } from '@/components/site/Reveal';

/** Section title row: eyebrow, big title with a red accent, optional link. */
export function SectionHead({ eyebrow, title, accent, href, cta }: { eyebrow: string; title: string; accent: string; href?: string; cta?: string }) {
  return (
    <Reveal className="mb-12 sm:mb-16 flex flex-wrap items-end justify-between gap-6">
      <div>
        <MonoLabel className="text-[var(--mist)]">
          <span className="text-[var(--red)]">●</span> {eyebrow}
        </MonoLabel>
        <h2 className="mt-5 font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[0.95] tracking-[-0.035em] text-white max-w-[16ch]">
          {title} <span className="text-[var(--red)]">{accent}</span>
        </h2>
      </div>
      {href && cta && (
        <Link href={href} className="btn-ghost">
          {cta} <ArrowRight className="w-4 h-4" />
        </Link>
      )}
    </Reveal>
  );
}
