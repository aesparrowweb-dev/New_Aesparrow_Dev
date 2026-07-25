import { Injectable, NotFoundException } from '@nestjs/common';
import {
  ApplicationStatus,
  ContentStatus,
  Job,
  JobApplication,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { MediaService } from '../media/media.service';
import { MailService } from '../../mail/mail.service';
import { slugify } from '../../common/utils/slugify';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { BulkAction } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import {
  CreateJobDto,
  UpdateJobDto,
  QueryJobDto,
  ApplyJobDto,
  QueryApplicationDto,
} from './dto';

const PREFIX = 'job:';
const TTL = 180;

export interface CvFile {
  originalName: string;
  mimeType: string;
  buffer: Buffer;
  size: number;
}

@Injectable()
export class CareersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly cache: RedisService,
    private readonly audit: AuditService,
    private readonly media: MediaService,
    private readonly mail: MailService,
  ) {}

  // ── Jobs ─────────────────────────────────────────────────────────────────────

  private where(q: QueryJobDto, publishedOnly: boolean): Prisma.JobWhereInput {
    const where: Prisma.JobWhereInput = {};
    if (publishedOnly) where.status = ContentStatus.PUBLISHED;
    else if (q.status) where.status = q.status;
    if (q.search) {
      where.OR = [
        { title: { contains: q.search, mode: 'insensitive' } },
        { department: { contains: q.search, mode: 'insensitive' } },
        { location: { contains: q.search, mode: 'insensitive' } },
      ];
    }
    return where;
  }

  private async listInternal(q: QueryJobDto, publishedOnly: boolean): Promise<PaginatedResult<Job>> {
    const where = this.where(q, publishedOnly);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.job.findMany({
        where,
        orderBy: [{ displayOrder: 'asc' }, { createdAt: 'desc' }],
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      this.prisma.job.count({ where }),
    ]);
    return paginate(data, total, q.page, q.pageSize);
  }

  listPublic(q: QueryJobDto): Promise<PaginatedResult<Job>> {
    return this.cache.wrap(`${PREFIX}public:${JSON.stringify(q)}`, TTL, () => this.listInternal(q, true));
  }

  async getPublicBySlug(slug: string): Promise<Job> {
    const found = await this.cache.wrap(`${PREFIX}slug:${slug}`, TTL, () =>
      this.prisma.job.findFirst({ where: { slug, status: ContentStatus.PUBLISHED } }),
    );
    if (!found) throw new NotFoundException('Job not found');
    return found;
  }

  list(q: QueryJobDto): Promise<PaginatedResult<Job>> {
    return this.listInternal(q, false);
  }

  async get(id: string): Promise<Job> {
    const found = await this.prisma.job.findUnique({ where: { id } });
    if (!found) throw new NotFoundException('Job not found');
    return found;
  }

  async create(dto: CreateJobDto, actor: ActorContext): Promise<Job> {
    const slug = await this.ensureUniqueSlug(dto.slug || slugify(dto.title));
    const created = await this.prisma.job.create({
      data: {
        slug,
        title: dto.title,
        department: dto.department ?? null,
        location: dto.location ?? null,
        employmentType: dto.employmentType ?? null,
        description: dto.description,
        requirements: (dto.requirements ?? []) as Prisma.InputJsonValue,
        displayOrder: dto.displayOrder ?? 0,
        status: dto.status ?? ContentStatus.DRAFT,
        metaTitle: dto.metaTitle ?? null,
        metaDescription: dto.metaDescription ?? null,
      },
    });
    await this.record('job.create', 'Job', created.id, actor, undefined, created);
    await this.invalidate();
    return created;
  }

  async update(id: string, dto: UpdateJobDto, actor: ActorContext): Promise<Job> {
    const before = await this.get(id);
    let slug = before.slug;
    if (dto.slug && dto.slug !== before.slug) slug = await this.ensureUniqueSlug(dto.slug, id);
    const updated = await this.prisma.job.update({
      where: { id },
      data: {
        slug,
        ...(dto.title !== undefined ? { title: dto.title } : {}),
        ...(dto.department !== undefined ? { department: dto.department } : {}),
        ...(dto.location !== undefined ? { location: dto.location } : {}),
        ...(dto.employmentType !== undefined ? { employmentType: dto.employmentType } : {}),
        ...(dto.description !== undefined ? { description: dto.description } : {}),
        ...(dto.requirements !== undefined ? { requirements: dto.requirements as Prisma.InputJsonValue } : {}),
        ...(dto.displayOrder !== undefined ? { displayOrder: dto.displayOrder } : {}),
        ...(dto.status !== undefined ? { status: dto.status } : {}),
        ...(dto.metaTitle !== undefined ? { metaTitle: dto.metaTitle } : {}),
        ...(dto.metaDescription !== undefined ? { metaDescription: dto.metaDescription } : {}),
      },
    });
    await this.record('job.update', 'Job', id, actor, before, updated);
    await this.invalidate();
    return updated;
  }

  async setStatus(id: string, status: ContentStatus, actor: ActorContext): Promise<Job> {
    const before = await this.get(id);
    const updated = await this.prisma.job.update({ where: { id }, data: { status } });
    await this.record(`job.${status.toLowerCase()}`, 'Job', id, actor, { status: before.status }, { status });
    await this.invalidate();
    return updated;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const before = await this.get(id);
    await this.prisma.job.delete({ where: { id } });
    await this.record('job.delete', 'Job', id, actor, before, undefined);
    await this.invalidate();
  }

  async bulk(action: BulkAction, ids: string[], actor: ActorContext): Promise<{ affected: number }> {
    let affected = 0;
    if (action === BulkAction.DELETE) {
      affected = (await this.prisma.job.deleteMany({ where: { id: { in: ids } } })).count;
    } else {
      const status = action === BulkAction.PUBLISH ? ContentStatus.PUBLISHED : action === BulkAction.ARCHIVE ? ContentStatus.ARCHIVED : ContentStatus.DRAFT;
      affected = (await this.prisma.job.updateMany({ where: { id: { in: ids } }, data: { status } })).count;
    }
    await this.record(`job.bulk.${action}`, 'Job', undefined, actor, undefined, { ids, affected });
    await this.invalidate();
    return { affected };
  }

  // ── Applications ─────────────────────────────────────────────────────────────

  async apply(slug: string, dto: ApplyJobDto, cv: CvFile | undefined, ctx: ActorContext): Promise<{ id: string }> {
    const job = await this.getPublicBySlug(slug);

    let cvUrl: string | null = null;
    if (cv) {
      const asset = await this.media.upload(
        { originalName: cv.originalName, mimeType: cv.mimeType, buffer: cv.buffer, size: cv.size, folder: 'cv' },
        ctx,
      );
      cvUrl = asset.url;
    }

    const application = await this.prisma.jobApplication.create({
      data: {
        jobId: job.id,
        name: dto.name,
        email: dto.email,
        phone: dto.phone ?? null,
        coverLetter: dto.coverLetter ?? null,
        cvUrl,
        ip: ctx.ip ?? null,
        userAgent: ctx.userAgent ?? null,
      },
      select: { id: true },
    });
    await this.audit.record({
      action: 'job.application.submit',
      entity: 'JobApplication',
      entityId: application.id,
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });
    await this.mail.notifyNewApplication({ name: dto.name, email: dto.email, jobTitle: job.title });
    return application;
  }

  async listApplications(q: QueryApplicationDto): Promise<PaginatedResult<JobApplication & { job: { title: string } }>> {
    const where: Prisma.JobApplicationWhereInput = {};
    if (q.jobId) where.jobId = q.jobId;
    if (q.status) where.status = q.status;
    const [data, total] = await this.prisma.$transaction([
      this.prisma.jobApplication.findMany({
        where,
        include: { job: { select: { title: true } } },
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.pageSize,
        take: q.pageSize,
      }),
      this.prisma.jobApplication.count({ where }),
    ]);
    return paginate(data, total, q.page, q.pageSize);
  }

  async setApplicationStatus(id: string, status: ApplicationStatus, actor: ActorContext): Promise<JobApplication> {
    const before = await this.prisma.jobApplication.findUnique({ where: { id } });
    if (!before) throw new NotFoundException('Application not found');
    const updated = await this.prisma.jobApplication.update({ where: { id }, data: { status } });
    await this.record('job.application.status', 'JobApplication', id, actor, { status: before.status }, { status });
    return updated;
  }

  async removeApplication(id: string, actor: ActorContext): Promise<void> {
    const before = await this.prisma.jobApplication.findUnique({ where: { id } });
    if (!before) throw new NotFoundException('Application not found');
    await this.prisma.jobApplication.delete({ where: { id } });
    await this.record('job.application.delete', 'JobApplication', id, actor, before, undefined);
  }

  // ── helpers ──────────────────────────────────────────────────────────────────

  private async ensureUniqueSlug(base: string, excludeId?: string): Promise<string> {
    const root = slugify(base) || 'job';
    let candidate = root;
    let n = 1;
    while (
      await this.prisma.job.findFirst({
        where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
        select: { id: true },
      })
    ) {
      candidate = `${root}-${n++}`;
    }
    return candidate;
  }

  private record(action: string, entity: string, entityId: string | undefined, actor: ActorContext, before: unknown, after: unknown): Promise<void> {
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
    return this.cache.invalidatePrefix(PREFIX);
  }
}
