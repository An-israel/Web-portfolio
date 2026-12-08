'use client';

import { CrudList } from '@/components/admin/CrudList';

export default function CoachingOffersAdmin() {
  return (
    <CrudList
      table="coaching_offers"
      title="Mindset coaching"
      label="offer"
      intro="Offers on anyisrael.com/coaching. Leave the booking link empty and “Book now” opens the contact form instead. (Paid skill courses live under Courses.)"
      defaults={{ offer_type: '1:1 session' }}
      summary={(r) => [r.offer_type, r.duration, r.price].filter(Boolean).join(' · ')}
      fields={[
        { key: 'title', label: 'Title', type: 'text', required: true },
        { key: 'offer_type', label: 'Type', type: 'select', options: ['1:1 session', 'Programme', 'Group', 'Workshop'], half: true },
        { key: 'price', label: 'Price', type: 'text', placeholder: '₦50,000 — or Free', half: true },
        { key: 'duration', label: 'Duration', type: 'text', placeholder: '60 minutes / 6 weeks', half: true },
        { key: 'booking_url', label: 'Booking link (Calendly, payment page…)', type: 'url', placeholder: 'https://…', half: true },
        { key: 'description', label: 'Description', type: 'textarea', rows: 4 },
        { key: 'image_url', label: 'Image', type: 'image' },
        { key: 'published', label: 'Show on the site', type: 'checkbox' },
      ]}
    />
  );
}
