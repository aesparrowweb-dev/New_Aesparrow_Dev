'use client';

import { ContentTable } from '@/components/admin/content-table';

interface RedirectRow {
  id: string;
  fromPath: string;
  toPath: string;
  statusCode: number;
  isActive?: boolean;
}

export default function AdminRedirectsPage() {
  return (
    <ContentTable<RedirectRow>
      title="Redirects"
      description="Manage SEO 301/302 redirects — preserve link equity when URLs change, no deploy needed."
      listPath="/admin/redirects"
      queryKey="admin-redirects"
      hasStatus={false}
      entityName="Redirect"
      columns={[
        { key: 'fromPath', label: 'From' },
        { key: 'toPath', label: 'To' },
        { key: 'statusCode', label: 'Code' },
        { key: 'isActive', label: 'Active', render: (r) => (r.isActive ? 'Yes' : 'No') },
      ]}
      formFields={[
        { name: 'fromPath', label: 'From path', required: true, placeholder: '/old-url', help: 'The old/changed URL path on this site.' },
        { name: 'toPath', label: 'To path / URL', required: true, placeholder: '/new-url', help: 'Destination path, or a full https:// URL.' },
        {
          name: 'statusCode',
          label: 'Status code',
          type: 'number',
          default: 301,
          placeholder: '301',
          help: '301 = permanent (passes ranking signal), 302 = temporary.',
        },
        { name: 'isActive', label: 'Active', type: 'checkbox', placeholder: 'Enabled', default: true },
        { name: 'note', label: 'Note' },
      ]}
    />
  );
}
