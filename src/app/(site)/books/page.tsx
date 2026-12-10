import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { PageHero } from '@/components/site/PageHero';
import { JsonLd } from '@/components/site/JsonLd';
import { fetchBooks } from '@/lib/data/queries';
import { PERSON_ID, absUrl, breadcrumbLd, graph } from '@/lib/seo';
import { m } from '@/lib/links';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Books',
  description: 'Books by Aniekan Israel on mindset, purpose and building a life of impact — starting with “Are You the Problem?”.',
  alternates: { canonical: m('/books') },
};

export default async function BooksPage() {
  const books = await fetchBooks();
  const jsonLd = graph(
    {
      '@type': 'ItemList',
      name: 'Books by Aniekan Israel',
      itemListElement: books.map((b, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        item: { '@type': 'Book', name: b.title, url: absUrl(m(`/books/${b.slug}`)), author: { '@id': PERSON_ID } },
      })),
    },
    breadcrumbLd([{ name: 'Home', href: m('/') }, { name: 'Books', href: m('/books') }])
  );

  return (
    <>
      <JsonLd data={jsonLd} />
      <PageHero eyebrow="BOOKS" title="Read it." accent="Then do it." intro="Books on mindset, purpose and execution — written for ambitious young people who are done waiting." />
      <section className="px-4 sm:px-6">
        <ul className="mx-auto grid max-w-[1180px] grid-cols-1 gap-8 md:grid-cols-2">
          {books.map((b) => (
            <li key={b.slug}>
              <Link href={m(`/books/${b.slug}`)} className="glass glass-hover group grid grid-cols-[120px_minmax(0,1fr)] items-center gap-6 rounded-[28px] p-6 sm:grid-cols-[160px_minmax(0,1fr)] sm:p-8">
                {b.cover_url && (
                  <div className="relative aspect-[1000/1358] overflow-hidden rounded-[4px_12px_12px_4px] shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)]">
                    <Image src={b.cover_url} alt={`${b.title} book cover`} fill sizes="160px" className="object-cover transition-transform duration-700 group-hover:scale-[1.03]" />
                  </div>
                )}
                <div>
                  <h2 className="font-display text-2xl font-bold leading-tight text-white sm:text-3xl">{b.title}</h2>
                  {b.subtitle && <p className="mt-2 text-white/65">{b.subtitle}</p>}
                  <p className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    {b.price_text && <span className="font-display text-xl font-bold text-white">{b.price_text}</span>}
                    <span className="inline-flex items-center gap-1 font-semibold text-white group-hover:text-[var(--red)]">
                      See the book <ArrowRight className="h-4 w-4" />
                    </span>
                  </p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
