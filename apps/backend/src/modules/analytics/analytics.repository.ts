import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface CountByKey {
  key: string;
  count: number;
}

@Injectable()
export class AnalyticsRepository {
  constructor(private readonly prisma: PrismaService) {}

  recordPageView(data: Prisma.PageViewCreateInput): Promise<{ id: string }> {
    return this.prisma.pageView.create({ data, select: { id: true } });
  }

  recordEvent(data: Prisma.AnalyticsEventCreateInput): Promise<{ id: string }> {
    return this.prisma.analyticsEvent.create({ data, select: { id: true } });
  }

  /** Distinct sessions seen since `since` — our "active users" metric. */
  async activeUsers(since: Date): Promise<number> {
    const rows = await this.prisma.pageView.findMany({
      where: { createdAt: { gte: since } },
      distinct: ['sessionId'],
      select: { sessionId: true },
    });
    return rows.length;
  }

  totalViews(since: Date): Promise<number> {
    return this.prisma.pageView.count({ where: { createdAt: { gte: since } } });
  }

  async uniqueVisitors(since: Date): Promise<number> {
    const rows = await this.prisma.pageView.findMany({
      where: { createdAt: { gte: since } },
      distinct: ['sessionId'],
      select: { sessionId: true },
    });
    return rows.length;
  }

  async topPaths(since: Date, limit = 10): Promise<CountByKey[]> {
    const rows = await this.prisma.pageView.groupBy({
      by: ['path'],
      where: { createdAt: { gte: since } },
      _count: { path: true },
      orderBy: { _count: { path: 'desc' } },
      take: limit,
    });
    return rows.map((r) => ({ key: r.path, count: r._count.path }));
  }

  async topReferrers(since: Date, limit = 10): Promise<CountByKey[]> {
    const rows = await this.prisma.pageView.groupBy({
      by: ['referrer'],
      where: { createdAt: { gte: since }, referrer: { not: null } },
      _count: { referrer: true },
      orderBy: { _count: { referrer: 'desc' } },
      take: limit,
    });
    return rows.map((r) => ({ key: r.referrer ?? 'direct', count: r._count.referrer }));
  }

  async deviceBreakdown(since: Date): Promise<CountByKey[]> {
    const rows = await this.prisma.pageView.groupBy({
      by: ['device'],
      where: { createdAt: { gte: since } },
      _count: { device: true },
    });
    return rows.map((r) => ({ key: r.device ?? 'unknown', count: r._count.device }));
  }

  /** SEO health: counts of published content missing meta title/description. */
  async seoHealth(): Promise<{
    blogs: { total: number; missingMeta: number };
    services: { total: number; missingMeta: number };
    industryPages: { total: number };
  }> {
    const published = { status: 'PUBLISHED' as const };
    const [
      blogTotal,
      blogMissing,
      serviceTotal,
      serviceMissing,
      industryTotal,
    ] = await this.prisma.$transaction([
      this.prisma.blog.count({ where: published }),
      this.prisma.blog.count({
        where: { ...published, OR: [{ metaTitle: null }, { metaDescription: null }] },
      }),
      this.prisma.service.count({ where: published }),
      this.prisma.service.count({
        where: { ...published, OR: [{ metaTitle: null }, { metaDescription: null }] },
      }),
      this.prisma.industryPage.count({ where: published }),
    ]);
    return {
      blogs: { total: blogTotal, missingMeta: blogMissing },
      services: { total: serviceTotal, missingMeta: serviceMissing },
      industryPages: { total: industryTotal },
    };
  }
}
