import { fetchPosts } from '@/lib/data/queries';
import { summaryOf } from '@/lib/blog';
import { cleanPostHtml } from '@/lib/server/sanitize';
import { absUrl } from '@/lib/seo';
import { m } from '@/lib/links';

// RSS feed of the blog — for feed readers, newsletter tools (e.g. RSS-to-email) and crawlers.
export const revalidate = 600;

const x = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET() {
  const posts = await fetchPosts();
  const items = posts
    .map((p) => {
      const link = p.mode === 'linkout' && p.original_url ? p.original_url : absUrl(m(`/blog/${p.slug}`));
      return `    <item>
      <title>${x(p.title)}</title>
      <link>${x(link)}</link>
      <guid isPermaLink="false">${p.id}</guid>
      <pubDate>${new Date(p.published_at).toUTCString()}</pubDate>
      <category>${x(p.topic)}</category>
      <dc:creator>Aniekan Israel</dc:creator>
      <description>${x(summaryOf(p, 300))}</description>${
        p.mode !== 'linkout' ? `\n      <content:encoded><![CDATA[${cleanPostHtml(p.body_html).replace(/]]>/g, ']]&gt;')}]]></content:encoded>` : ''
      }
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:content="http://purl.org/rss/1.0/modules/content/">
  <channel>
    <title>Aniekan Israel — Blog</title>
    <link>${absUrl(m('/blog'))}</link>
    <atom:link href="${absUrl(m('/blog/rss.xml'))}" rel="self" type="application/rss+xml" />
    <description>Mindset, personal brand, design, websites and AI — by Aniekan Israel (@an_yisrael).</description>
    <language>en</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' } });
}
