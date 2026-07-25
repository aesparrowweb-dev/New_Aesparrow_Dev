'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, slugField } from '@/lib/admin/form-presets';

interface IndustryRow { id: string; status?: string; title: string; slug: string }

export default function AdminIndustriesPage() {
  return (
    <ContentTable<IndustryRow>
      title="Industries"
      description="Manage industry pages (challenges & solutions)."
      listPath="/admin/industries"
      itemPath="/admin/industries/pages"
      queryKey="admin-industries"
      entityName="Industry"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'slug', label: 'Slug' },
      ]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        slugField,
        { name: 'imageUrl', label: 'Hero image', type: 'image' },
        { name: 'challenges', label: 'Challenges', type: 'tags', help: 'Add each challenge and press Enter.' },
        { name: 'solutions', label: 'Solutions', type: 'tags', help: 'Add each solution and press Enter.' },
        statusField,
      ]}
    />
  );
}
