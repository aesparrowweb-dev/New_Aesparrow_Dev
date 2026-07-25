/**
 * Standalone, minimal super-admin bootstrap.
 *
 * This is a safety net independent of the full content seed (`seed.ts`): it only
 * touches the RBAC essentials needed to LOG IN, so even if the large seed fails
 * partway through (bad content, a type slip, etc.) you can always get a working
 * admin account.
 *
 * It:
 *   1. ensures the `manage:all` permission exists,
 *   2. ensures the SUPER_ADMIN role exists and holds that permission,
 *   3. upserts the admin user from SUPERADMIN_EMAIL / SUPERADMIN_PASSWORD and
 *      (re)links the role — resetting the password on every run.
 *
 * Run inside the backend container:
 *   pnpm --filter @aesparrow/backend prisma:ensure-admin
 * or:
 *   docker compose exec backend pnpm --filter @aesparrow/backend prisma:ensure-admin
 */
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';
import {
  PermissionAction,
  PermissionSubject,
  RoleName,
} from '../../../packages/types/src';

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const email = (process.env.SUPERADMIN_EMAIL ?? 'admin@aesparrow.com').toLowerCase();
  const password = process.env.SUPERADMIN_PASSWORD ?? 'ChangeMe_Str0ng!Pass';

  // 1) manage:all permission.
  const perm = await prisma.permission.upsert({
    where: {
      action_subject: { action: PermissionAction.MANAGE, subject: PermissionSubject.ALL },
    },
    update: {},
    create: { action: PermissionAction.MANAGE, subject: PermissionSubject.ALL },
  });

  // 2) SUPER_ADMIN role with that permission.
  const role = await prisma.role.upsert({
    where: { name: RoleName.SUPER_ADMIN },
    update: { description: 'Unrestricted access to everything.', isSystem: true },
    create: { name: RoleName.SUPER_ADMIN, description: 'Unrestricted access to everything.', isSystem: true },
  });
  const hasPerm = await prisma.rolePermission.findFirst({
    where: { roleId: role.id, permissionId: perm.id },
    select: { roleId: true },
  });
  if (!hasPerm) {
    await prisma.rolePermission.create({ data: { roleId: role.id, permissionId: perm.id } });
  }

  // 3) Admin user (password reset every run so .env is always the source of truth).
  const passwordHash = await argon2.hash(password, { type: argon2.argon2id });
  const admin = await prisma.user.upsert({
    where: { email },
    update: { passwordHash, isActive: true },
    create: {
      email,
      passwordHash,
      firstName: 'Super',
      lastName: 'Admin',
      isActive: true,
      roles: { create: { roleId: role.id } },
    },
  });
  const hasRole = await prisma.userRole.findFirst({
    where: { userId: admin.id, roleId: role.id },
    select: { userId: true },
  });
  if (!hasRole) {
    await prisma.userRole.create({ data: { userId: admin.id, roleId: role.id } });
  }

  console.log('✅ Super admin ready.');
  console.log(`   email:    ${admin.email}`);
  console.log(`   password: ${password}`);
  console.log('   Sign in at /admin/login');
}

main()
  .catch((err) => {
    console.error('❌ ensure-admin failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
