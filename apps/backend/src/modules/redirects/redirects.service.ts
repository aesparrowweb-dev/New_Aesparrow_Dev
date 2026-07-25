import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, Redirect } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { ActorContext } from '../../common/types/actor-context';

const CACHE_KEY = 'redirects:active';
const TTL = 300;

function normalisePath(p: string): string {
  const trimmed = p.trim();
  if (!trimmed.startsWith('/') && !/^https?:\/\//.test(trimmed)) return `/${trimmed}`;
  return trimmed;
}

@Injectable()
export class RedirectsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  /** Public, cached list of active redirects — consumed by the Next middleware. */
  activeList(): Promise<Pick<Redirect, 'fromPath' | 'toPath' | 'statusCode'>[]> {
    return this.cache.wrap(CACHE_KEY, TTL, () =>
      this.prisma.redirect.findMany({
        where: { isActive: true },
        select: { fromPath: true, toPath: true, statusCode: true },
        orderBy: { fromPath: 'asc' },
      }),
    );
  }

  async list(page: number, pageSize: number, search?: string): Promise<PaginatedResult<Redirect>> {
    const where: Prisma.RedirectWhereInput = search
      ? { OR: [{ fromPath: { contains: search, mode: 'insensitive' } }, { toPath: { contains: search, mode: 'insensitive' } }] }
      : {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.redirect.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.redirect.count({ where }),
    ]);
    return paginate(data, total, page, pageSize);
  }

  async get(id: string): Promise<Redirect> {
    const row = await this.prisma.redirect.findUnique({ where: { id } });
    if (!row) throw new NotFoundException('Redirect not found');
    return row;
  }

  async create(
    input: { fromPath: string; toPath: string; statusCode?: number; isActive?: boolean; note?: string },
    actor: ActorContext,
  ): Promise<Redirect> {
    const row = await this.prisma.redirect.create({
      data: {
        fromPath: normalisePath(input.fromPath),
        toPath: normalisePath(input.toPath),
        statusCode: input.statusCode ?? 301,
        isActive: input.isActive ?? true,
        note: input.note ?? null,
      },
    });
    await this.audit.record({ userId: actor.userId, action: 'redirect.create', entity: 'Redirect', entityId: row.id, after: row, ip: actor.ip, userAgent: actor.userAgent });
    await this.cache.invalidatePrefix('redirects:');
    return row;
  }

  async update(
    id: string,
    input: Partial<{ fromPath: string; toPath: string; statusCode: number; isActive: boolean; note: string }>,
    actor: ActorContext,
  ): Promise<Redirect> {
    await this.get(id);
    const row = await this.prisma.redirect.update({
      where: { id },
      data: {
        ...(input.fromPath !== undefined ? { fromPath: normalisePath(input.fromPath) } : {}),
        ...(input.toPath !== undefined ? { toPath: normalisePath(input.toPath) } : {}),
        ...(input.statusCode !== undefined ? { statusCode: input.statusCode } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(input.note !== undefined ? { note: input.note } : {}),
      },
    });
    await this.audit.record({ userId: actor.userId, action: 'redirect.update', entity: 'Redirect', entityId: id, after: row, ip: actor.ip, userAgent: actor.userAgent });
    await this.cache.invalidatePrefix('redirects:');
    return row;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    await this.get(id);
    await this.prisma.redirect.delete({ where: { id } });
    await this.audit.record({ userId: actor.userId, action: 'redirect.delete', entity: 'Redirect', entityId: id, ip: actor.ip, userAgent: actor.userAgent });
    await this.cache.invalidatePrefix('redirects:');
  }
}
