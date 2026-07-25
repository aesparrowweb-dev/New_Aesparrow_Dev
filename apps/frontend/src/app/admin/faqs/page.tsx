'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface FaqRow { id: string; status?: string; question: string; category: string | null }

export default function AdminFaqsPage() {
  return (
    <ContentTable<FaqRow>
      title="FAQs"
      description="Manage frequently asked questions."
      listPath="/admin/faqs"
      queryKey="admin-faqs"
      entityName="FAQ"
      columns={[
        { key: 'question', label: 'Question' },
        { key: 'category', label: 'Category' },
      ]}
      formFields={[
        { name: 'question', label: 'Question', type: 'textarea', required: true },
        { name: 'answer', label: 'Answer', type: 'textarea', required: true },
        { name: 'category', label: 'Category' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
