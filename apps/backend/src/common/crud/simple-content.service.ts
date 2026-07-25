import { NotFoundException } from '@nestjs/common';
import { ContentStatus } from '@prisma/client';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../../modules/audit/audit.service';
import { paginate, PaginatedResult } from '../dto/pagination.dto';
import { ContentQueryDto } from '../dto/content-query.dto';
import { BulkAction } from '../dto/bulk-action.dto';
import { ActorContext } from '../types/actor-context';

/** Minimal slice of a Prisma model delegate that the generic CRUD needs. */
export interface CrudDelegate<T> {
  findMany(args: unknown): Promise<T[]>;
  count(args: unknown): Promise<number>;
  findUnique(args: unknown): Promise<T | null>;
  create(args: unknown): Promise<T>;
  update(args: unknown): Promise<T>;
  delete(args: unknown): Promise<T>;
  updateMany(args: unknown): Promise<{ count: number }>;
  deleteMany(args: unknown): Promise<{ count: number }>;
}

export interface SimpleContentConfig {
  entity: string; // e.g. 'Testimonial' (audit + error messages)
  cachePrefix: string; // e.g. 'testimonial:'
  searchFields: string[]; // string columns matched by ?search=
  hasStatus: boolean; // supports draft/publish/archive lifecycle
  hasDisplayOrder: boolean; // default ordering by displayOrder
  publicTtl?: number; // seconds (default 180)
}

/**
 * Reusable CRUD service for flat content models (testimonials, clients,
 * certifications, home/about blocks, …). Encapsulates pagination, search,
 * status filtering, caching, audit logging, and bulk actions, so each module
 * is just a delegate + a small config — DRY without losing per-model DTOs.
 */
export class SimpleContentService<T extends { id: string }> {
  constructor(
    private readonly delegate: CrudDelegate<T>,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
    private readonly cfg: SimpleContentConfig,
  ) {}

  private get ttl(): number {
    return this.cfg.publicTtl ?? 180;
  }

  private orderBy(sort?: ContentQueryDto['sort']): Record<string, 'asc' | 'desc'> {
    if (sort === 'newest') return { createdAt: 'desc' };
    if (sort === 'oldest') return { createdAt: 'asc' };
    return this.cfg.hasDisplayOrder ? { displayOrder: 'asc' } : { createdAt: 'desc' };
  }

  private where(query: ContentQueryDto, publishedOnly: boolean): Record<string, unknown> {
    const where: Record<string, unknown> = {};
    if (this.cfg.hasStatus) {
      if (publishedOnly) where.status = ContentStatus.PUBLISHED;
      else if (query.status) where.status = query.status;
    }
    if (query.search && this.cfg.searchFields.length > 0) {
      where.OR = this.cfg.searchFields.map((f) => ({
        [f]: { contains: query.search, mode: 'insensitive' },
      }));
    }
    return where;
  }

  private async listInternal(
    query: ContentQueryDto,
    publishedOnly: boolean,
  ): Promise<PaginatedResult<T>> {
    const where = this.where(query, publishedOnly);
    const [data, total] = await Promise.all([
      this.delegate.findMany({
        where,
        orderBy: this.orderBy(query.sort),
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.delegate.count({ where }),
    ]);
    return paginate(data, total, query.page, query.pageSize);
  }

  listPublic(query: ContentQueryDto): Promise<PaginatedResult<T>> {
    const key = `${this.cfg.cachePrefix}public:${JSON.stringify(query)}`;
    return this.cache.wrap(key, this.ttl, () => this.listInternal(query, true));
  }

  list(query: ContentQueryDto): Promise<PaginatedResult<T>> {
    return this.listInternal(query, false);
  }

  async get(id: string): Promise<T> {
    const found = await this.delegate.findUnique({ where: { id } });
    if (!found) throw new NotFoundException(`${this.cfg.entity} not found`);
    return found;
  }

  async create(data: Record<string, unknown>, actor: ActorContext): Promise<T> {
    const created = await this.delegate.create({ data });
    await this.record(`${this.lower}.create`, created.id, actor, undefined, created);
    await this.invalidate();
    return created;
  }

  async update(id: string, data: Record<string, unknown>, actor: ActorContext): Promise<T> {
    const before = await this.get(id);
    const updated = await this.delegate.update({ where: { id }, data });
    await this.record(`${this.lower}.update`, id, actor, before, updated);
    await this.invalidate();
    return updated;
  }

  async setStatus(id: string, status: ContentStatus, actor: ActorContext): Promise<T> {
    const before = await this.get(id);
    const updated = await this.delegate.update({ where: { id }, data: { status } });
    await this.record(
      `${this.lower}.${status.toLowerCase()}`,
      id,
      actor,
      { status: (before as { status?: string }).status },
      { status },
    );
    await this.invalidate();
    return updated;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const before = await this.get(id);
    await this.delegate.delete({ where: { id } });
    await this.record(`${this.lower}.delete`, id, actor, before, undefined);
    await this.invalidate();
  }

  async bulk(action: BulkAction, ids: string[], actor: ActorContext): Promise<{ affected: number }> {
    let affected = 0;
    if (action === BulkAction.DELETE) {
      affected = (await this.delegate.deleteMany({ where: { id: { in: ids } } })).count;
    } else if (this.cfg.hasStatus) {
      const status =
        action === BulkAction.PUBLISH
          ? ContentStatus.PUBLISHED
          : action === BulkAction.ARCHIVE
            ? ContentStatus.ARCHIVED
            : ContentStatus.DRAFT;
      affected = (await this.delegate.updateMany({ where: { id: { in: ids } }, data: { status } })).count;
    }
    await this.record(`${this.lower}.bulk.${action}`, undefined, actor, undefined, { ids, affected });
    await this.invalidate();
    return { affected };
  }

  private get lower(): string {
    return this.cfg.entity.toLowerCase();
  }

  private record(
    action: string,
    entityId: string | undefined,
    actor: ActorContext,
    before: unknown,
    after: unknown,
  ): Promise<void> {
    return this.audit.record({
      userId: actor.userId,
      action,
      entity: this.cfg.entity,
      entityId: entityId ?? null,
      before,
      after,
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
  }

  private invalidate(): Promise<void> {
    return this.cache.invalidatePrefix(this.cfg.cachePrefix);
  }
}
