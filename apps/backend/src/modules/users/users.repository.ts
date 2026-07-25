import { Injectable } from '@nestjs/common';
import { Prisma, User } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

/** Full user aggregate with roles + permissions, used for auth/session building. */
export type UserWithAccess = User & {
  roles: {
    role: {
      name: string;
      permissions: { permission: { action: string; subject: string } }[];
    };
  }[];
};

const accessInclude = {
  roles: {
    include: {
      role: {
        include: {
          permissions: { include: { permission: true } },
        },
      },
    },
  },
} satisfies Prisma.UserInclude;

/**
 * Data-access boundary for users. The only place that talks to Prisma for the
 * User aggregate — services depend on this interface, not on the ORM.
 */
@Injectable()
export class UsersRepository {
  constructor(private readonly prisma: PrismaService) {}

  findByEmailWithAccess(email: string): Promise<UserWithAccess | null> {
    return this.prisma.user.findUnique({
      where: { email: email.toLowerCase() },
      include: accessInclude,
    });
  }

  setMfaSecret(id: string, secret: string): Promise<unknown> {
    return this.prisma.user.update({ where: { id }, data: { mfaSecret: secret, mfaEnabled: false } });
  }

  enableMfa(id: string, recoveryHashes: string[]): Promise<unknown> {
    return this.prisma.user.update({ where: { id }, data: { mfaEnabled: true, mfaRecoveryCodes: recoveryHashes } });
  }

  disableMfa(id: string): Promise<unknown> {
    return this.prisma.user.update({ where: { id }, data: { mfaEnabled: false, mfaSecret: null, mfaRecoveryCodes: [] } });
  }

  async consumeRecoveryCode(id: string, hash: string): Promise<void> {
    const u = await this.prisma.user.findUnique({ where: { id }, select: { mfaRecoveryCodes: true } });
    const remaining = (u?.mfaRecoveryCodes ?? []).filter((h) => h !== hash);
    await this.prisma.user.update({ where: { id }, data: { mfaRecoveryCodes: remaining } });
  }

  findByIdWithAccess(id: string): Promise<UserWithAccess | null> {
    return this.prisma.user.findUnique({
      where: { id },
      include: accessInclude,
    });
  }

  create(data: {
    email: string;
    passwordHash: string;
    firstName?: string;
    lastName?: string;
    roleIds: string[];
  }): Promise<User> {
    return this.prisma.user.create({
      data: {
        email: data.email.toLowerCase(),
        passwordHash: data.passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        roles: { create: data.roleIds.map((roleId) => ({ roleId })) },
      },
    });
  }

  updateLastLogin(id: string): Promise<User> {
    return this.prisma.user.update({
      where: { id },
      data: { lastLoginAt: new Date() },
    });
  }
}
