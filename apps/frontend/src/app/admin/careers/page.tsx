'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField, slugField, seoFields } from '@/lib/admin/form-presets';

interface JobRow { id: string; status?: string; title: string; department: string | null; location: string | null }

export default function AdminCareersPage() {
  return (
    <ContentTable<JobRow>
      title="Careers"
      description="Manage open positions."
      listPath="/admin/careers"
      queryKey="admin-careers"
      entityName="Job"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'department', label: 'Department' },
        { key: 'location', label: 'Location' },
      ]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        slugField,
        { name: 'department', label: 'Department' },
        { name: 'location', label: 'Location' },
        { name: 'employmentType', label: 'Employment type', placeholder: 'Full-time, Contract…' },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'requirements', label: 'Requirements', type: 'tags', help: 'Add each requirement and press Enter.' },
        displayOrderField,
        statusField,
        ...seoFields.slice(0, 2),
      ]}
    />
  );
}
