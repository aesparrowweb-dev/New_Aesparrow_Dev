import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { RoleName } from '@aesparrow/types';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { PasswordService } from '../auth/password.service';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { ActorContext } from '../../common/types/actor-context';
import { CreateUserDto, UpdateUserDto, QueryUserDto } from './dto';

export interface AdminUserView {
  id: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  isActive: boolean;
  lastLoginAt: Date | null;
  roles: string[];
  createdAt: Date;
}

const userInclude = { roles: { include: { role: true } } } satisfies Prisma.UserInclude;

@Injectable()
export class UsersAdminService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly passwords: PasswordService,
    private readonly audit: AuditService,
  ) {}

  private toView(user: Prisma.UserGetPayload<{ include: typeof userInclude }>): AdminUserView {
    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      isActive: user.isActive,
      lastLoginAt: user.lastLoginAt,
      roles: user.roles.map((r) => r.role.name),
      createdAt: user.createdAt,
    };
  }

  async list(query: QueryUserDto): Promise<PaginatedResult<AdminUserView>> {
    const where: Prisma.UserWhereInput = {};
    if (query.search) {
      where.OR = [
        { email: { contains: query.search, mode: 'insensitive' } },
        { firstName: { contains: query.search, mode: 'insensitive' } },
        { lastName: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    const [data, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        include: userInclude,
        orderBy: { createdAt: 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.user.count({ where }),
    ]);
    return paginate(data.map((u) => this.toView(u)), total, query.page, query.pageSize);
  }

  async get(id: string): Promise<AdminUserView> {
    const user = await this.prisma.user.findUnique({ where: { id }, include: userInclude });
    if (!user) throw new NotFoundException('User not found');
    return this.toView(user);
  }

  async create(dto: CreateUserDto, actor: ActorContext): Promise<AdminUserView> {
    const existing = await this.prisma.user.findUnique({ where: { email: dto.email } });
    if (existing) throw new ConflictException('A user with that email already exists');
    await this.assertRolesExist(dto.roleIds);

    const passwordHash = await this.passwords.hash(dto.password);
    const user = await this.prisma.user.create({
      data: {
        email: dto.email,
        passwordHash,
        firstName: dto.firstName ?? null,
        lastName: dto.lastName ?? null,
        roles: { create: dto.roleIds.map((roleId) => ({ roleId })) },
      },
      include: userInclude,
    });
    await this.audit.record({
      userId: actor.userId,
      action: 'user.create',
      entity: 'User',
      entityId: user.id,
      after: { email: user.email, roles: dto.roleIds },
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    return this.toView(user);
  }

  async update(id: string, dto: UpdateUserDto, actor: ActorContext): Promise<AdminUserView> {
    const before = await this.prisma.user.findUnique({ where: { id }, include: userInclude });
    if (!before) throw new NotFoundException('User not found');

    if (dto.roleIds) {
      if (dto.roleIds.length === 0) throw new BadRequestException('A user must have at least one role');
      await this.assertRolesExist(dto.roleIds);
    }

    const user = await this.prisma.$transaction(async (tx) => {
      await tx.user.update({
        where: { id },
        data: {
          ...(dto.firstName !== undefined ? { firstName: dto.firstName } : {}),
          ...(dto.lastName !== undefined ? { lastName: dto.lastName } : {}),
          ...(dto.isActive !== undefined ? { isActive: dto.isActive } : {}),
        },
      });
      if (dto.roleIds) {
        await tx.userRole.deleteMany({ where: { userId: id } });
        await tx.userRole.createMany({ data: dto.roleIds.map((roleId) => ({ userId: id, roleId })) });
      }
      return tx.user.findUniqueOrThrow({ where: { id }, include: userInclude });
    });

    await this.audit.record({
      userId: actor.userId,
      action: 'user.update',
      entity: 'User',
      entityId: id,
      before: { isActive: before.isActive, roles: before.roles.map((r) => r.roleId) },
      after: { isActive: user.isActive, roles: user.roles.map((r) => r.roleId) },
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    return this.toView(user);
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    if (actor.userId === id) throw new ForbiddenException('You cannot delete your own account');
    const user = await this.prisma.user.findUnique({ where: { id }, include: userInclude });
    if (!user) throw new NotFoundException('User not found');

    // Guard: never remove the last active super admin.
    const isSuper = user.roles.some((r) => r.role.name === RoleName.SUPER_ADMIN);
    if (isSuper) {
      const superCount = await this.prisma.user.count({
        where: { isActive: true, roles: { some: { role: { name: RoleName.SUPER_ADMIN } } } },
      });
      if (superCount <= 1) throw new ForbiddenException('Cannot remove the last super admin');
    }

    await this.prisma.user.delete({ where: { id } });
    await this.audit.record({
      userId: actor.userId,
      action: 'user.delete',
      entity: 'User',
      entityId: id,
      before: { email: user.email },
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
  }

  /** Roles + their permission strings, for the assignment UI and the roles view. */
  async listRoles(): Promise<
    { id: string; name: string; description: string | null; isSystem: boolean; permissions: string[] }[]
  > {
    const roles = await this.prisma.role.findMany({
      include: { permissions: { include: { permission: true } } },
      orderBy: { name: 'asc' },
    });
    return roles.map((r) => ({
      id: r.id,
      name: r.name,
      description: r.description,
      isSystem: r.isSystem,
      permissions: r.permissions.map((p) => `${p.permission.action}:${p.permission.subject}`),
    }));
  }

  private async assertRolesExist(roleIds: string[]): Promise<void> {
    const count = await this.prisma.role.count({ where: { id: { in: roleIds } } });
    if (count !== new Set(roleIds).size) throw new BadRequestException('One or more roles are invalid');
  }
}
