import { Injectable } from '@nestjs/common';
import { AnalyticsRepository, CountByKey } from './analytics.repository';
import { TrackPageViewDto, TrackEventDto } from './dto/track.dto';

export interface AnalyticsSummary {
  activeUsers: number; // distinct sessions in the last 5 minutes
  range: { from: string; to: string; days: number };
  totals: { views: number; uniqueVisitors: number };
  topPaths: CountByKey[];
  topReferrers: CountByKey[];
  devices: CountByKey[];
}

@Injectable()
export class AnalyticsService {
  constructor(private readonly repo: AnalyticsRepository) {}

  async trackPageView(dto: TrackPageViewDto): Promise<void> {
    await this.repo.recordPageView({
      path: dto.path.slice(0, 2048),
      sessionId: dto.sessionId,
      referrer: dto.referrer ?? null,
      device: dto.device ?? null,
    });
  }

  async trackEvent(dto: TrackEventDto): Promise<void> {
    await this.repo.recordEvent({
      name: dto.name,
      path: dto.path ?? null,
      sessionId: dto.sessionId ?? null,
      props: (dto.props ?? undefined) as object | undefined,
    });
  }

  async summary(days = 7): Promise<AnalyticsSummary> {
    const to = new Date();
    const from = new Date(to.getTime() - days * 24 * 60 * 60 * 1000);
    const activeSince = new Date(to.getTime() - 5 * 60 * 1000);

    const [activeUsers, views, uniqueVisitors, topPaths, topReferrers, devices] = await Promise.all([
      this.repo.activeUsers(activeSince),
      this.repo.totalViews(from),
      this.repo.uniqueVisitors(from),
      this.repo.topPaths(from),
      this.repo.topReferrers(from),
      this.repo.deviceBreakdown(from),
    ]);

    return {
      activeUsers,
      range: { from: from.toISOString(), to: to.toISOString(), days },
      totals: { views, uniqueVisitors },
      topPaths,
      topReferrers,
      devices,
    };
  }

  seoHealth() {
    return this.repo.seoHealth();
  }
}
