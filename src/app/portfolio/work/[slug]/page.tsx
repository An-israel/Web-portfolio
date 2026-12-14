import type { Metadata } from 'next';
import { JsonLd } from '@/components/site/JsonLd';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Code2 } from 'lucide-react';
import { Paragraphs } from '@/components/site/Paragraphs';
import { Reveal } from '@/components/site/Reveal';
import { ImageSlider } from '@/components/site/ImageSlider';
import { fetchAllProjects, fetchProjectBySlug } from '@/lib/data/queries';
import { showcaseImages } from '@/lib/showcase';
import { p } from '@/lib/links';

interface PageProps {
  params: Promise<{ slug: string }>;
}

// Rendered on first visit, then cached; admin saves refresh it.
export const revalidate = 60;

// None prebuilt: each page is rendered on its first visit, then cached (ISR).
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = await fetchProjectBySlug(slug);
  if (!project) return { title: 'Not found' };
  return {
    title: project.title,
    description: project.one_liner,
    alternates: { canonical: p(`/work/${project.slug}`) },
    openGraph: { title: `${project.title} — SwiftCreator`, description: project.one_liner ?? undefined },
  };
}

const SECTIONS = [
  ['The problem', 'problem'],
  ['How it’s built', 'architecture'],
  ['The hard parts', 'build_notes'],
  ['What shipped', 'outcome'],
] as const;

export default async function CaseStudyPage({ params }: PageProps) {
  const { slug } = await params;
  const [project, all] = await Promise.all([fetchProjectBySlug(slug), fetchAllProjects()]);
  if (!project) notFound();

  const idx = all.findIndex((x) => x.slug === project.slug);
  const next = all.length > 1 ? all[(idx + 1) % all.length] : null;
  const images = showcaseImages(project.cover_image_url, project.gallery_urls);
  const meta = [
    ['Role', project.role],
    ['Year', project.year],
    ['Status', project.status],
    ['Category', project.category],
  ].filter(([, v]) => v) as [string, string][];

  const jsonLd = graph(
    {
      '@type': 'CreativeWork',
      name: project.title,
      headline: project.title,
      description: project.one_liner,
      url: absUrl(p(`/work/${project.slug}`)),
      image: images.map((x) => absUrl(x)),
      creator: { '@id': PERSON_ID },
      author: { '@id': PERSON_ID },
      dateCreated: project.year || undefined,
      genre: project.category,
      keywords: project.stack.join(', '),
    },
    breadcrumbLd([
      { name: 'Portfolio', href: p('/') },
      { name: 'Work', href: p('/work') },
      { name: project.title, href: p(`/work/${project.slug}`) },
    ])
  );

  return (
    <article className="px-4 sm:px-6 pt-36 sm:pt-44 pb-12">
      <JsonLd data={jsonLd} />
      <div className="mx-auto max-w-[1280px]">
        <Link href={p('/work')} className="group inline-flex items-center gap-2 text-sm text-[var(--mist)] hover:text-white transition-colors">
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> All work
        </Link>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-[1.4fr_1fr] gap-10 items-end">
          <div>
            <h1 className="font-display text-[clamp(3rem,8vw,7rem)] font-bold leading-[0.92] tracking-[-0.04em] text-white">
              {project.title}
            </h1>
            {project.one_liner && <p className="mt-6 text-lg sm:text-xl text-[var(--mist)] max-w-2xl leading-relaxed">{project.one_liner}</p>}
          </div>
          <div className="border-t border-white/15 pt-6">
            <dl className="grid grid-cols-2 gap-6">
              {meta.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-sm text-[var(--mist)]">{k}</dt>
                  <dd className="mt-1.5 text-white font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 flex flex-wrap gap-2">
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn-primary !py-3 !px-5">
                  Visit live site
                </a>
              )}
              {project.github_url && (
                <a href={project.github_url} target="_blank" rel="noopener noreferrer" className="btn-ghost !py-3 !px-5">
                  View code <Code2 className="w-4 h-4" />
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="mt-12 sm:mt-16">
          {images.length > 0 ? (
            <ImageSlider images={images} title={project.title} />
          ) : (
            <div className="aspect-[16/9] rounded-[36px] bg-[#0d0d0d] flex items-center justify-center">
              <span className="font-display text-[clamp(8rem,22vw,18rem)] font-bold text-white/[0.06]">{project.title.charAt(0)}</span>
            </div>
          )}
        </div>

        <div className="mt-24 divide-y divide-white/15 border-t border-white/15">
          {SECTIONS.map(
            ([title, key]) =>
              project[key] && (
                <Reveal key={key} className="py-12 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 md:gap-12">
                  <div>
                    <h2 className="font-display text-3xl font-bold tracking-tight text-white">{title}</h2>
                  </div>
                  <div className="space-y-5 text-lg text-white/75 leading-relaxed max-w-[65ch]">
                    <Paragraphs text={project[key]} />
                  </div>
                </Reveal>
              )
          )}

          {project.stack.length > 0 && (
            <Reveal className="py-12 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 md:gap-12">
              <h2 className="font-display text-3xl font-bold tracking-tight text-white">Stack</h2>
              <div className="flex flex-wrap gap-2.5">
                {project.stack.map((tech) => (
                  <span key={tech} className="rounded-full border border-white/20 px-4 py-2 text-sm text-white">
                    {tech}
                  </span>
                ))}
              </div>
            </Reveal>
          )}
        </div>

        {next && next.slug !== project.slug && (
          <Reveal className="mt-24">
            <Link href={p(`/work/${next.slug}`)} className="group block border-t border-white/15 pt-10">
              <p className="text-sm text-[var(--mist)]">Next project</p>
              <div className="mt-3 flex items-end justify-between gap-6">
                <p className="font-display text-[clamp(2.5rem,7vw,6rem)] font-bold leading-none tracking-[-0.04em] text-white group-hover:text-[var(--red)] transition-colors">
                  {next.title}
                </p>
              </div>
            </Link>
          </Reveal>
        )}
      </div>
    </article>
  );
}
