import Link from 'next/link';
import { Reveal } from '@/components/reveal';

interface Crumb {
  label: string;
  href?: string;
}

/**
 * Legacy-style page hero: background image + dark overlay + breadcrumbs
 * (current item highlighted in orange, like the old site) + large title.
 * Set `centered` for the service/sub-service layout from the legacy design.
 */
export function PageBanner({
  title,
  subtitle,
  imageUrl,
  crumbs,
  centered = false,
}: {
  title: string;
  subtitle?: string;
  imageUrl: string;
  crumbs?: Crumb[];
  centered?: boolean;
}) {
  const trail: Crumb[] = crumbs ?? [{ label: 'Home', href: '/' }, { label: title }];

  return (
    <section
      className="relative overflow-hidden border-b border-white/10 bg-cover bg-center"
      style={{ backgroundImage: `url(${imageUrl})` }}
    >
      <div className="absolute inset-0 bg-slate-950/70" />
      <div className="relative mx-auto max-w-7xl px-6 py-12 sm:py-14">
        <Reveal direction="down" duration={0.55}>
          <nav aria-label="Breadcrumb" className="text-[15px] text-white">
            <ol className="flex flex-wrap items-center gap-1">
              {trail.map((c, i) => (
                <li key={c.label} className="flex items-center gap-1">
                  {c.href ? (
                    <Link href={c.href} className="transition hover:text-brand-300">
                      {c.label}
                    </Link>
                  ) : (
                    <span className="font-medium text-orange-400">{c.label}</span>
                  )}
                  {i < trail.length - 1 && <span className="px-1.5 text-slate-300">/</span>}
                </li>
              ))}
            </ol>
          </nav>
        </Reveal>
        <Reveal direction="up" delay={0.1}>
          <h1
            className={`mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl ${
              centered ? 'py-4 text-center' : ''
            }`}
          >
            {title}
          </h1>
          {subtitle && (
            <p className={`mt-4 max-w-2xl text-lg text-slate-200 ${centered ? 'mx-auto text-center' : ''}`}>
              {subtitle}
            </p>
          )}
        </Reveal>
      </div>
      {/* animated cyber accent line along the bottom edge */}
      <span className="banner-accent pointer-events-none absolute inset-x-0 bottom-0 h-0.5" aria-hidden />
    </section>
  );
}
