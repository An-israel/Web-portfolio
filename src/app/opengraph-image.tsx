import { ogCard, OG_SIZE } from '@/lib/og';

export const size = OG_SIZE;
export const contentType = 'image/png';
export const alt = 'Aniekan Israel — websites, brands and products';

export default function Image() {
  return ogCard({
    eyebrow: 'Designer · Mindset coach · Speaker',
    title: 'Aniekan Israel.',
    subtitle: 'Helping ambitious people build skills, brands and lives of impact — and building the websites and products to match.',
  });
}
