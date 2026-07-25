'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField, slugField, seoFields } from '@/lib/admin/form-presets';

interface ServiceRow { id: string; status?: string; title: string; slug: string }

export default function AdminServicesPage() {
  return (
    <ContentTable<ServiceRow>
      title="Services"
      description="Manage service pages. Edit sub-services under each service after creating it."
      listPath="/admin/services"
      queryKey="admin-services"
      entityName="Service"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'slug', label: 'Slug' },
      ]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        slugField,
        { name: 'headerTitle', label: 'Header title' },
        { name: 'desc1', label: 'Description (part 1)', type: 'textarea' },
        { name: 'desc2', label: 'Description (part 2)', type: 'textarea' },
        { name: 'conclusion', label: 'Conclusion', type: 'textarea' },
        { name: 'mainBannerUrl', label: 'Banner image', type: 'image' },
        { name: 'whyChooseTitle', label: '"Why choose" heading' },
        {
          name: 'whyChoose',
          label: '"Why choose" cards',
          type: 'json',
          help: 'JSON array, e.g. [{ "title": "…", "description": "…", "icon": "…" }]',
        },
        displayOrderField,
        statusField,
        ...seoFields,
      ]}
    />
  );
}
