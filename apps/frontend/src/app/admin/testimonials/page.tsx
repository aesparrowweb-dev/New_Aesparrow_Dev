'use client';

import { ContentTable } from '@/components/admin/content-table';
import { statusField, displayOrderField } from '@/lib/admin/form-presets';

interface TestimonialRow { id: string; status?: string; name: string; company: string | null }

export default function AdminTestimonialsPage() {
  return (
    <ContentTable<TestimonialRow>
      title="Testimonials"
      description="Manage client testimonials."
      listPath="/admin/testimonials"
      queryKey="admin-testimonials"
      entityName="Testimonial"
      columns={[
        { key: 'name', label: 'Name' },
        { key: 'company', label: 'Company' },
      ]}
      formFields={[
        { name: 'name', label: 'Name', required: true },
        { name: 'designation', label: 'Designation' },
        { name: 'company', label: 'Company' },
        { name: 'quote', label: 'Quote', type: 'textarea', required: true },
        { name: 'imageUrl', label: 'Photo', type: 'image' },
        { name: 'rating', label: 'Rating (1-5)', type: 'number' },
        displayOrderField,
        statusField,
      ]}
    />
  );
}
