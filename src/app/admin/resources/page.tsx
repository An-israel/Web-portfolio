'use client';

import { CrudList } from '@/components/admin/CrudList';

export default function ResourcesAdmin() {
  return (
    <CrudList
      table="resources"
      title="Resources"
      label="resource"
      intro="Books, guides and templates on anyisrael.com/resources. For free items the link is the download; for paid items it's your store page."
      defaults={{ category: 'Mindset', is_free: true }}
      summary={(r) => [r.category, r.is_free ? 'Free' : r.price || 'Paid'].filter(Boolean).join(' · ')}
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'category', label: 'Category', type: 'select', options: ['Mindset', 'Design', 'Business', 'Content', 'Templates', 'Books'], half: true },
        { key: 'price', label: 'Price (paid items)', type: 'text', placeholder: '₦5,000', half: true },
        { key: 'file_url', label: 'Download or store link', type: 'url', placeholder: 'https://…' },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'image_url', label: 'Cover image', type: 'image' },
        { key: 'is_free', label: 'Free', type: 'checkbox' },
        { key: 'published', label: 'Show on the site', type: 'checkbox' },
      ]}
    />
  );
}
