interface PulseLineProps {
  className?: string;
  animated?: boolean;
}

/**
 * Used to draw an animated heartbeat line as decoration. Removed: it read as
 * filler. Kept as a no-op so older call sites still compile.
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export function PulseLine(_props: PulseLineProps) {
  return null;
}
