'use client';

import { useState } from 'react';
import { Download } from 'lucide-react';
import { GetResource } from './FreeResourceLibrary';
import { FREE_RESOURCES } from '@/lib/free-resources';

/** "Download free PDF" on a resource's own page — opens the same email / one-click step. */
export function ResourceDownloadButton({ slug, className }: { slug: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const item = FREE_RESOURCES.find((x) => x.slug === slug);
  if (!item) return null;
  return (
    <>
      <button onClick={() => setOpen(true)} className={className ?? 'btn-primary'}>
        <Download className="h-4 w-4" /> Download free PDF
      </button>
      {open && <GetResource item={item} onClose={() => setOpen(false)} />}
    </>
  );
}
