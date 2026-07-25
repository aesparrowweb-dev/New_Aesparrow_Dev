import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import type { Blog } from '@/lib/blog';

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function BlogCard({ blog }: { blog: Blog }) {
  return (
    <Link
      href={`/blogs/${blog.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-white/5 transition hover:border-brand-400/40 hover:bg-white/[0.07]"
    >
      {blog.imageUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={blog.imageUrl}
          alt={blog.title}
          className="h-44 w-full object-cover opacity-90 transition group-hover:opacity-100"
        />
      )}
      <div className="flex flex-1 flex-col p-6">
      <span className="mb-3 inline-block w-fit rounded-full bg-brand-500/15 px-3 py-1 text-xs font-medium text-brand-200">
        {blog.category}
      </span>
      <h3 className="text-lg font-semibold leading-snug text-slate-100 group-hover:text-white">
        {blog.title}
      </h3>
      <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-400">{blog.description}</p>
      <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
        <span className="flex flex-wrap items-center gap-x-2">
          <time dateTime={blog.postedDate}>{formatDate(blog.postedDate)}</time>
          {blog.readingTime && <span aria-hidden>· {blog.readingTime}</span>}
        </span>
        <ArrowUpRight className="h-4 w-4 transition group-hover:text-brand-300" />
      </div>
      </div>
    </Link>
  );
}
