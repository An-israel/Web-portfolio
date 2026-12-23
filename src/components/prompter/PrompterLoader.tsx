'use client';

import dynamic from 'next/dynamic';

// The teleprompter uses the camera and saved settings, so it only runs in the browser.
export const PrompterLoader = dynamic(() => import('./Prompter').then((m) => m.Prompter), {
  ssr: false,
  loading: () => <main className="fixed inset-0 bg-black" />,
});
