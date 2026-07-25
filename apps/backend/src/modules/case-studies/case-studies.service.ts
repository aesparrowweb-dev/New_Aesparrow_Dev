import { Injectable, NotFoundException } from '@nestjs/common';
import { CaseStudy, ContentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { slugify } from '../../common/utils/slugify';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { BulkAction } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { CreateCaseStudyDto, UpdateCaseStudyDto, QueryCaseStudyDto } from './dto';

const PREFIX = 'case_study:';
const TTL = 180;

@Injectable()
export class CaseStudiesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
  ) {}

  private where(q: QueryCaseStudyDto, publishedOnly: boolean): Prisma.CaseStudyWhereInput {
    const where: Prisma.CaseStudyWhereInput = {};
    if (publishedOnly) where.status = ContentStatus.PUBLISHED;
    else if (q.status) where.status = q.status;
    if (q.search) {
      where.OR = [
        { title: { contains: q.search, mode: 'insensitive' } },
        { client: { contains: q.search, mode: 'insensitive' } },
        { industry: { contains: q.search, mode: 'insensitive' } },
        { summary: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    return where;
  }

  private async listInternal(q: QueryCaseStudyDto, publishedOnly: boolean): Promise<PaginatedResult<CaseStudy>> {
    const where = this.where(q, publishedOnly);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.caseStudy.findMany({
        where,
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      this.prisma.caseStudy.count({ where }),
    ]);
    return paginate(data, total, q.page, q.pageSize);
  }

  listPublic(q: QueryCaseStudyDto): Promise<PaginatedResult<CaseStudy>> {
    return this.cache.wrap(`${PREFIX}public:${JSON.stringify(q)}`, TTL, () => this.listInternal(q, true));
  }

  async getPublicBySlug(slug: string): Promise<CaseStudy> {
    const found = await this.cache.wrap(`${PREFIX}slug:${slug}`, TTL, () =>
      this.prisma.caseStudy.findFirst({ where: { slug, status: ContentStatus.PUBLISHED } }),
    );
    if (!found) throw new NotFoundException('Case study not found');
    return found;
  }

  list(q: QueryCaseStudyDto): Promise<PaginatedResult<CaseStudy>> {
    return this.listInternal(q, false);
  }

  async get(id: string): Promise<CaseStudy> {
    const found = await this.prisma.caseStudy.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Case study not found');
    return found;
  }

  async create(dto: CreateCaseStudyDto, actor: ActorContext): Promise<CaseStudy> {
    const slug = await this.ensureUniqueSlug(dto.slug || slugify(dto.title));
    const created = await this.prisma.caseStudy.create({
      data: {
        slug,
        title: dto.title,
        client: dto.client ?? null,
        industry: dto.industry ?? null,
        summary: dto.summary,
        challenge: dto.challenge ?? null,
        solution: dto.solution ?? null,
        result: dto.result ?? null,
        imageUrl: dto.imageUrl ?? null,
        displayOrder: dto.displayOrder ?? 0,
        status: dto.status ?? ContentStatus.DRAFT,
        metaTitle: dto.metaTitle ?? null,
        metaDescription: dto.metaDescription ?? null,
        metaKeywords: dto.metaKeywords ?? null,
      },
    });
    await this.record('casestudy.create', created.id, actor, undefined, created);
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateCaseStudyDto, actor: ActorContext): Promise<CaseStudy> {
    const before = await this.get(id);
    let slug = before.slug;
    if (dto.slug && dto.slug !== before.slug) slug = await this.ensureUniqueSlug(dto.slug, id);
    const updated = await this.prisma.caseStudy.update({
      where: { id },
      data: {
        slug,
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.client !== undefined ? { client: dto.client } : {}),
        ...(dto.industry !== undefined ? { industry: dto.industry } : {}),
        ...(dto.summary !== undefined ? { summary: dto.summary } : {}),
        ...(dto.challenge !== undefined ? { challenge: dto.challenge } : {}),
        ...(dto.solution !== undefined ? { solution: dto.solution } : {}),
        ...(dto.result !== undefined ? { result: dto.result } : {}),
        ...(dto.imageUrl !== undefined ? { imageUrl: dto.imageUrl } : {}),
        ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.metaTitle !== undefined ? { metaTitle: dto.metaTitle } : {}),
        ...(dto.metaDescription !== undefined ? { metaDescription: dto.metaDescription } : {}),
        ...(dto.metaKeywords !== undefined ? { metaKeywords: dto.metaKeywords } : {}),
      },
    });
    await this.record('casestudy.update', id, actor, before, updated);
    await this.invalidate();
    return updated;
  }

  async setStatus(id: string, status: ContentStatus, actor: ActorContext): Promise<CaseStudy> {
    const before = await this.get(id);
    const updated = await this.prisma.caseStudy.update({ where: { id }, data: { status } });
    await this.record(`casestudy.${status.toLowerCase()}`, id, actor, { status: before.status }, { status });
    await this.invalidate();
    return updated;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const before = await this.get(id);
    await this.prisma.caseStudy.delete({ where: { id } });
    await this.record('casestudy.delete', id, actor, before, undefined);
    await this.invalidate();
  }

  async bulk(action: BulkAction, ids: string[], actor: ActorContext): Promise<{ affected: number }> {
    let affected = 0;
    if (action === BulkAction.DELETE) {
      affected = (await this.prisma.caseStudy.deleteMany({ where: { id: { in: ids } } })).count;
    } else {
      const status = action === BulkAction.PUBLISH ? ContentStatus.PUBLISHED : action === BulkAction.ARCHIVE ? ContentStatus.ARCHIVED : ContentStatus.DRAFT;
      affected = (await this.prisma.caseStudy.updateMany({ where: { id: { in: ids } }, data: { status } })).count;
    }
    await this.record(`casestudy.bulk.${action}`, undefined, actor, undefined, { ids, affected });
    await this.invalidate();
    return { affected };
  }

  private async ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
    const root = slugify(base) || 'case-study';
    let candidate = root;
    let n = 1;
    while (
      await this.prisma.caseStudy.findFirst({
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
      entity: 'CaseStudy',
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
