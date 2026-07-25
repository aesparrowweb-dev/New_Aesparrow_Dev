'use client';

import { ContentTable } from '@/components/admin/content-table';
import { displayOrderField } from '@/lib/admin/form-presets';

interface OfferingRow { id: string; title: string }

export default function AdminOfferingsPage() {
  return (
    <ContentTable<OfferingRow>
      title="Offerings"
      description='Manage the "what we offer" items shown on the homepage.'
      listPath="/admin/home/offerings"
      queryKey="admin-offerings"
      hasStatus={false}
      entityName="Offering"
      columns={[{ key: 'title', label: 'Title' }]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'icon', label: 'Icon', placeholder: 'icon name or class' },
        displayOrderField,
      ]}
    />
  );
}
