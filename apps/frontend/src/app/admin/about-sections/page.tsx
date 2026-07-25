'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField } from '@/lib/admin/form-presets';

interface AboutSectionRow { id: string; status?: string; heading: string }

export default function AdminAboutSectionsPage() {
  return (
    <ContentTable<AboutSectionRow>
      title="About Sections"
      description="Manage the sections on the About page."
      listPath="/admin/about/sections"
      queryKey="admin-about-sections"
      entityName="Section"
      columns={[{ key: 'heading', label: 'Heading' }]}
      formFields={[
        { name: 'heading', label: 'Heading', required: true },
        {
          name: 'description',
          label: 'Paragraphs',
          type: 'tags',
          required: true,
          help: 'Add each paragraph and press Enter.',
        },
        { name: 'imageUrl', label: 'Image', type: 'image' },
        statusField,
      ]}
    />
  );
}
