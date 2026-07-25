import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentStatus, NewsPost, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { slugify } from '../../common/utils/slugify';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { BulkAction } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { CreateNewsDto, UpdateNewsDto, QueryNewsDto } from './dto';

const PREFIX = 'news:';
const TTL = 180;

@Injectable()
export class NewsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  private where(q: QueryNewsDto, publishedOnly: boolean): Prisma.NewsPostWhereInput {
    const where: Prisma.NewsPostWhereInput = {};
    if (publishedOnly) where.status = ContentStatus.PUBLISHED;
    else if (q.status) where.status = q.status;
    if (q.type) where.type = q.type;
    if (q.search) {
      where.OR = [
        { title: { contains: q.search, mode: 'insensitive' } },
        { excerpt: { contains: q.search, mode: 'insensitive' } },
        { body: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    return where;
  }

  private async listInternal(q: QueryNewsDto, publishedOnly: boolean): Promise<PaginatedResult<NewsPost>> {
    const where = this.where(q, publishedOnly);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.newsPost.findMany({
        where,
        orderBy: [{ publishedAt: 'desc' }, { createdAt: 'desc' }],
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      this.prisma.newsPost.count({ where }),
    ]);
    return paginate(data, total, q.page, q.pageSize);
  }

  listPublic(q: QueryNewsDto): Promise<PaginatedResult<NewsPost>> {
    return this.cache.wrap(`${PREFIX}public:${JSON.stringify(q)}`, TTL, () => this.listInternal(q, true));
  }

  async getPublicBySlug(slug: string): Promise<NewsPost> {
    const found = await this.cache.wrap(`${PREFIX}slug:${slug}`, TTL, () =>
      this.prisma.newsPost.findFirst({ where: { slug, status: ContentStatus.PUBLISHED } }),
    );
    if (!found) throw new NotFoundException('Post not found');
    return found;
  }

  list(q: QueryNewsDto): Promise<PaginatedResult<NewsPost>> {
    return this.listInternal(q, false);
  }

  async get(id: string): Promise<NewsPost> {
    const found = await this.prisma.newsPost.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Post not found');
    return found;
  }

  async create(dto: CreateNewsDto, actor: ActorContext): Promise<NewsPost> {
    const slug = await this.ensureUniqueSlug(dto.slug || slugify(dto.title));
    const isPublished = (dto.status ?? ContentStatus.DRAFT) === ContentStatus.PUBLISHED;
    const created = await this.prisma.newsPost.create({
      data: {
        slug,
        title: dto.title,
        type: dto.type ?? undefined,
        excerpt: dto.excerpt ?? null,
        body: dto.body,
        imageUrl: dto.imageUrl ?? null,
        eventDate: dto.eventDate ? new Date(dto.eventDate) : null,
        location: dto.location ?? null,
        status: dto.status ?? ContentStatus.DRAFT,
        publishedAt: isPublished ? new Date() : null,
        metaTitle: dto.metaTitle ?? null,
        metaDescription: dto.metaDescription ?? null,
      },
    });
    await this.record('news.create', created.id, actor, undefined, created);
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateNewsDto, actor: ActorContext): Promise<NewsPost> {
    const before = await this.get(id);
    let slug = before.slug;
    if (dto.slug && dto.slug !== before.slug) slug = await this.ensureUniqueSlug(dto.slug, id);
    const updated = await this.prisma.newsPost.update({
      where: { id },
      data: {
        slug,
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.type !== undefined ? { type: dto.type } : {}),
        ...(dto.excerpt !== undefined ? { excerpt: dto.excerpt } : {}),
        ...(dto.body !== undefined ? { body: dto.body } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
        ...(dto.eventDate !== undefined ? { eventDate: dto.eventDate ? new Date(dto.eventDate) : null } : {}),
        ...(dto.location !== undefined ? { location: dto.location } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.metaTitle !== undefined ? { metaTitle: dto.metaTitle } : {}),
        ...(dto.metaDescription !== undefined ? { metaDescription: dto.metaDescription } : {}),
      },
    });
    await this.record('news.update', id, actor, before, updated);
    await this.invalidate();
    return updated;
  }

  async setStatus(id: string, status: ContentStatus, actor: ActorContext): Promise<NewsPost> {
    const before = await this.get(id);
    const data: Prisma.NewsPostUpdateInput = { status };
    if (status === ContentStatus.PUBLISHED && !before.publishedAt) data.publishedAt = new Date();
    const updated = await this.prisma.newsPost.update({ where: { id }, data });
    await this.record(`news.${status.toLowerCase()}`, id, actor, { status: before.status }, { status });
    await this.invalidate();
    return updated;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const before = await this.get(id);
    await this.prisma.newsPost.delete({ where: { id } });
    await this.record('news.delete', id, actor, before, undefined);
    await this.invalidate();
  }

  async bulk(action: BulkAction, ids: string[], actor: ActorContext): Promise<{ affected: number }> {
    let affected = 0;
    if (action === BulkAction.DELETE) {
      affected = (await this.prisma.newsPost.deleteMany({ where: { id: { in: ids } } })).count;
    } else {
      const status = action === BulkAction.PUBLISH ? ContentStatus.PUBLISHED : action === BulkAction.ARCHIVE ? ContentStatus.ARCHIVED : ContentStatus.DRAFT;
      affected = (await this.prisma.newsPost.updateMany({ where: { id: { in: ids } }, data: { status } })).count;
    }
    await this.record(`news.bulk.${action}`, undefined, actor, undefined, { ids, affected });
    await this.invalidate();
    return { affected };
  }

  private async ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
    const root = slugify(base) || 'post';
    let candidate = root;
    let n = 1;
    while (
      await this.prisma.newsPost.findFirst({
        where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
        select: { id: true },
      })
    ) {
      candidate = `${root}-${n++}`;
    }
    return candidate;
  }

  private record(action: string, entityId: string | undefined, actor: ActorContext, before: unknown, after: unknown): Promise<void> {
    return this.audit.record({
      userId: actor.userId,
      action,
      entity: 'NewsPost',
      entityId: entityId ?? null,
      before,
      after,
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
  }

  private invalidate(): Promise<void> {
    return this.cache.invalidatePrefix(PREFIX);
  }
}
