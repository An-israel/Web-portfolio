import { fetchBooks, fetchPosts, fetchSiteSettings } from '@/lib/data/queries';
import { FREE_RESOURCES, FREE_RESOURCE_CATEGORIES } from '@/lib/free-resources';
import { PERSON_DESCRIPTION, absUrl, socialProfiles } from '@/lib/seo';
import { m, p } from '@/lib/links';
import { PACKAGES, ADD_ONS, CARE_PLANS, PACKAGES_FROM } from '@/lib/data/packages';

// /llms.txt — a plain-language map of the site for AI assistants (ChatGPT,
// Perplexity, Claude, Gemini…), following the llmstxt.org convention.
export const revalidate = 3600;

export async function GET() {
  const [s, posts, books] = await Promise.all([fetchSiteSettings(), fetchPosts(), fetchBooks()]);
  const a = (href: string) => absUrl(href);
  const lines: string[] = [
    '# Aniekan Israel',
    '',
    `> ${PERSON_DESCRIPTION}`,
    '',
    `Website: ${a(m('/'))} · Portfolio: ${a(p('/'))} · Username on every social platform: @an_yisrael`,
    `Contact: ${s.email}`,
    ...(socialProfiles(s).length ? ['', `Profiles: ${socialProfiles(s).join(' · ')}`] : []),
    '',
    '## About',
    `- [About Aniekan Israel](${a(m('/about'))}): story, values, timeline and how he works`,
    `- [Mindset coaching](${a(m('/coaching'))}): 1:1 sessions, programmes and workshops`,
    `- [Speaking](${a(m('/speaking'))}): talks and events; book him to speak`,
    `- [Contact](${a(m('/contact'))}): coaching, speaking, design & build, brand strategy`,
    `- [Blog](${a(m('/blog'))}): articles by Aniekan Israel`,
    `- [Books](${a(m('/books'))}): books by Aniekan Israel`,
    '',
    '## Design & web development (portfolio)',
    `- [Portfolio](${a(p('/'))}): brand identities, websites, online stores and web apps`,
    `- [Work](${a(p('/work'))}): case studies`,
    `- [Services](${a(p('/services'))}): what he builds and how much it costs. Packages from ${PACKAGES_FROM} (${[...PACKAGES, ...ADD_ONS].map((x) => `${x.title} ${x.price}`).join(', ')}); monthly care plans (${CARE_PLANS.map((x) => `${x.title} ${x.price} a month`).join(', ')})`,
    `- [Courses](${a(p('/courses'))}): paid skill courses (web development, design, content creation, video editing)`,
    `- [Start a project](${a(p('/hire'))})`,
    '',
    `## ${FREE_RESOURCES.length} free resources (PDF guides, prompt packs, templates, checklists)`,
    `All free at ${a(m('/resources'))} — leave a name and email and the PDF downloads instantly.`,
  ];
  for (const c of FREE_RESOURCE_CATEGORIES) {
    lines.push('', `### ${c.label}`);
    for (const x of FREE_RESOURCES.filter((r) => r.category === c.id)) {
      lines.push(`- [${x.title}](${a(m(`/resources/${x.slug}`))}): ${x.subtitle}`);
    }
  }
  if (books.length) {
    lines.push('', '## Books by Aniekan Israel');
    for (const b of books) {
      lines.push(`- [${b.title}](${a(m(`/books/${b.slug}`))})${b.subtitle ? ` — ${b.subtitle}` : ''}${b.price_text ? ` (${b.price_text})` : ''}: ${b.tagline ?? ''}`);
    }
  }
  if (posts.length) {
    lines.push('', '## Articles by Aniekan Israel');
    for (const p of posts.slice(0, 50)) {
      const href = p.mode === 'linkout' && p.original_url ? p.original_url : a(m(`/blog/${p.slug}`));
      lines.push(`- [${p.title}](${href})${p.excerpt ? `: ${p.excerpt}` : ''}`);
    }
  }
  return new Response(lines.join('\n') + '\n', {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' },
  });
}
