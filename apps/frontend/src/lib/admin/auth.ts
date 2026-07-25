import { adminApi } from './api';

export interface AdminUser {
  id: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export async function login(
  email: string,
  password: string,
  captchaToken?: string,
  captchaV2Token?: string,
  mfaToken?: string,
): Promise<AdminUser> {
  const res = await adminApi.post<{ user: AdminUser }>('/auth/login', {
    email,
    password,
    captchaToken,
    captchaV2Token,
    mfaToken,
  });
  return res.data.user;
}

export async function logout(): Promise<void> {
  await adminApi.post('/auth/logout');
}

export async function getMe(): Promise<AdminUser> {
  const res = await adminApi.get<AdminUser>('/auth/me');
  return res.data;
}

/** Mirror of the backend permission-resolution wildcards for conditional UI. */
export function hasPermission(user: AdminUser | null, action: string, subject: string): boolean {
  if (!user) return false;
  const p = user.permissions;
  return (
    p.includes('manage:all') ||
    p.includes(`manage:${subject}`) ||
    p.includes(`${action}:all`) ||
    p.includes(`${action}:${subject}`)
  );
}
