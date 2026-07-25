import { Injectable } from '@nestjs/common';
import { ContentStatus, Industry, IndustryPage, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface IndustryListParams {
  page: number;
  pageSize: number;
  search?: string;
  status?: ContentStatus;
  publishedOnly?: boolean;
}

@Injectable()
export class IndustriesRepository {
  constructor(private readonly prisma: PrismaService) {}

  // ── Industry cards ───────────────────────────────────────────────────────────

  private cardWhere(p: IndustryListParams): Prisma.IndustryWhereInput {
    const where: Prisma.IndustryWhereInput = {};
    if (p.publishedOnly) where.status = ContentStatus.PUBLISHED;
    else if (p.status) where.status = p.status;
    if (p.search) {
      where.OR = [
        { title: { contains: p.search, mode: 'insensitive' } },
        { description: { contains: p.search, mode: 'insensitive' } },
      ];
    }
    return where;
  }

  async findCards(p: IndustryListParams): Promise<{ data: Industry[]; total: number }> {
    const where = this.cardWhere(p);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.industry.findMany({
        where,
        orderBy: [{ displayOrder: 'asc' }, { title: 'asc' }],
        skip: (p.page - 1) * p.pageSize,
        take: p.pageSize,
      }),
      this.prisma.industry.count({ where }),
    ]);
    return { data, total };
  }

  findCardById(id: string): Promise<Industry | null> {
    return this.prisma.industry.findUnique({ where: { id } });
  }

  createCard(data: Prisma.IndustryCreateInput): Promise<Industry> {
    return this.prisma.industry.create({ data });
  }

  updateCard(id: string, data: Prisma.IndustryUpdateInput): Promise<Industry> {
    return this.prisma.industry.update({ where: { id }, data });
  }

  deleteCard(id: string): Promise<Industry> {
    return this.prisma.industry.delete({ where: { id } });
  }

  bulkCardStatus(ids: string[], status: ContentStatus): Promise<Prisma.BatchPayload> {
    return this.prisma.industry.updateMany({ where: { id: { in: ids } }, data: { status } });
  }

  bulkCardDelete(ids: string[]): Promise<Prisma.BatchPayload> {
    return this.prisma.industry.deleteMany({ where: { id: { in: ids } } });
  }

  // ── Industry pages ───────────────────────────────────────────────────────────

  private pageWhere(p: IndustryListParams): Prisma.IndustryPageWhereInput {
    const where: Prisma.IndustryPageWhereInput = {};
    if (p.publishedOnly) where.status = ContentStatus.PUBLISHED;
    else if (p.status) where.status = p.status;
    if (p.search) where.title = { contains: p.search, mode: 'insensitive' };
    return where;
  }

  async findPages(p: IndustryListParams): Promise<{ data: IndustryPage[]; total: number }> {
    const where = this.pageWhere(p);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.industryPage.findMany({
        where,
        orderBy: { title: 'asc' },
        skip: (p.page - 1) * p.pageSize,
        take: p.pageSize,
      }),
      this.prisma.industryPage.count({ where }),
    ]);
    return { data, total };
  }

  findPageBySlug(slug: string, publishedOnly = false): Promise<IndustryPage | null> {
    return this.prisma.industryPage.findFirst({
      where: { slug, ...(publishedOnly ? { status: ContentStatus.PUBLISHED } : {}) },
    });
  }

  findPageById(id: string): Promise<IndustryPage | null> {
    return this.prisma.industryPage.findUnique({ where: { id } });
  }

  async pageSlugExists(slug: string, excludeId?: string): Promise<boolean> {
    const found = await this.prisma.industryPage.findFirst({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    return found !== null;
  }

  createPage(data: Prisma.IndustryPageCreateInput): Promise<IndustryPage> {
    return this.prisma.industryPage.create({ data });
  }

  updatePage(id: string, data: Prisma.IndustryPageUpdateInput): Promise<IndustryPage> {
    return this.prisma.industryPage.update({ where: { id }, data });
  }

  deletePage(id: string): Promise<IndustryPage> {
    return this.prisma.industryPage.delete({ where: { id } });
  }
}
