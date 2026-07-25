export function PageHeader({ title, breadcrumb }: { title: string; breadcrumb?: string[] }) {
  const crumbs = breadcrumb ?? ['Aesparrow', title];
  return (
    <div className="mb-6 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <h1 className="text-lg font-semibold uppercase tracking-wide text-slate-700">{title}</h1>
      <nav className="text-sm text-slate-400">
        {crumbs.map((c, i) => (
          <span key={c}>
            {i > 0 && <span className="px-1.5 text-slate-300">/</span>}
            <span className={i === crumbs.length - 1 ? 'text-slate-600' : ''}>{c}</span>
          </span>
        ))}
      </nav>
    </div>
  );
}
