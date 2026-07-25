/**
 * Login diagnostics — run INSIDE the backend container to find out exactly why
 * admin login fails. It checks, in order: DB connectivity, that the super admin
 * exists and is active, that it has roles/permissions, and that the configured
 * SUPERADMIN_PASSWORD actually verifies against the stored hash.
 *
 *   docker compose exec backend pnpm --filter @aesparrow/backend prisma:diagnose-login
 *
 * (Optionally test a specific password:  ... prisma:diagnose-login -- 'Arya@9887*#')
 */
import { PrismaClient } from '@prisma/client';
import * as argon2 from 'argon2';

const prisma = new PrismaClient();

function line(ok: boolean, label: string, detail = ''): void {
  console.log(`${ok ? '✅' : '❌'} ${label}${detail ? ` — ${detail}` : ''}`);
}

async function main(): Promise<void> {
  const email = (process.env.SUPERADMIN_EMAIL ?? 'admin@aesparrow.com').toLowerCase();
  const password = process.argv[2] ?? process.env.SUPERADMIN_PASSWORD ?? 'ChangeMe_Str0ng!Pass';

  console.log('\n── Aesparrow login diagnostics ─────────────────────────────');
  console.log(`   DATABASE_URL host: ${(process.env.DATABASE_URL ?? '(unset)').replace(/\/\/.*@/, '//***@')}`);
  console.log(`   Testing email:     ${email}`);
  console.log('────────────────────────────────────────────────────────────\n');

  // 1) DB connectivity.
  try {
    await prisma.$queryRaw`SELECT 1`;
    line(true, 'Database connection');
  } catch (err) {
    line(false, 'Database connection', (err as Error).message);
    console.log('\n→ The API cannot reach the database. Check the `postgres` service and DATABASE_URL.\n');
    return;
  }

  // 2) User row.
  const user = await prisma.user.findUnique({
    where: { email },
    include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
  });

  if (!user) {
    line(false, 'Super admin exists', `no user with email ${email}`);
    console.log('\n→ Fix: pnpm --filter @aesparrow/backend prisma:ensure-admin\n');
    return;
  }
  line(true, 'Super admin exists', `id ${user.id}`);
  line(user.isActive, 'Account is active', user.isActive ? '' : 'isActive = false (blocks login)');

  // 3) Roles + permissions.
  const roleNames = user.roles.map((ur) => ur.role.name);
  const permCount = user.roles.reduce((n, ur) => n + ur.role.permissions.length, 0);
  line(roleNames.length > 0, 'Has roles', roleNames.join(', ') || 'none');
  line(permCount > 0, 'Has permissions', `${permCount} grant(s)`);

  // 4) Password verification.
  try {
    const ok = await argon2.verify(user.passwordHash, password);
    line(ok, 'Password verifies', ok ? '' : 'the tested password does NOT match the stored hash');
    if (!ok) {
      console.log('\n→ The stored password differs from what you are typing.');
      console.log('   Reset it to SUPERADMIN_PASSWORD with:');
      console.log('   pnpm --filter @aesparrow/backend prisma:ensure-admin\n');
    }
  } catch (err) {
    line(false, 'Password verifies', `argon2 error: ${(err as Error).message}`);
    console.log('\n→ argon2 native module problem — rebuild the backend image.\n');
    return;
  }

  console.log('\nIf every line above is ✅ but the browser still cannot log in, the problem is');
  console.log('in the HTTP layer (cookies/CORS/nginx), not the database. Capture the failing');
  console.log('request in the browser Network tab and share its status + response.\n');
}

main()
  .catch((err) => {
    console.error('diagnose-login crashed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
