import Image from 'next/image';
import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatPostDate, outletOf, readingMinutes, summaryOf } from '@/lib/blog';
import { m } from '@/lib/links';
import type { Post } from '@/types';

/** A blog card. "Link to another site" posts open the original in a new tab. */
export function PostCard({ post, large }: { post: Post; large?: boolean }) {
  const external = post.mode === 'linkout';
  const href = external ? post.original_url! : m(`/blog/${post.slug}`);
  const meta = [
    post.topic,
    formatPostDate(post.published_at),
    external ? `On ${outletOf(post)}` : `${readingMinutes(post.body_html)} min read`,
  ];

  const inner = (
    <>
      <div className={cn('relative overflow-hidden rounded-[22px] border border-white/10 bg-[#0a0a0a]', large ? 'aspect-[16/9]' : 'aspect-[3/2]')}>
        {post.cover_url ? (
          <Image
            src={post.cover_url}
            alt=""
            fill
            sizes={large ? '(max-width: 1024px) 100vw, 1180px' : '(max-width: 768px) 100vw, 400px'}
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        ) : (
          <div className="absolute inset-0 flex items-end bg-[radial-gradient(circle_at_85%_10%,rgba(var(--red-rgb),0.35),transparent_55%)] p-6">
            <span className="font-display text-3xl font-bold leading-tight tracking-tight text-white/90 line-clamp-3">{post.title}</span>
          </div>
        )}
        {post.mode !== 'original' && (
          <span className="absolute left-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/75 px-3 py-1 text-xs font-semibold text-white">
            {external ? 'Published on' : 'Originally on'} {outletOf(post)}
            {external && <ArrowUpRight className="h-3.5 w-3.5" />}
          </span>
        )}
      </div>
      <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.14em] text-white/50">{meta.join(' · ')}</p>
      <h3
        className={cn(
          'mt-2 font-display font-bold tracking-tight text-white transition-colors group-hover:text-[var(--red)]',
          large ? 'text-[clamp(1.8rem,3.6vw,3rem)] leading-[1.05]' : 'text-2xl leading-tight'
        )}
      >
        {post.title}
      </h3>
      <p className={cn('mt-3 leading-relaxed text-white/65', large ? 'text-lg max-w-3xl' : 'line-clamp-3')}>{summaryOf(post, 220)}</p>
    </>
  );

  return external ? (
    <a href={href} target="_blank" rel="noopener" className="group block">
      {inner}
    </a>
  ) : (
    <Link href={href} className="group block">
      {inner}
    </Link>
  );
}
