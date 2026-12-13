import { cn } from '@/lib/utils';

// ------------------------------------------------------------
// SwiftCreator logo — the "Bolt" mark (a lightning bolt in a
// rounded tile) + wordmark. Gold #FFD159 on dark; the tile flips
// to ink on gold backgrounds via `tone`.
// ------------------------------------------------------------

export const SWIFT_GOLD = '#FFD159';
export const SWIFT_INK = '#0A0A0A';

/** The bolt mark on its own (icons, avatars, favicons). */
export function SwiftMark({ className, tone = 'gold' }: { className?: string; tone?: 'gold' | 'ink' }) {
  const tile = tone === 'gold' ? SWIFT_GOLD : SWIFT_INK;
  const bolt = tone === 'gold' ? SWIFT_INK : SWIFT_GOLD;
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <rect x="4" y="4" width="92" height="92" rx="24" fill={tile} />
      <path fill={bolt} d="M57 14 L26 56 H47 L41 86 L74 42 H53 L60 14 Z" />
    </svg>
  );
}

/** Mark + "SwiftCreator" wordmark ("Swift" white, "Creator" gold). */
export function SwiftLogo({ className, size = 'md' }: { className?: string; size?: 'md' | 'lg' }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5 whitespace-nowrap', className)}>
      <SwiftMark className={size === 'lg' ? 'h-10 w-10' : 'h-7 w-7'} />
      <span className={cn('font-display font-extrabold tracking-[-0.04em] text-white', size === 'lg' ? 'text-3xl' : 'text-[19px]')}>
        Swift<span style={{ color: SWIFT_GOLD }}>Creator</span>
      </span>
    </span>
  );
}
