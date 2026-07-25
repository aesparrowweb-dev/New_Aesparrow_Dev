import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import {
  PermissionAction,
  PermissionSubject,
  permissionString,
} from '@aesparrow/types';
import { PERMISSIONS_KEY, RequiredPermission } from '../decorators/require-permissions.decorator';
import type { AuthUser } from '../decorators/current-user.decorator';

/**
 * Enforces @RequirePermissions metadata against the principal's permission set.
 * A user satisfies a required (action, subject) if they hold any of:
 *   • manage:all                (super admin wildcard)
 *   • manage:<subject>          (full control of the subject)
 *   • <action>:all              (action across all subjects)
 *   • <action>:<subject>        (exact grant)
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<RequiredPermission[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required || required.length === 0) return true;

    const request = context.switchToHttp().getRequest<Request & { user?: AuthUser }>();
    const granted = new Set(request.user?.permissions ?? []);

    const ok = required.every((req) => this.has(granted, req.action, req.subject));
    if (!ok) {
      throw new ForbiddenException('You do not have permission to perform this action');
    }
    return true;
  }

  private has(granted: Set<string>, action: PermissionAction, subject: PermissionSubject): boolean {
    return (
      granted.has(permissionString(PermissionAction.MANAGE, PermissionSubject.ALL)) ||
      granted.has(permissionString(PermissionAction.MANAGE, subject)) ||
      granted.has(permissionString(action, PermissionSubject.ALL)) ||
      granted.has(permissionString(action, subject))
    );
  }
}
