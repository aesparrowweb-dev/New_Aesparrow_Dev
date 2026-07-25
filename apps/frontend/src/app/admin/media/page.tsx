'use client';

import { useRef, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Loader2, Trash2, Upload, FileText } from 'lucide-react';
import { adminApi, apiErrorMessage } from '@/lib/admin/api';
import { PageHeader } from '@/components/admin/page-header';

interface MediaAsset {
  id: string;
  url: string;
  filename: string;
  mimeType: string;
  sizeBytes: number;
  alt: string | null;
  folder: string;
}
interface Paginated<T> {
  data: T[];
  meta: { total: number; page: number; pageSize: number; totalPages: number };
}

function formatBytes(n: number): string {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(0)} KB`;
  return `${(n / 1024 / 1024).toFixed(1)} MB`;
}

export default function AdminMediaPage() {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin-media'],
    queryFn: async () => (await adminApi.get<Paginated<MediaAsset>>('/admin/media?pageSize=48')).data,
  });

  const upload = useMutation({
    mutationFn: async (file: File) => {
      const form = new FormData();
      form.append('file', file);
      return adminApi.post('/admin/media/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-media'] }),
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const remove = useMutation({
    mutationFn: (id: string) => adminApi.delete(`/admin/media/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['admin-media'] }),
    onError: (e) => setError(apiErrorMessage(e)),
  });

  const assets = query.data?.data ?? [];

  return (
    <div>
      <PageHeader title="Media Library" breadcrumb={['Admin', 'Media']} />

      <div className="mb-6 flex items-center gap-3">
        <input
          ref={fileRef}
          type="file"
          accept="image/*,application/pdf"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) upload.mutate(f);
            e.currentTarget.value = '';
          }}
        />
        <button
          onClick={() => fileRef.current?.click()}
          disabled={upload.isPending}
          className="inline-flex items-center gap-2 rounded-md bg-admin-primary px-4 py-2 text-sm font-medium text-white transition hover:bg-admin-primaryDark disabled:opacity-60"
        >
          {upload.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
          Upload file
        </button>
        <span className="text-xs text-slate-400">Images or PDF, up to 10 MB</span>
      </div>

      {error && <p className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}

      {query.isLoading ? (
        <div className="flex justify-center py-12 text-slate-400">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      ) : assets.length === 0 ? (
        <p className="rounded-lg border border-slate-200 bg-white p-8 text-center text-slate-400">No media uploaded yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {assets.map((a) => (
            <div key={a.id} className="overflow-hidden rounded-lg border border-slate-200 bg-white">
              <div className="flex h-32 items-center justify-center bg-slate-50">
                {a.mimeType.startsWith('image/') ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={a.url} alt={a.alt ?? a.filename} className="h-full w-full object-cover" />
                ) : (
                  <FileText className="h-10 w-10 text-slate-300" />
                )}
              </div>
              <div className="p-3">
                <p className="truncate text-xs font-medium text-slate-700">{a.filename}</p>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{formatBytes(a.sizeBytes)}</span>
                  <button onClick={() => remove.mutate(a.id)} className="text-rose-500 hover:text-rose-700" aria-label="Delete">
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
