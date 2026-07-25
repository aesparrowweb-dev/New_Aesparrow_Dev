/**
 * Centralised access to the two API base URLs:
 *   • browserApiUrl  — used by client components (goes through Nginx).
 *   • serverApiUrl   — used by server components (internal Docker network).
 */
export const env = {
  browserApiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost/api/v1',
  serverApiUrl:
    process.env.INTERNAL_API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost/api/v1',
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost',
};
