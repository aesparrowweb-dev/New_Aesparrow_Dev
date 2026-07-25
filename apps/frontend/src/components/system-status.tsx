'use client';

import { useEffect, useState } from 'react';
import { api, type HealthResponse } from '@/lib/api';

type State = { kind: 'loading' } | { kind: 'ok'; data: HealthResponse } | { kind: 'error' };

/**
 * Live end-to-end probe: a client component that calls the API health endpoint
 * through Nginx. If this shows green in the browser, the full Docker stack
 * (frontend → nginx → backend → postgres) is wired correctly.
 */
export function SystemStatus() {
  const [state, setState] = useState<State>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    api
      .get<HealthResponse>('/health')
      .then((res) => active && setState({ kind: 'ok', data: res.data }))
      .catch(() => active && setState({ kind: 'error' }));
    return () => {
      active = false;
    };
  }, []);

  const dot =
    state.kind === 'ok' && state.data.status === 'ok'
      ? 'bg-emerald-400'
      : state.kind === 'loading'
        ? 'bg-amber-400 animate-pulse'
        : 'bg-rose-500';

  const label =
    state.kind === 'loading'
      ? 'Checking API…'
      : state.kind === 'ok'
        ? `API ${state.data.status} · DB ${state.data.database}`
        : 'API unreachable';

  return (
    <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-sm text-slate-300">
      <span className={`h-2.5 w-2.5 rounded-full ${dot}`} />
      {label}
    </div>
  );
}
