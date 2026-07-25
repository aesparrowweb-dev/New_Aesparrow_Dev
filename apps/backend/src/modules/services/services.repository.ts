import { Injectable } from '@nestjs/common';
import { ContentStatus, Prisma, Service, SubService } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface ServiceListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: ContentStatus;
  sort?: 'order' | 'title' | 'newest';
  publishedOnly?: boolean;
}

export type ServiceWithChildren = Service & { subServices: SubService[] };

const childrenInclude = {
  subServices: { orderBy: { title: 'asc' } },
} satisfies Prisma.ServiceInclude;

@Injectable()
export class ServicesRepository {
  constructor(private readonly prisma: PrismaService) {}

  private buildWhere(params: ServiceListParams): Prisma.ServiceWhereInput {
    const where: Prisma.ServiceWhereInput = {};
    if (params.publishedOnly) where.status = ContentStatus.PUBLISHED;
    else if (params.status) where.status = params.status;
    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { headerTitle: { contains: params.search, mode: 'insensitive' } },
        { desc1: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    return where;
  }

  private buildOrderBy(sort?: ServiceListParams['sort']): Prisma.ServiceOrderByWithRelationInput {
    switch (sort) {
      case 'title':
        return { title: 'asc' };
      case 'newest':
        return { createdAt: 'desc' };
      case 'order':
      default:
        return { displayOrder: 'asc' };
    }
  }

  async findMany(
    params: ServiceListParams,
  ): Promise<{ data: ServiceWithChildren[]; total: number }> {
    const where = this.buildWhere(params);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.service.findMany({
        where,
        orderBy: this.buildOrderBy(params.sort),
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
        include: childrenInclude,
      }),
      this.prisma.service.count({ where }),
    ]);
    return { data, total };
  }

  findBySlug(slug: string, publishedOnly = false): Promise<ServiceWithChildren | null> {
    return this.prisma.service.findFirst({
      where: { slug, ...(publishedOnly ? { status: ContentStatus.PUBLISHED } : {}) },
      include: childrenInclude,
    });
  }

  findById(id: string): Promise<ServiceWithChildren | null> {
    return this.prisma.service.findUnique({ where: { id }, include: childrenInclude });
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const found = await this.prisma.service.findFirst({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    return found !== null;
  }

  create(data: Prisma.ServiceCreateInput): Promise<Service> {
    return this.prisma.service.create({ data });
  }

  update(id: string, data: Prisma.ServiceUpdateInput): Promise<Service> {
    return this.prisma.service.update({ where: { id }, data });
  }

  delete(id: string): Promise<Service> {
    return this.prisma.service.delete({ where: { id } });
  }

  bulkUpdateStatus(ids: string[], status: ContentStatus): Promise<Prisma.BatchPayload> {
    return this.prisma.service.updateMany({ where: { id: { in: ids } }, data: { status } });
  }

  bulkDelete(ids: string[]): Promise<Prisma.BatchPayload> {
    return this.prisma.service.deleteMany({ where: { id: { in: ids } } });
  }

  // ── Sub-services ─────────────────────────────────────────────────────────────

  findSubBySlugs(
    serviceSlug: string,
    subSlug: string,
    publishedOnly = false,
  ): Promise<(SubService & { service: Service }) | null> {
    return this.prisma.subService.findFirst({
      where: {
        slug: subSlug,
        service: {
          slug: serviceSlug,
          ...(publishedOnly ? { status: ContentStatus.PUBLISHED } : {}),
        },
      },
      include: { service: true },
    });
  }

  findSubById(id: string): Promise<SubService | null> {
    return this.prisma.subService.findUnique({ where: { id } });
  }

  async subSlugExists(serviceId: string, slug: string, excludeId?: string): Promise<boolean> {
    const found = await this.prisma.subService.findFirst({
      where: { serviceId, slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    return found !== null;
  }

  createSub(data: Prisma.SubServiceUncheckedCreateInput): Promise<SubService> {
    return this.prisma.subService.create({ data });
  }

  updateSub(id: string, data: Prisma.SubServiceUpdateInput): Promise<SubService> {
    return this.prisma.subService.update({ where: { id }, data });
  }

  deleteSub(id: string): Promise<SubService> {
    return this.prisma.subService.delete({ where: { id } });
  }
}
