import axios, { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import { env } from '@/lib/env';

/**
 * Admin API client. Relies on the HttpOnly auth cookies the API sets on login
 * (sent automatically via withCredentials). On a 401 it transparently calls
 * /auth/refresh once and retries; if that fails the user is sent to login.
 */
export const adminApi = axios.create({
  baseURL: env.browserApiUrl,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

let refreshPromise: Promise<unknown> | null = null;

adminApi.interceptors.response.use(
  (res) => res,
  async (error: AxiosError) => {
    const original = error.config as (InternalAxiosRequestConfig & { _retry?: boolean }) | undefined;
    const status = error.response?.status;

    if (status === 401 && original && !original._retry && !original.url?.includes('/auth/')) {
      original._retry = true;
      try {
        refreshPromise = refreshPromise ?? adminApi.post('/auth/refresh');
        await refreshPromise;
        refreshPromise = null;
        return adminApi(original);
      } catch {
        refreshPromise = null;
        if (typeof window !== 'undefined' && !window.location.pathname.endsWith('/admin/login')) {
          window.location.href = '/admin/login';
        }
      }
    }
    return Promise.reject(error);
  },
);

export function apiErrorCode(error: unknown): string | undefined {
  const e = error as { response?: { data?: { error?: string } } };
  return e.response?.data?.error;
}

export function apiErrorMessage(error: unknown): string {
  const e = error as AxiosError<{ message?: string | string[] }>;
  const m = e.response?.data?.message;
  if (Array.isArray(m)) return m.join(', ');
  return m ?? e.message ?? 'Something went wrong';
}
