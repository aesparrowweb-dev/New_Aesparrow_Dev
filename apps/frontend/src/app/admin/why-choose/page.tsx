'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface WhyChooseRow { id: string; status?: string; title: string }

export default function AdminWhyChoosePage() {
  return (
    <ContentTable<WhyChooseRow>
      title="Why Choose Us"
      description='Manage the "Why choose Aesparrow" reason cards.'
      listPath="/admin/about/why-choose"
      queryKey="admin-why-choose"
      entityName="Reason"
      columns={[{ key: 'title', label: 'Title' }]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'iconClass', label: 'Icon class', placeholder: 'bi bi-check-lg' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
