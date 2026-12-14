import Link from 'next/link';

/**
 * Section title row: a big title with a red accent word, and an optional
 * text link on the right. `eyebrow` is accepted for older call sites but
 * not shown: a label over every heading reads as template, not design.
 */
export function SectionHead({ title, accent, href, cta }: { eyebrow?: string; title: string; accent: string; href?: string; cta?: string }) {
  return (
    <div className="mb-12 sm:mb-16 flex flex-wrap items-end justify-between gap-6">
      <h2 className="font-display text-[clamp(2.5rem,6vw,5rem)] font-bold leading-[0.95] tracking-[-0.035em] text-white max-w-[16ch]">
        {title} <span className="text-[var(--red)]">{accent}</span>
      </h2>
      {href && cta && (
        <Link href={href} className="text-link">
          {cta}
        </Link>
      )}
    </div>
  );
}
