import { MonoLabel } from '@/components/site/MonoLabel';

/** Big statement header used at the top of portfolio pages. */
export function PageHero({
  eyebrow,
  title,
  accent,
  intro,
  children,
}: {
  eyebrow: string;
  title: string;
  /** Last word(s) shown in the brand red. */
  accent?: string;
  intro?: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="px-4 sm:px-6 pt-40 sm:pt-48 pb-16 sm:pb-24">
      <div className="mx-auto max-w-[1280px]">
        <MonoLabel className="text-[var(--mist)]">
          <span className="text-[var(--red)]">●</span> {eyebrow}
        </MonoLabel>
        <h1 className="mt-6 font-display text-[clamp(3rem,9vw,8.5rem)] font-bold leading-[0.92] tracking-[-0.04em] text-white max-w-[14ch]">
          {title}
          {accent && <span className="text-[var(--red)]"> {accent}</span>}
        </h1>
        {intro && <p className="mt-8 text-lg sm:text-xl text-[var(--mist)] max-w-2xl leading-relaxed">{intro}</p>}
        {children}
      </div>
    </section>
  );
}
