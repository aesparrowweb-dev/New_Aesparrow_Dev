'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface HomeServiceRow { id: string; status?: string; title: string }

export default function AdminHomeServicesPage() {
  return (
    <ContentTable<HomeServiceRow>
      title="Home Services"
      description="Manage the service cards shown on the homepage."
      listPath="/admin/home/services"
      queryKey="admin-home-services"
      entityName="Home service"
      columns={[{ key: 'title', label: 'Title' }]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'imageUrl', label: 'Image', type: 'image' },
        { name: 'glitchImgUrl', label: 'Hover / glitch image', type: 'image' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
