import { NextResponse, type NextRequest } from 'next/server';
import { env } from '@/lib/env';

/**
 * Applies admin-managed SEO redirects (from the backend `Redirect` table) at
 * the edge, so marketing can 301 old/changed URLs without a deploy and preserve
 * link equity. The list is cached in-process for a short TTL to stay fast.
 */

interface RedirectRule {
  fromPath: string;
  toPath: string;
  statusCode: number;
}

let cache: { at: number; rules: Map<string, RedirectRule> } | null = null;
const TTL_MS = 60_000;

async function getRules(): Promise<Map<string, RedirectRule>> {
  if (cache && Date.now() - cache.at < TTL_MS) return cache.rules;
  const rules = new Map<string, RedirectRule>();
  try {
    const res = await fetch(`${env.serverApiUrl}/redirects`, { headers: { Accept: 'application/json' } });
    if (res.ok) {
      const data = (await res.json()) as RedirectRule[];
      for (const r of data) rules.set(r.fromPath, r);
    }
  } catch {
    // Network/API hiccup — fall through with whatever we have (possibly empty).
  }
  cache = { at: Date.now(), rules };
  return rules;
}

export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  const rules = await getRules();
  const rule = rules.get(pathname);
  if (rule) {
    const dest = rule.toPath.startsWith('http')
      ? rule.toPath
      : new URL(`${rule.toPath}${search}`, req.url).toString();
    return NextResponse.redirect(dest, rule.statusCode || 301);
  }
  return NextResponse.next();
}

export const config = {
  // Skip Next internals, static assets, API, and the admin app.
  matcher: ['/((?!_next/static|_next/image|favicon|images|videos|api|admin|.*\\.[\\w]+$).*)'],
};
