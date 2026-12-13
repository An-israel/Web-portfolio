// ------------------------------------------------------------
// SwiftCreator — the agency brand the portfolio subdomain runs as.
// The personal site (anyisrael.com) keeps Aniekan's own brand.
// ------------------------------------------------------------
import { whatsAppTo } from '@/lib/brief';

export const SWIFT = {
  name: 'SwiftCreator',
  tagline: 'Websites live in 24 hours.',
  short: 'Websites · Design · Ads',
  description:
    'SwiftCreator is a design and web studio. We build professional websites in 24 hours, design brands people trust, and run ads that bring customers.',
  founder: 'Aniekan Israel',
} as const;

/** "Chat us on WhatsApp" link with a ready-typed first message. */
export function swiftWhatsApp(phone: string, text = 'Hi SwiftCreator, I’d like to start a project.'): string {
  return whatsAppTo(phone, text);
}
