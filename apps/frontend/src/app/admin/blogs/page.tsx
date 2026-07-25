'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, slugField, seoFields } from '@/lib/admin/form-presets';

interface BlogRow { id: string; status?: string; title: string; category: string }

export default function AdminBlogsPage() {
  return (
    <ContentTable<BlogRow>
      title="Blogs"
      description="Create, publish, and manage articles."
      listPath="/admin/blogs"
      queryKey="admin-blogs"
      entityName="Blog"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'category', label: 'Category' },
      ]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        slugField,
        { name: 'category', label: 'Category', required: true },
        { name: 'description', label: 'Content', type: 'textarea', required: true },
        { name: 'imageUrl', label: 'Cover image', type: 'image' },
        { name: 'postedDate', label: 'Posted date', type: 'text', placeholder: 'YYYY-MM-DD (defaults to now)' },
        statusField,
        ...seoFields,
      ]}
    />
  );
}
