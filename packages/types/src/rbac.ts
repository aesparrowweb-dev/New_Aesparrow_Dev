/**
 * RBAC contract — single source of truth shared by backend (guards/seed) and
 * frontend (route protection, conditional UI). Keep this file framework-free.
 */

/** System roles. `SUPER_ADMIN` implicitly holds every permission. */
export enum RoleName {
  SUPER_ADMIN = 'SUPER_ADMIN',
  ADMIN = 'ADMIN',
  MARKETING = 'MARKETING',
  HR = 'HR',
  SALES = 'SALES',
  AUDITOR = 'AUDITOR',
  CONTENT_MANAGER = 'CONTENT_MANAGER',
  EDITOR = 'EDITOR',
}

/** CRUD + publishing verbs. Designed to extend without breaking existing data. */
export enum PermissionAction {
  MANAGE = 'manage', // wildcard: all actions on a subject
  CREATE = 'create',
  READ = 'read',
  UPDATE = 'update',
  DELETE = 'delete',
  PUBLISH = 'publish',
  ARCHIVE = 'archive',
  EXPORT = 'export',
}

/**
 * Subjects map 1:1 to admin modules / domain resources. Adding a new module =
 * add a subject here, grant it in the seed matrix — no guard changes needed.
 */
export enum PermissionSubject {
  ALL = 'all', // wildcard subject (super admin)
  USER = 'user',
  ROLE = 'role',
  AUDIT_LOG = 'audit_log',
  SITE_SETTINGS = 'site_settings',
  PAGE = 'page',
  SERVICE = 'service',
  BLOG = 'blog',
  AUTHOR = 'author',
  CAREER = 'career',
  JOB = 'job',
  TESTIMONIAL = 'testimonial',
  CLIENT = 'client',
  CERTIFICATION = 'certification',
  CASE_STUDY = 'case_study',
  FAQ = 'faq',
  CONTACT_REQUEST = 'contact_request',
  LEAD = 'lead',
  NEWS = 'news',
  EVENT = 'event',
  TEAM_MEMBER = 'team_member',
  MEDIA = 'media',
  MENU = 'menu',
  SEO_META = 'seo_meta',
  REDIRECT = 'redirect',
  NEWSLETTER = 'newsletter',
  INDUSTRY = 'industry',
  INTEGRATION = 'integration',
  ANALYTICS = 'analytics',
}

export interface PermissionKey {
  action: PermissionAction;
  subject: PermissionSubject;
}

/** Canonical string form used in tokens, the DB unique key, and guards. */
export function permissionString(action: PermissionAction, subject: PermissionSubject): string {
  return `${action}:${subject}`;
}
