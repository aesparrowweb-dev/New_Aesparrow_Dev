import type { Metadata } from 'next';
import { AdminProviders } from '@/components/admin/providers';
import { AdminFrame } from '@/components/admin/admin-frame';

export const metadata: Metadata = {
  title: 'Admin',
  robots: { index: false, follow: false }, // never index the admin
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminProviders>
      <AdminFrame>{children}</AdminFrame>
    </AdminProviders>
  );
}
