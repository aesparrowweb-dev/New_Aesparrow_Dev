'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface StatRow { id: string; status?: string; label: string; value: number }

export default function AdminProjectStatsPage() {
  return (
    <ContentTable<StatRow>
      title="Achievements"
      description='Manage the "Our Achievements" counters on the homepage.'
      listPath="/admin/home/stats"
      queryKey="admin-project-stats"
      entityName="Stat"
      columns={[
        { key: 'label', label: 'Label' },
        { key: 'value', label: 'Value' },
      ]}
      formFields={[
        { name: 'label', label: 'Label', required: true },
        { name: 'value', label: 'Value', type: 'number', required: true },
        { name: 'suffix', label: 'Suffix', placeholder: '+, %, k…' },
        { name: 'icon', label: 'Icon', placeholder: 'icon name or class' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
