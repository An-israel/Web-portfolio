import type { Metadata } from 'next';
import { JsonLd } from '@/components/site/JsonLd';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, Code2 } from 'lucide-react';
import { MonoLabel } from '@/components/site/MonoLabel';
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
  ['THE PROBLEM', 'Why it needed to exist.', 'problem'],
  ['THE ARCHITECTURE', 'How it’s built.', 'architecture'],
  ['THE BUILD', 'The hard parts.', 'build_notes'],
  ['THE OUTCOME', 'What shipped.', 'outcome'],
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
            <MonoLabel className="text-[var(--mist)]">
              <span className="text-[var(--red)]">●</span> CASE STUDY
            </MonoLabel>
            <h1 className="mt-5 font-display text-[clamp(3rem,8vw,7rem)] font-bold leading-[0.92] tracking-[-0.04em] text-white">
              {project.title}
            </h1>
            {project.one_liner && <p className="mt-6 text-lg sm:text-xl text-[var(--mist)] max-w-2xl leading-relaxed">{project.one_liner}</p>}
          </div>
          <div className="glass rounded-[28px] p-6 sm:p-8">
            <dl className="grid grid-cols-2 gap-6">
              {meta.map(([k, v]) => (
                <div key={k}>
                  <dt className="text-xs uppercase tracking-[0.16em] text-[var(--mist)]">{k}</dt>
                  <dd className="mt-1.5 text-white font-medium">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="mt-7 flex flex-wrap gap-2">
              {project.live_url && (
                <a href={project.live_url} target="_blank" rel="noopener noreferrer" className="btn-primary !py-3 !px-5">
                  Visit live site <ArrowUpRight className="w-4 h-4" />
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
            <div className="glass aspect-[16/9] rounded-[36px] flex items-center justify-center">
              <span className="font-display text-[clamp(8rem,22vw,18rem)] font-bold text-white/[0.06]">{project.title.charAt(0)}</span>
            </div>
          )}
        </div>

        <div className="mt-24 space-y-6">
          {SECTIONS.map(
            ([label, title, key]) =>
              project[key] && (
                <Reveal key={key} className="glass rounded-[28px] p-8 sm:p-12 grid grid-cols-1 md:grid-cols-[260px_1fr] gap-6 md:gap-12">
                  <div>
                    <MonoLabel className="text-[var(--red)]">{label}</MonoLabel>
                    <h2 className="mt-3 font-display text-3xl font-bold tracking-tight text-white">{title}</h2>
                  </div>
                  <div className="space-y-5 text-lg text-white/75 leading-relaxed max-w-[65ch]">
                    <Paragraphs text={project[key]} />
                  </div>
                </Reveal>
              )
          )}

          {project.stack.length > 0 && (
            <Reveal className="glass rounded-[28px] p-8 sm:p-12">
              <MonoLabel className="text-[var(--red)]">STACK</MonoLabel>
              <div className="mt-6 flex flex-wrap gap-2.5">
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
            <Link href={p(`/work/${next.slug}`)} className="glass glass-hover group block rounded-[36px] p-10 sm:p-16">
              <MonoLabel className="text-[var(--mist)]">NEXT PROJECT</MonoLabel>
              <div className="mt-4 flex items-end justify-between gap-6">
                <p className="font-display text-[clamp(2.5rem,7vw,6rem)] font-bold leading-none tracking-[-0.04em] text-white group-hover:text-[var(--red)] transition-colors">
                  {next.title}
                </p>
                <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-white text-[#000] transition-all duration-500 group-hover:bg-[var(--red)] group-hover:text-[var(--on-red)] group-hover:rotate-45">
                  <ArrowUpRight className="w-7 h-7" />
                </span>
              </div>
            </Link>
          </Reveal>
        )}
      </div>
    </article>
  );
}
