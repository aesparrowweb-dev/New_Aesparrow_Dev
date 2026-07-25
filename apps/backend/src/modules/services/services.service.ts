import { Injectable, NotFoundException } from '@nestjs/common';
import { ContentStatus, Prisma, Service, SubService } from '@prisma/client';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { slugify } from '../../common/utils/slugify';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { BulkAction } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { ServicesRepository, ServiceWithChildren } from './services.repository';
import { CreateServiceDto } from './dto/create-service.dto';
import { UpdateServiceDto } from './dto/update-service.dto';
import { QueryServiceDto } from './dto/query-service.dto';
import { CreateSubServiceDto } from './dto/create-sub-service.dto';
import { UpdateSubServiceDto } from './dto/update-sub-service.dto';

const CACHE_PREFIX = 'service:';
const PUBLIC_TTL = 180;

function asJson(value: unknown[] | undefined): Prisma.InputJsonValue | undefined {
  return value === undefined ? undefined : (value as Prisma.InputJsonValue);
}

@Injectable()
export class ServicesService {
  constructor(
    private readonly repo: ServicesRepository,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  // ── Public (cached, published only) ─────────────────────────────────────────

  listPublic(query: QueryServiceDto): Promise<PaginatedResult<ServiceWithChildren>> {
    const key = `${CACHE_PREFIX}public:list:${JSON.stringify(query)}`;
    return this.cache.wrap(key, PUBLIC_TTL, async () => {
      const { data, total } = await this.repo.findMany({ ...query, publishedOnly: true });
      return paginate(data, total, query.page, query.pageSize);
    });
  }

  async getPublicBySlug(slug: string): Promise<ServiceWithChildren> {
    const key = `${CACHE_PREFIX}public:slug:${slug}`;
    const found = await this.cache.wrap(key, PUBLIC_TTL, () => this.repo.findBySlug(slug, true));
    if (!found) throw new NotFoundException('Service not found');
    return found;
  }

  async getPublicSubService(
    serviceSlug: string,
    subSlug: string,
  ): Promise<SubService & { service: Service }> {
    const key = `${CACHE_PREFIX}public:sub:${serviceSlug}:${subSlug}`;
    const found = await this.cache.wrap(key, PUBLIC_TTL, () =>
      this.repo.findSubBySlugs(serviceSlug, subSlug, true),
    );
    if (!found) throw new NotFoundException('Sub-service not found');
    return found;
  }

  // ── Admin: services ──────────────────────────────────────────────────────────

  async listAdmin(query: QueryServiceDto): Promise<PaginatedResult<ServiceWithChildren>> {
    const { data, total } = await this.repo.findMany(query);
    return paginate(data, total, query.page, query.pageSize);
  }

  async getById(id: string): Promise<ServiceWithChildren> {
    const found = await this.repo.findById(id);
    if (!found) throw new NotFoundException('Service not found');
    return found;
  }

  async create(dto: CreateServiceDto, actor: ActorContext): Promise<Service> {
    const slug = await this.ensureUniqueSlug(dto.slug || slugify(dto.title));
    const created = await this.repo.create({
      slug,
      title: dto.title,
      headerTitle: dto.headerTitle ?? null,
      desc1: dto.desc1 ?? null,
      desc2: dto.desc2 ?? null,
      conclusion: dto.conclusion ?? null,
      mainBannerUrl: dto.mainBannerUrl ?? null,
      whyChooseTitle: dto.whyChooseTitle ?? null,
      whyChoose: asJson(dto.whyChoose),
      sections: asJson(dto.sections),
      faqs: asJson(dto.faqs),
      displayOrder: dto.displayOrder ?? 0,
      status: dto.status ?? ContentStatus.DRAFT,
      metaTitle: dto.metaTitle ?? null,
      metaDescription: dto.metaDescription ?? null,
      metaKeywords: dto.metaKeywords ?? null,
    });
    await this.recordAudit('service.create', created.id, actor, undefined, created);
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateServiceDto, actor: ActorContext): Promise<Service> {
    const before = await this.getById(id);
    let slug = before.slug;
    if (dto.slug && dto.slug !== before.slug) slug = await this.ensureUniqueSlug(dto.slug, id);

    const updated = await this.repo.update(id, {
      slug,
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.headerTitle !== undefined ? { headerTitle: dto.headerTitle } : {}),
      ...(dto.desc1 !== undefined ? { desc1: dto.desc1 } : {}),
      ...(dto.desc2 !== undefined ? { desc2: dto.desc2 } : {}),
      ...(dto.conclusion !== undefined ? { conclusion: dto.conclusion } : {}),
      ...(dto.mainBannerUrl !== undefined ? { mainBannerUrl: dto.mainBannerUrl } : {}),
      ...(dto.whyChooseTitle !== undefined ? { whyChooseTitle: dto.whyChooseTitle } : {}),
      ...(dto.whyChoose !== undefined ? { whyChoose: asJson(dto.whyChoose) } : {}),
      ...(dto.sections !== undefined ? { sections: asJson(dto.sections) } : {}),
      ...(dto.faqs !== undefined ? { faqs: asJson(dto.faqs) } : {}),
      ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
      ...(dto.status !== undefined ? { status: dto.status } : {}),
      ...(dto.metaTitle !== undefined ? { metaTitle: dto.metaTitle } : {}),
      ...(dto.metaDescription !== undefined ? { metaDescription: dto.metaDescription } : {}),
      ...(dto.metaKeywords !== undefined ? { metaKeywords: dto.metaKeywords } : {}),
    });
    await this.recordAudit('service.update', id, actor, before, updated);
    await this.invalidate();
    return updated;
  }

  async setStatus(id: string, status: ContentStatus, actor: ActorContext): Promise<Service> {
    const before = await this.getById(id);
    const updated = await this.repo.update(id, { status });
    await this.recordAudit(`service.${status.toLowerCase()}`, id, actor, { status: before.status }, {
      status: updated.status,
    });
    await this.invalidate();
    return updated;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const before = await this.getById(id);
    await this.repo.delete(id);
    await this.recordAudit('service.delete', id, actor, before, undefined);
    await this.invalidate();
  }

  async bulk(action: BulkAction, ids: string[], actor: ActorContext): Promise<{ affected: number }> {
    let affected = 0;
    if (action === BulkAction.DELETE) {
      affected = (await this.repo.bulkDelete(ids)).count;
    } else {
      const status =
        action === BulkAction.PUBLISH
          ? ContentStatus.PUBLISHED
          : action === BulkAction.ARCHIVE
            ? ContentStatus.ARCHIVED
            : ContentStatus.DRAFT;
      affected = (await this.repo.bulkUpdateStatus(ids, status)).count;
    }
    await this.recordAudit(`service.bulk.${action}`, undefined, actor, undefined, { ids, affected });
    await this.invalidate();
    return { affected };
  }

  // ── Admin: sub-services ──────────────────────────────────────────────────────

  async createSub(serviceId: string, dto: CreateSubServiceDto, actor: ActorContext): Promise<SubService> {
    await this.getById(serviceId); // ensures parent exists
    const slug = await this.ensureUniqueSubSlug(serviceId, dto.slug || slugify(dto.title));
    const created = await this.repo.createSub({
      serviceId,
      slug,
      title: dto.title,
      subTitle: dto.subTitle ?? null,
      desc1: dto.desc1 ?? null,
      desc2: dto.desc2 ?? null,
      subImgUrl: dto.subImgUrl ?? null,
      includes: asJson(dto.includes),
      benefits: asJson(dto.benefits),
      metaTitle: dto.metaTitle ?? null,
      metaDescription: dto.metaDescription ?? null,
      metaKeywords: dto.metaKeywords ?? null,
    });
    await this.recordAudit('subservice.create', created.id, actor, undefined, created);
    await this.invalidate();
    return created;
  }

  async updateSub(id: string, dto: UpdateSubServiceDto, actor: ActorContext): Promise<SubService> {
    const before = await this.repo.findSubById(id);
    if (!before) throw new NotFoundException('Sub-service not found');
    let slug = before.slug;
    if (dto.slug && dto.slug !== before.slug) {
      slug = await this.ensureUniqueSubSlug(before.serviceId, dto.slug, id);
    }
    const updated = await this.repo.updateSub(id, {
      slug,
      ...(dto.title !== undefined ? { title: dto.title } : {}),
      ...(dto.subTitle !== undefined ? { subTitle: dto.subTitle } : {}),
      ...(dto.desc1 !== undefined ? { desc1: dto.desc1 } : {}),
      ...(dto.desc2 !== undefined ? { desc2: dto.desc2 } : {}),
      ...(dto.subImgUrl !== undefined ? { subImgUrl: dto.subImgUrl } : {}),
      ...(dto.includes !== undefined ? { includes: asJson(dto.includes) } : {}),
      ...(dto.benefits !== undefined ? { benefits: asJson(dto.benefits) } : {}),
      ...(dto.metaTitle !== undefined ? { metaTitle: dto.metaTitle } : {}),
      ...(dto.metaDescription !== undefined ? { metaDescription: dto.metaDescription } : {}),
      ...(dto.metaKeywords !== undefined ? { metaKeywords: dto.metaKeywords } : {}),
    });
    await this.recordAudit('subservice.update', id, actor, before, updated);
    await this.invalidate();
    return updated;
  }

  async removeSub(id: string, actor: ActorContext): Promise<void> {
    const before = await this.repo.findSubById(id);
    if (!before) throw new NotFoundException('Sub-service not found');
    await this.repo.deleteSub(id);
    await this.recordAudit('subservice.delete', id, actor, before, undefined);
    await this.invalidate();
  }

  // ── helpers ──────────────────────────────────────────────────────────────────

  private async ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
    const root = slugify(base) || 'service';
    let candidate = root;
    let n = 1;
    while (await this.repo.slugExists(candidate, excludeId)) candidate = `${root}-${n++}`;
    return candidate;
  }

  private async ensureUniqueSubSlug(
    serviceId: string,
    base: string,
    excludeId?: string,
  ): Promise<string> {
    const root = slugify(base) || 'item';
    let candidate = root;
    let n = 1;
    while (await this.repo.subSlugExists(serviceId, candidate, excludeId)) {
      candidate = `${root}-${n++}`;
    }
    return candidate;
  }

  private recordAudit(
    action: string,
    entityId: string | undefined,
    actor: ActorContext,
    before: unknown,
    after: unknown,
  ): Promise<void> {
    return this.audit.record({
      userId: actor.userId,
      action,
      entity: action.startsWith('subservice') ? 'SubService' : 'Service',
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
