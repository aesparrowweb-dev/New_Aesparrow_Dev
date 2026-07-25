'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface ClientRow { id: string; status?: string; name: string }

export default function AdminClientsPage() {
  return (
    <ContentTable<ClientRow>
      title="Clients"
      description="Manage the trusted-company logos shown across the site."
      listPath="/admin/clients"
      queryKey="admin-clients"
      entityName="Client"
      columns={[{ key: 'name', label: 'Name' }]}
      formFields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'logoUrl', label: 'Logo', type: 'image' },
        { name: 'websiteUrl', label: 'Website URL', type: 'url' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
