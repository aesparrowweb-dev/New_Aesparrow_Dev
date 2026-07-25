import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { AnalyticsService } from './analytics.service';
import { TrackPageViewDto, TrackEventDto } from './dto/track.dto';

@ApiTags('Analytics')
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Public()
  @Throttle({ default: { limit: 120, ttl: 60_000 } })
  @Post('pageview')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Record a page view (first-party, no PII)' })
  async pageview(@Body() dto: TrackPageViewDto): Promise<void> {
    await this.analytics.trackPageView(dto);
  }

  @Public()
  @Throttle({ default: { limit: 120, ttl: 60_000 } })
  @Post('event')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Record a custom event' })
  async event(@Body() dto: TrackEventDto): Promise<void> {
    await this.analytics.trackEvent(dto);
  }
}

@ApiTags('Admin · Analytics')
@Controller('admin/analytics')
export class AdminAnalyticsController {
  constructor(private readonly analytics: AnalyticsService) {}

  @Get('summary')
  @RequirePermissions({ action: PermissionAction.READ, subject: PermissionSubject.ANALYTICS })
  @ApiOperation({ summary: 'Usage dashboard: active users, top pages, referrers, devices' })
  summary(@Query('days', new ParseIntPipe({ optional: true })) days?: number) {
    return this.analytics.summary(days && days > 0 ? Math.min(days, 90) : 7);
  }

  @Get('seo-health')
  @RequirePermissions({ action: PermissionAction.READ, subject: PermissionSubject.ANALYTICS })
  @ApiOperation({ summary: 'SEO monitoring: published content missing meta tags' })
  seoHealth() {
    return this.analytics.seoHealth();
  }
}
