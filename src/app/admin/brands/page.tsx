'use client';

import { CrudList } from '@/components/admin/CrudList';

export default function BrandsAdmin() {
  return (
    <CrudList
      table="trusted_brands"
      title="Brands"
      label="brand"
      intro="Logos in the “Trusted by” strip on the home page. White or transparent logos look best on the black background."
      summary={(r) => String(r.website_url ?? '')}
      fields={[
        { key: 'name', label: 'Brand name', type: 'text', required: true, half: true },
        { key: 'website_url', label: 'Website', type: 'url', placeholder: 'https://…', half: true },
        { key: 'logo_url', label: 'Logo', type: 'image', hint: 'SVG or PNG with a transparent background.' },
        { key: 'published', label: 'Show on the site', type: 'checkbox' },
      ]}
    />
  );
}
