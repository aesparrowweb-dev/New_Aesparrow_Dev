import { SetMetadata } from '@nestjs/common';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';

export const PERMISSIONS_KEY = 'requiredPermissions';

export interface RequiredPermission {
  action: PermissionAction;
  subject: PermissionSubject;
}

/**
 * Declares the permission(s) a route requires. Enforced by PermissionsGuard.
 * Multiple entries are AND-ed. SUPER_ADMIN (manage:all) always passes.
 *
 * @example
 *   @RequirePermissions({ action: PermissionAction.CREATE, subject: PermissionSubject.BLOG })
 */
export const RequirePermissions = (...permissions: RequiredPermission[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);
