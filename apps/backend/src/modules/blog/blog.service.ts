import { Injectable, NotFoundException } from '@nestjs/common';
import { Blog, ContentStatus } from '@prisma/client';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { slugify } from '../../common/utils/slugify';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { BlogRepository } from './blog.repository';
import { CreateBlogDto } from './dto/create-blog.dto';
import { UpdateBlogDto } from './dto/update-blog.dto';
import { QueryBlogDto } from './dto/query-blog.dto';
import { BulkBlogAction } from './dto/bulk-action.dto';

export interface ActorContext {
  userId?: string | null;
  ip?: string | null;
  userAgent?: string | null;
}

const CACHE_PREFIX = 'blog:';
const PUBLIC_TTL = 120; // seconds

@Injectable()
export class BlogService {
  constructor(
    private readonly repo: BlogRepository,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  // ── Public (cached, published only) ─────────────────────────────────────────

  async listPublic(query: QueryBlogDto): Promise<PaginatedResult<Blog>> {
    const key = `${CACHE_PREFIX}public:list:${JSON.stringify(query)}`;
    return this.cache.wrap(key, PUBLIC_TTL, async () => {
      const { data, total } = await this.repo.findMany({ ...query, publishedOnly: true });
      return paginate(data, total, query.page, query.pageSize);
    });
  }

  async getPublicBySlug(slug: string): Promise<Blog> {
    const key = `${CACHE_PREFIX}public:slug:${slug}`;
    const blog = await this.cache.wrap(key, PUBLIC_TTL, () =>
      this.repo.findBySlug(slug, true),
    );
    if (!blog) throw new NotFoundException('Blog not found');
    return blog;
  }

  // ── Admin ───────────────────────────────────────────────────────────────────

  async listAdmin(query: QueryBlogDto): Promise<PaginatedResult<Blog>> {
    const { data, total } = await this.repo.findMany(query);
    return paginate(data, total, query.page, query.pageSize);
  }

  async getById(id: string): Promise<Blog> {
    const blog = await this.repo.findById(id);
    if (!blog) throw new NotFoundException('Blog not found');
    return blog;
  }

  async create(dto: CreateBlogDto, actor: ActorContext): Promise<Blog> {
    const slug = await this.ensureUniqueSlug(dto.slug || slugify(dto.title));
    const created = await this.repo.create({
      slug,
      title: dto.title,
      description: dto.description,
      category: dto.category,
      imageUrl: dto.imageUrl ?? null,
      postedDate: dto.postedDate ? new Date(dto.postedDate) : new Date(),
      status: dto.status ?? ContentStatus.DRAFT,
      metaTitle: dto.metaTitle ?? null,
      metaDescription: dto.metaDescription ?? null,
      metaKeywords: dto.metaKeywords ?? null,
    });
    await this.audit.record({
      userId: actor.userId,
      action: 'blog.create',
      entity: 'Blog',
      entityId: created.id,
      after: created,
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateBlogDto, actor: ActorContext): Promise<Blog> {
    const before = await this.getById(id);
    let slug = before.slug;
    if (dto.slug && dto.slug !== before.slug) {
      slug = await this.ensureUniqueSlug(dto.slug, id);
    } else if (dto.title && !dto.slug) {
      // keep existing slug on title change unless a new slug is explicitly provided
      slug = before.slug;
    }

    const updated = await this.repo.update(id, {
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      slug,
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.category !== undefined ? { category: dto.category } : {}),
      ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
      ...(dto.postedDate !== undefined ? { postedDate: new Date(dto.postedDate) } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.metaTitle !== undefined ? { metaTitle: dto.metaTitle } : {}),
      ...(dto.metaDescription !== undefined ? { metaDescription: dto.metaDescription } : {}),
      ...(dto.metaKeywords !== undefined ? { metaKeywords: dto.metaKeywords } : {}),
    });
    await this.audit.record({
      userId: actor.userId,
      action: 'blog.update',
      entity: 'Blog',
      entityId: id,
      before,
      after: updated,
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    await this.invalidate();
    return updated;
  }

  async setStatus(id: string, status: ContentStatus, actor: ActorContext): Promise<Blog> {
    const before = await this.getById(id);
    const updated = await this.repo.update(id, { status });
    await this.audit.record({
      userId: actor.userId,
      action: `blog.${status.toLowerCase()}`,
      entity: 'Blog',
      entityId: id,
      before: { status: before.status },
      after: { status: updated.status },
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    await this.invalidate();
    return updated;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const before = await this.getById(id);
    await this.repo.delete(id);
    await this.audit.record({
      userId: actor.userId,
      action: 'blog.delete',
      entity: 'Blog',
      entityId: id,
      before,
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    await this.invalidate();
  }

  async bulk(
    action: BulkBlogAction,
    ids: string[],
    actor: ActorContext,
  ): Promise<{ affected: number }> {
    let affected = 0;
    if (action === BulkBlogAction.DELETE) {
      affected = (await this.repo.bulkDelete(ids)).count;
    } else {
      const status =
        action === BulkBlogAction.PUBLISH
          ? ContentStatus.PUBLISHED
          : action === BulkBlogAction.ARCHIVE
            ? ContentStatus.ARCHIVED
            : ContentStatus.DRAFT;
      affected = (await this.repo.bulkUpdateStatus(ids, status)).count;
    }
    await this.audit.record({
      userId: actor.userId,
      action: `blog.bulk.${action}`,
      entity: 'Blog',
      after: { ids, affected },
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    await this.invalidate();
    return { affected };
  }

  // ── helpers ──────────────────────────────────────────────────────────────────

  private async ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
    const root = slugify(base) || 'post';
    let candidate = root;
    let n = 1;
    while (await this.repo.slugExists(candidate, excludeId)) {
      candidate = `${root}-${n++}`;
    }
    return candidate;
  }

  private invalidate(): Promise<void> {
    return this.cache.invalidatePrefix(CACHE_PREFIX);
  }
}
