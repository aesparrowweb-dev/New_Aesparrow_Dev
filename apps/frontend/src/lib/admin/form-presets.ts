import type { FieldDef } from '@/components/admin/entity-form';

/**
 * Reusable field snippets shared across admin content forms, so each screen's
 * config stays short and consistent with the backend DTOs.
 */

export const statusField: FieldDef = {
  name: 'status',
  label: 'Status',
  type: 'select',
  options: [
    { value: 'DRAFT', label: 'Draft' },
    { value: 'PUBLISHED', label: 'Published' },
    { value: 'ARCHIVED', label: 'Archived' },
  ],
  help: 'Only Published content appears on the public site.',
};

export const displayOrderField: FieldDef = {
  name: 'displayOrder',
  label: 'Display order',
  type: 'number',
  placeholder: '0',
  help: 'Lower numbers appear first.',
};

export const slugField: FieldDef = {
  name: 'slug',
  label: 'Slug',
  type: 'text',
  placeholder: 'auto-generated if left blank',
  help: 'URL path segment. Leave blank to generate from the title.',
};

/** SEO meta fields common to slugged content. */
export const seoFields: FieldDef[] = [
  { name: 'metaTitle', label: 'Meta title (SEO)', type: 'text' },
  { name: 'metaDescription', label: 'Meta description (SEO)', type: 'textarea' },
  { name: 'metaKeywords', label: 'Meta keywords (SEO)', type: 'text', placeholder: 'comma,separated,keywords' },
];
