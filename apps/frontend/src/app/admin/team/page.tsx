'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface TeamRow { id: string; status?: string; name: string; role: string }

export default function AdminTeamPage() {
  return (
    <ContentTable<TeamRow>
      title="Team"
      description="Manage team member profiles."
      listPath="/admin/team"
      queryKey="admin-team"
      entityName="Team member"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'role', label: 'Role' },
      ]}
      formFields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'role', label: 'Role', required: true },
        { name: 'bio', label: 'Bio', type: 'textarea' },
        { name: 'imageUrl', label: 'Photo', type: 'image' },
        { name: 'linkedinUrl', label: 'LinkedIn URL', type: 'url' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
