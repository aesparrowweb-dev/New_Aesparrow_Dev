'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField, slugField, seoFields } from '@/lib/admin/form-presets';

interface CaseStudyRow { id: string; status?: string; title: string; client: string | null; industry: string | null }

export default function AdminCaseStudiesPage() {
  return (
    <ContentTable<CaseStudyRow>
      title="Case Studies"
      description="Manage published case studies."
      listPath="/admin/case-studies"
      queryKey="admin-case-studies"
      entityName="Case study"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'client', label: 'Client' },
        { key: 'industry', label: 'Industry' },
      ]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        slugField,
        { name: 'client', label: 'Client' },
        { name: 'industry', label: 'Industry' },
        { name: 'summary', label: 'Summary', type: 'textarea', required: true },
        { name: 'challenge', label: 'Challenge', type: 'textarea' },
        { name: 'solution', label: 'Solution', type: 'textarea' },
        { name: 'result', label: 'Result', type: 'textarea' },
        { name: 'imageUrl', label: 'Cover image', type: 'image' },
        displayOrderField,
        statusField,
        ...seoFields,
      ]}
    />
  );
}
