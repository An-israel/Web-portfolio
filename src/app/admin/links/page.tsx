'use client';

import Link from 'next/link';
import { CrudList } from '@/components/admin/CrudList';
import { adm } from '@/lib/links';

const KIND_LABEL: Record<string, string> = {
  link: 'Button',
  banner: 'Featured banner',
  product: 'Product',
  freebie: 'Freebie',
};

export default function LinksAdmin() {
  return (
    <>
      <CrudList
        table="link_items"
        title="Link in bio"
        label="entry"
        intro="Everything on anyisrael.com/links, top to bottom in the order you set. Buttons and banners open your link; products show a “Buy now” button to your store; freebies ask for an email first, then unlock the download (sign-ups land in Subscribers)."
        defaults={{ kind: 'link' }}
        summary={(r) =>
          [KIND_LABEL[String(r.kind)] ?? r.kind, r.price, `${Number(r.clicks ?? 0)} ${r.kind === 'freebie' ? 'downloads' : 'clicks'}`]
            .filter(Boolean)
            .join(' · ')
        }
        fields={[
          { key: 'title', label: 'Title', type: 'text', required: true },
          {
            key: 'kind',
            label: 'Type',
            type: 'select',
            half: true,
            options: [
              { value: 'link', label: 'Button — a simple link' },
              { value: 'banner', label: 'Featured banner — big image card' },
              { value: 'product', label: 'Product — “Buy now” to your store' },
              { value: 'freebie', label: 'Freebie — email to unlock download' },
            ],
          },
          { key: 'price', label: 'Price (products)', type: 'text', placeholder: '₦7,500', half: true },
          {
            key: 'url',
            label: 'Link — page, store or download file',
            type: 'url',
            required: true,
            placeholder: 'https://…',
          },
          { key: 'description', label: 'Short description (optional)', type: 'textarea', rows: 2 },
          { key: 'button_label', label: 'Button text (optional)', type: 'text', placeholder: 'Buy now / Get it free', half: true },
          { key: 'image_url', label: 'Image (banners, products, freebies — or a small icon for buttons)', type: 'image' },
          { key: 'published', label: 'Show on the page', type: 'checkbox' },
        ]}
      />
      <p className="mt-8 max-w-3xl text-xs text-[var(--mist)]">
        The page also shows your photo, the bio and newsletter text from{' '}
        <Link href={adm('/settings')} className="underline hover:text-[var(--platinum)]">
          Settings
        </Link>
        , your social links, and buttons to your website and portfolio.
      </p>
    </>
  );
}
