import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { NextRequest, NextResponse } from 'next/server';
import { downloadName, findFreeResource } from '@/lib/free-resources';
import { verifyDownloadToken } from '@/lib/server/download-token';

export const dynamic = 'force-dynamic';

// Streams a free-resource PDF as a download — only with a valid, unexpired
// link from /api/subscribe. The files live outside /public on purpose.
export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const item = findFreeResource(slug);
  const token = req.nextUrl.searchParams.get('t');

  if (!item || !verifyDownloadToken(slug, token)) {
    const back = new URL('/resources', req.url);
    if (item) back.searchParams.set('get', item.slug); // reopen that resource's email step
    return NextResponse.redirect(back, 302);
  }

  try {
    const file = await readFile(path.join(process.cwd(), 'content/free-resources', item.file));
    return new NextResponse(new Uint8Array(file), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${downloadName(item)}"`,
        'Content-Length': String(file.length),
        'Cache-Control': 'private, no-store',
        'X-Robots-Tag': 'noindex',
      },
    });
  } catch (err) {
    console.error('[resources] missing file', item.file, err);
    return NextResponse.json({ ok: false, error: 'File not found' }, { status: 404 });
  }
}
