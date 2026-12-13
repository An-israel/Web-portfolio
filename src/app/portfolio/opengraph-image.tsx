import { ogCard, OG_SIZE } from '@/lib/og';
import { SWIFT } from '@/lib/swift';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = `${SWIFT.name} — ${SWIFT.tagline}`;

export default function Image() {
  return ogCard({
    brand: 'swift',
    eyebrow: SWIFT.short,
    title: 'Your website. Live in 24 hours.',
    subtitle: SWIFT.description,
  });
}
