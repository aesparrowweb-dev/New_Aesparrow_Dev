import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentStatus, Industry, IndustryPage, Prisma } from '@prisma/client';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { slugify } from '../../common/utils/slugify';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { BulkAction } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { IndustriesRepository } from './industries.repository';
import { CreateIndustryDto, UpdateIndustryDto, QueryIndustryDto } from './dto/industry.dto';
import { CreateIndustryPageDto, UpdateIndustryPageDto } from './dto/industry-page.dto';

const CACHE_PREFIX = 'industry:';
const PUBLIC_TTL = 180;

@Injectable()
export class IndustriesService {
  constructor(
    private readonly repo: IndustriesRepository,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  // ── Public ───────────────────────────────────────────────────────────────────

  listPublicCards(query: QueryIndustryDto): Promise<PaginatedResult<Industry>> {
    const key = `${CACHE_PREFIX}public:cards:${JSON.stringify(query)}`;
    return this.cache.wrap(key, PUBLIC_TTL, async () => {
      const { data, total } = await this.repo.findCards({ ...query, publishedOnly: true });
      return paginate(data, total, query.page, query.pageSize);
    });
  }

  listPublicPages(query: QueryIndustryDto): Promise<PaginatedResult<IndustryPage>> {
    const key = `${CACHE_PREFIX}public:pages:${JSON.stringify(query)}`;
    return this.cache.wrap(key, PUBLIC_TTL, async () => {
      const { data, total } = await this.repo.findPages({ ...query, publishedOnly: true });
      return paginate(data, total, query.page, query.pageSize);
    });
  }

  async getPublicPage(slug: string): Promise<IndustryPage> {
    const key = `${CACHE_PREFIX}public:page:${slug}`;
    const found = await this.cache.wrap(key, PUBLIC_TTL, () => this.repo.findPageBySlug(slug, true));
    if (!found) throw new NotFoundException('Industry page not found');
    return found;
  }

  // ── Admin: cards ─────────────────────────────────────────────────────────────

  async listCards(query: QueryIndustryDto): Promise<PaginatedResult<Industry>> {
    const { data, total } = await this.repo.findCards(query);
    return paginate(data, total, query.page, query.pageSize);
  }

  async getCard(id: string): Promise<Industry> {
    const found = await this.repo.findCardById(id);
    if (!found) throw new NotFoundException('Industry not found');
    return found;
  }

  async createCard(dto: CreateIndustryDto, actor: ActorContext): Promise<Industry> {
    const created = await this.repo.createCard({
      title: dto.title,
      description: dto.description,
      imageUrl: dto.imageUrl ?? null,
      imageAltText: dto.imageAltText ?? null,
      displayOrder: dto.displayOrder ?? 0,
      status: dto.status ?? ContentStatus.DRAFT,
    });
    await this.recordAudit('industry.create', 'Industry', created.id, actor, undefined, created);
    await this.invalidate();
    return created;
  }

  async updateCard(id: string, dto: UpdateIndustryDto, actor: ActorContext): Promise<Industry> {
    const before = await this.getCard(id);
    const updated = await this.repo.updateCard(id, {
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.description !== undefined ? { description: dto.description } : {}),
      ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
      ...(dto.imageAltText !== undefined ? { imageAltText: dto.imageAltText } : {}),
      ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    });
    await this.recordAudit('industry.update', 'Industry', id, actor, before, updated);
    await this.invalidate();
    return updated;
  }

  async setCardStatus(id: string, status: ContentStatus, actor: ActorContext): Promise<Industry> {
    const before = await this.getCard(id);
    const updated = await this.repo.updateCard(id, { status });
    await this.recordAudit(`industry.${status.toLowerCase()}`, 'Industry', id, actor, {
      status: before.status,
    }, { status: updated.status });
    await this.invalidate();
    return updated;
  }

  async removeCard(id: string, actor: ActorContext): Promise<void> {
    const before = await this.getCard(id);
    await this.repo.deleteCard(id);
    await this.recordAudit('industry.delete', 'Industry', id, actor, before, undefined);
    await this.invalidate();
  }

  async bulkCards(action: BulkAction, ids: string[], actor: ActorContext): Promise<{ affected: number }> {
    const affected =
      action === BulkAction.DELETE
        ? (await this.repo.bulkCardDelete(ids)).count
        : (await this.repo.bulkCardStatus(ids, this.statusFor(action))).count;
    await this.recordAudit(`industry.bulk.${action}`, 'Industry', undefined, actor, undefined, {
      ids,
      affected,
    });
    await this.invalidate();
    return { affected };
  }

  // ── Admin: pages ─────────────────────────────────────────────────────────────

  async listPages(query: QueryIndustryDto): Promise<PaginatedResult<IndustryPage>> {
    const { data, total } = await this.repo.findPages(query);
    return paginate(data, total, query.page, query.pageSize);
  }

  async getPage(id: string): Promise<IndustryPage> {
    const found = await this.repo.findPageById(id);
    if (!found) throw new NotFoundException('Industry page not found');
    return found;
  }

  async createPage(dto: CreateIndustryPageDto, actor: ActorContext): Promise<IndustryPage> {
    const slug = await this.ensureUniqueSlug(dto.slug || slugify(dto.title));
    const created = await this.repo.createPage({
      slug,
      title: dto.title,
      imageUrl: dto.imageUrl ?? null,
      challenges: (dto.challenges ?? []) as Prisma.InputJsonValue,
      solutions: (dto.solutions ?? []) as Prisma.InputJsonValue,
      status: dto.status ?? ContentStatus.DRAFT,
    });
    await this.recordAudit('industrypage.create', 'IndustryPage', created.id, actor, undefined, created);
    await this.invalidate();
    return created;
  }

  async updatePage(id: string, dto: UpdateIndustryPageDto, actor: ActorContext): Promise<IndustryPage> {
    const before = await this.getPage(id);
    let slug = before.slug;
    if (dto.slug && dto.slug !== before.slug) slug = await this.ensureUniqueSlug(dto.slug, id);
    const updated = await this.repo.updatePage(id, {
      slug,
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
      ...(dto.challenges !== undefined ? { challenges: dto.challenges as Prisma.InputJsonValue } : {}),
      ...(dto.solutions !== undefined ? { solutions: dto.solutions as Prisma.InputJsonValue } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
    });
    await this.recordAudit('industrypage.update', 'IndustryPage', id, actor, before, updated);
    await this.invalidate();
    return updated;
  }

  async setPageStatus(id: string, status: ContentStatus, actor: ActorContext): Promise<IndustryPage> {
    const before = await this.getPage(id);
    const updated = await this.repo.updatePage(id, { status });
    await this.recordAudit(`industrypage.${status.toLowerCase()}`, 'IndustryPage', id, actor, {
      status: before.status,
    }, { status: updated.status });
    await this.invalidate();
    return updated;
  }

  async removePage(id: string, actor: ActorContext): Promise<void> {
    const before = await this.getPage(id);
    await this.repo.deletePage(id);
    await this.recordAudit('industrypage.delete', 'IndustryPage', id, actor, before, undefined);
    await this.invalidate();
  }

  // ── helpers ──────────────────────────────────────────────────────────────────

  private statusFor(action: BulkAction): ContentStatus {
    return action === BulkAction.PUBLISH
      ? ContentStatus.PUBLISHED
      : action === BulkAction.ARCHIVE
        ? ContentStatus.ARCHIVED
        : ContentStatus.DRAFT;
  }

  private async ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
    const root = slugify(base) || 'industry';
    let candidate = root;
    let n = 1;
    while (await this.repo.pageSlugExists(candidate, excludeId)) candidate = `${root}-${n++}`;
    return candidate;
  }

  private recordAudit(
    action: string,
    entity: string,
    entityId: string | undefined,
    actor: ActorContext,
    before: unknown,
    after: unknown,
  ): Promise<void> {
    return this.audit.record({
      userId: actor.userId,
      action,
      entity,
      entityId: entityId ?? null,
      before,
      after,
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
  }

  private invalidate(): Promise<void> {
    return this.cache.invalidatePrefix(CACHE_PREFIX);
  }
}
