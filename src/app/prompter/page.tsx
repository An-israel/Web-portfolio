import type { Metadata, Viewport } from 'next';
import { PrompterLoader } from '@/components/prompter/PrompterLoader';

// anyisrael.com/prompter: a camera with the script on screen, for recording
// short videos. Private tool: kept out of search results.
export const metadata: Metadata = {
  title: 'Teleprompter',
  robots: { index: false, follow: false },
  appleWebApp: { capable: true, title: 'Prompter', statusBarStyle: 'black-translucent' },
};

export const viewport: Viewport = {
  themeColor: '#000000',
  viewportFit: 'cover',
};

export default function PrompterPage() {
  return <PrompterLoader />;
}
