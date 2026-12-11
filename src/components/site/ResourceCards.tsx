import Image from 'next/image';
import Link from 'next/link';
import { Download } from 'lucide-react';
import { categoryLabel, type FreeResource } from '@/lib/free-resources';

/**
 * The resource cover grid. Rendered by the interactive library (with onOpen, so a
 * click opens the quick download box) and on the server as its fallback, so the
 * page's HTML always lists every resource link for search engines.
 */
export function ResourceCards({ items, onOpen }: { items: FreeResource[]; onOpen?: (x: FreeResource) => void }) {
  return (
    <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 lg:grid-cols-4 lg:gap-x-6 lg:gap-y-12">
      {items.map((x) => (
        <li key={x.slug}>
          {/* A real link (so search engines find every resource page); a normal click opens the quick download box. */}
          <Link
            href={`/resources/${x.slug}`}
            onClick={
              onOpen &&
              ((e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
                e.preventDefault();
                onOpen(x);
              })
            }
            className="group block w-full text-left"
            aria-label={`Get “${x.title}” free`}
          >
            <div className="relative aspect-[4/5] overflow-hidden rounded-[18px] border border-white/10 bg-[#0a0a0a] transition-all duration-500 group-hover:-translate-y-1 group-hover:border-[var(--red)]/60 group-hover:shadow-[0_24px_60px_-24px_rgba(255,0,0,0.45)] sm:rounded-[22px]">
              <Image
                src={x.cover}
                alt=""
                fill
                sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 300px"
                className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              />
              <span className="absolute inset-x-3 bottom-3 flex translate-y-2 items-center justify-center gap-1.5 rounded-full bg-white py-2.5 text-xs font-semibold text-black opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 sm:text-sm">
                <Download className="h-4 w-4" /> Get it free
              </span>
            </div>
            <p className="mt-3 line-clamp-2 text-sm font-semibold leading-snug text-white sm:text-[15px]">{x.title}</p>
            <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 sm:text-[11px]">
              {categoryLabel(x.category)}
            </p>
          </Link>
        </li>
      ))}
    </ul>
  );
}
