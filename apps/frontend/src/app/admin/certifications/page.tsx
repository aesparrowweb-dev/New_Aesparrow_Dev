'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface CertRow { id: string; status?: string; title: string; issuer: string | null }

export default function AdminCertificationsPage() {
  return (
    <ContentTable<CertRow>
      title="Certifications"
      description="Manage certifications and accreditations."
      listPath="/admin/certifications"
      queryKey="admin-certifications"
      entityName="Certification"
      columns={[
        { key: 'title', label: 'Title' },
        { key: 'issuer', label: 'Issuer' },
      ]}
      formFields={[
        { name: 'title', label: 'Title', required: true },
        { name: 'description', label: 'Description', type: 'textarea', required: true },
        { name: 'issuer', label: 'Issuer' },
        { name: 'imageUrl', label: 'Badge / logo', type: 'image' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
