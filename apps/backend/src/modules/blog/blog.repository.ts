import { Injectable } from '@nestjs/common';
import { Blog, ContentStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface BlogListParams {
  page: number;
  pageSize: number;
  search?: string;
  category?: string;
  status?: ContentStatus;
  sort?: 'newest' | 'oldest' | 'title';
  publishedOnly?: boolean;
}

/** The only place that talks to Prisma for the Blog aggregate. */
@Injectable()
export class BlogRepository {
  constructor(private readonly prisma: PrismaService) {}

  private buildWhere(params: BlogListParams): Prisma.BlogWhereInput {
    const where: Prisma.BlogWhereInput = {};
    if (params.publishedOnly) where.status = ContentStatus.PUBLISHED;
    else if (params.status) where.status = params.status;

    if (params.category) where.category = params.category;

    if (params.search) {
      where.OR = [
        { title: { contains: params.search, mode: 'insensitive' } },
        { description: { contains: params.search, mode: 'insensitive' } },
        { category: { contains: params.search, mode: 'insensitive' } },
      ];
    }
    return where;
  }

  private buildOrderBy(sort?: BlogListParams['sort']): Prisma.BlogOrderByWithRelationInput {
    switch (sort) {
      case 'oldest':
        return { postedDate: 'asc' };
      case 'title':
        return { title: 'asc' };
      case 'newest':
      default:
        return { postedDate: 'desc' };
    }
  }

  async findMany(params: BlogListParams): Promise<{ data: Blog[]; total: number }> {
    const where = this.buildWhere(params);
    const [data, total] = await this.prisma.$transaction([
      this.prisma.blog.findMany({
        where,
        orderBy: this.buildOrderBy(params.sort),
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
      }),
      this.prisma.blog.count({ where }),
    ]);
    return { data, total };
  }

  findBySlug(slug: string, publishedOnly = false): Promise<Blog | null> {
    return this.prisma.blog.findFirst({
      where: { slug, ...(publishedOnly ? { status: ContentStatus.PUBLISHED } : {}) },
    });
  }

  findById(id: string): Promise<Blog | null> {
    return this.prisma.blog.findUnique({ where: { id } });
  }

  async slugExists(slug: string, excludeId?: string): Promise<boolean> {
    const found = await this.prisma.blog.findFirst({
      where: { slug, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    });
    return found !== null;
  }

  create(data: Prisma.BlogCreateInput): Promise<Blog> {
    return this.prisma.blog.create({ data });
  }

  update(id: string, data: Prisma.BlogUpdateInput): Promise<Blog> {
    return this.prisma.blog.update({ where: { id }, data });
  }

  delete(id: string): Promise<Blog> {
    return this.prisma.blog.delete({ where: { id } });
  }

  bulkUpdateStatus(ids: string[], status: ContentStatus): Promise<Prisma.BatchPayload> {
    return this.prisma.blog.updateMany({ where: { id: { in: ids } }, data: { status } });
  }

  bulkDelete(ids: string[]): Promise<Prisma.BatchPayload> {
    return this.prisma.blog.deleteMany({ where: { id: { in: ids } } });
  }
}
