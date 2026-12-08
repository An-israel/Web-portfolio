'use client';

import { CrudList } from '@/components/admin/CrudList';

export default function SpeakingAdmin() {
  return (
    <CrudList
      table="speaking_events"
      title="Speaking"
      label="event"
      orderBy="event_date"
      intro="Talks and events on anyisrael.com/speaking. Events with a date in the future show as Upcoming; the rest as Past."
      summary={(r) => [r.event_name, r.event_date, r.location].filter(Boolean).join(' · ')}
      fields={[
        { key: 'title', label: 'Talk title', type: 'text', required: true },
        { key: 'event_name', label: 'Event / organisation', type: 'text', half: true },
        { key: 'event_date', label: 'Date', type: 'date', half: true },
        { key: 'location', label: 'Location', type: 'text', placeholder: 'Lagos, Nigeria — or Online', half: true },
        { key: 'registration_url', label: 'Registration / recap link', type: 'url', placeholder: 'https://…', half: true },
        { key: 'description', label: 'Description', type: 'textarea' },
        { key: 'image_url', label: 'Photo or flyer', type: 'image' },
        { key: 'published', label: 'Show on the site', type: 'checkbox' },
      ]}
    />
  );
}
