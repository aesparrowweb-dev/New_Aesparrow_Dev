'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, slugField, seoFields } from '@/lib/admin/form-presets';

interface NewsRow { id: string; status?: string; title: string; type: string }

export default function AdminNewsPage() {
  return (
    <ContentTable<NewsRow>
      title="News & Events"
      description="Manage news posts and events."
      listPath="/admin/news"
      queryKey="admin-news"
      entityName="News post"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'type', label: 'Type' },
      ]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        slugField,
        {
          name: 'type',
          label: 'Type',
          type: 'select',
          options: [
            { value: 'NEWS', label: 'News' },
            { value: 'EVENT', label: 'Event' },
          ],
        },
        { name: 'excerpt', label: 'Excerpt', type: 'textarea' },
        { name: 'body', label: 'Body', type: 'textarea', required: true },
        { name: 'imageUrl', label: 'Image', type: 'image' },
        { name: 'eventDate', label: 'Event date', type: 'text', placeholder: 'YYYY-MM-DD (events only)' },
        { name: 'location', label: 'Location', help: 'For events.' },
        statusField,
        ...seoFields.slice(0, 2),
      ]}
    />
  );
}
