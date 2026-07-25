'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface VaptRow { id: string; status?: string; title: string }

export default function AdminVaptServicesPage() {
  return (
    <ContentTable<VaptRow>
      title="VAPT Services"
      description="Manage the homepage VAPT service cards."
      listPath="/admin/home/vapt-services"
      queryKey="admin-vapt"
      entityName="VAPT service"
      columns={[{ key: 'title', label: 'Title' }]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'imageUrl', label: 'Image', type: 'image' },
        { name: 'imageAltText', label: 'Image alt text' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
