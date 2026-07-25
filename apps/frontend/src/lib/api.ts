import axios, { type AxiosInstance } from 'axios';
import { env } from './env';

/**
 * Shared Axios instance factory. `withCredentials` lets the browser send the
 * HttpOnly auth cookies issued by the API. A response interceptor will later
 * handle 401 → silent refresh (added with the auth-context module).
 */
function createClient(baseURL: string): AxiosInstance {
  const client = axios.create({
    baseURL,
    withCredentials: true,
    timeout: 15_000,
    headers: { 'Content-Type': 'application/json' },
  });
  return client;
}

/** For use inside client components (browser → Nginx → API). */
export const api = createClient(env.browserApiUrl);

/** For use inside server components / route handlers (internal network). */
export const serverApi = createClient(env.serverApiUrl);

export interface HealthResponse {
  status: 'ok' | 'degraded';
  database: 'up' | 'down';
  timestamp: string;
}
