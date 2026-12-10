'use client';

import { CrudList } from '@/components/admin/CrudList';

export default function BooksAdmin() {
  return (
    <CrudList
      table="books"
      title="Books"
      label="book"
      intro="Each book gets a sales page at anyisrael.com/books/<web-address>. “Buy” opens your store link (Selar, Amazon…). The site never hosts the book file."
      defaults={{ author: 'Aniekan Israel', currency: 'NGN', format: 'eBook (PDF)' }}
      summary={(r) => [r.price_text, r.format, r.pages ? `${r.pages} pages` : null].filter(Boolean).join(' · ')}
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'slug', label: 'Web address (e.g. are-you-the-problem)', type: 'text', required: true, half: true },
        { key: 'subtitle', label: 'Subtitle', type: 'text', half: true },
        { key: 'cover_url', label: 'Cover', type: 'image', hint: 'Portrait book cover, about 1000×1360.' },
        { key: 'buy_url', label: 'Buy link (Selar…)', type: 'url', required: true, placeholder: 'https://selar.com/…', half: true },
        { key: 'price_text', label: 'Price shown', type: 'text', placeholder: '₦5,000', half: true },
        { key: 'price_amount', label: 'Price as a number (for Google)', type: 'text', placeholder: '5000', half: true },
        { key: 'currency', label: 'Currency code', type: 'text', placeholder: 'NGN', half: true },
        { key: 'format', label: 'Format', type: 'text', placeholder: 'eBook (PDF)', half: true },
        { key: 'pages', label: 'Pages', type: 'text', placeholder: '83', half: true },
        { key: 'author', label: 'Author', type: 'text', half: true },
        { key: 'tagline', label: 'One-paragraph pitch (top of the page)', type: 'textarea', rows: 3 },
        { key: 'description', label: 'About the book — one paragraph per line', type: 'textarea', rows: 6 },
        { key: 'audience', label: '“This book is for you if…” — one per line', type: 'textarea', rows: 5 },
        { key: 'outcomes', label: 'What you’ll learn — one per line: Title | description', type: 'textarea', rows: 8 },
        { key: 'contents', label: 'Contents — one per line; start a line with “# ” for a part heading', type: 'textarea', rows: 8 },
        { key: 'quote', label: 'Big quote', type: 'text' },
        { key: 'published', label: 'Show on the site', type: 'checkbox' },
      ]}
    />
  );
}
