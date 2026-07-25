import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PermissionAction, PermissionSubject, permissionString } from '@aesparrow/types';
import { PermissionsGuard } from './permissions.guard';
import { RequiredPermission } from '../decorators/require-permissions.decorator';

function makeContext(permissions: string[]): ExecutionContext {
  return {
    switchToHttp: () => ({
      getRequest: () => ({ user: { permissions } }),
    }),
    getHandler: () => undefined,
    getClass: () => undefined,
  } as unknown as ExecutionContext;
}

function makeReflector(required: RequiredPermission[] | undefined): Reflector {
  return { getAllAndOverride: () => required } as unknown as Reflector;
}

describe('PermissionsGuard', () => {
  const need: RequiredPermission[] = [
    { action: PermissionAction.CREATE, subject: PermissionSubject.BLOG },
  ];

  it('allows when no permissions are required', () => {
    const guard = new PermissionsGuard(makeReflector(undefined));
    expect(guard.canActivate(makeContext([]))).toBe(true);
  });

  it('allows on an exact grant', () => {
    const guard = new PermissionsGuard(makeReflector(need));
    const ctx = makeContext([permissionString(PermissionAction.CREATE, PermissionSubject.BLOG)]);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows super admin (manage:all)', () => {
    const guard = new PermissionsGuard(makeReflector(need));
    const ctx = makeContext([permissionString(PermissionAction.MANAGE, PermissionSubject.ALL)]);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows via manage:<subject> wildcard', () => {
    const guard = new PermissionsGuard(makeReflector(need));
    const ctx = makeContext([permissionString(PermissionAction.MANAGE, PermissionSubject.BLOG)]);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('denies when the permission is absent', () => {
    const guard = new PermissionsGuard(makeReflector(need));
    const ctx = makeContext([permissionString(PermissionAction.READ, PermissionSubject.BLOG)]);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
