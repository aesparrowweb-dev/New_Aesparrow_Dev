import { adminApi } from './api';

export interface UploadedAsset {
  id: string;
  url: string;
  alt?: string | null;
}

/**
 * Upload an image/document to the media library and return its public URL.
 * Uses the same authenticated admin client (cookies) as the rest of the portal.
 */
export async function uploadImage(file: File, opts?: { alt?: string; folder?: string }): Promise<UploadedAsset> {
  const form = new FormData();
  form.append('file', file);
  if (opts?.alt) form.append('alt', opts.alt);
  form.append('folder', opts?.folder ?? 'uploads');

  const res = await adminApi.post<UploadedAsset>('/admin/media/upload', form, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
}
