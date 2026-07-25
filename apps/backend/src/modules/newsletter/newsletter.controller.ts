import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Injectable,
  Param,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Transform } from 'class-transformer';
import { IsEmail, IsOptional, IsString, MaxLength } from 'class-validator';
import type { Request } from 'express';
import { Prisma, SubscriberStatus } from '@prisma/client';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { ConversionService } from '../integrations/conversion.service';
import { paginate } from '../../common/dto/pagination.dto';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';

class SubscribeDto {
  @IsEmail()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  @MaxLength(180)
  email!: string;

  @IsOptional()
  @IsString()
  @MaxLength(60)
  source?: string;
}

class EmailOnlyDto {
  @IsEmail()
  @Transform(({ value }) => (typeof value === 'string' ? value.trim().toLowerCase() : value))
  email!: string;
}

@Injectable()
class NewsletterService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly conversions: ConversionService,
  ) {}

  async subscribe(email: string, source?: string): Promise<{ status: SubscriberStatus }> {
    const row = await this.prisma.newsletterSubscriber.upsert({
      where: { email },
      update: { status: SubscriberStatus.SUBSCRIBED, source: source ?? undefined },
      create: { email, source: source ?? null, status: SubscriberStatus.SUBSCRIBED },
      select: { status: true },
    });
    // Report the sign-up to CRM + ad platforms (fail-soft).
    await this.conversions.record({
      type: 'newsletter',
      email,
      source: source ?? 'newsletter',
    });
    return row;
  }

  async unsubscribe(email: string): Promise<void> {
    await this.prisma.newsletterSubscriber.updateMany({
      where: { email },
      data: { status: SubscriberStatus.UNSUBSCRIBED },
    });
  }

  async list(page: number, pageSize: number, status?: SubscriberStatus) {
    const where: Prisma.NewsletterSubscriberWhereInput = status ? { status } : {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.newsletterSubscriber.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.newsletterSubscriber.count({ where }),
    ]);
    return paginate(data, total, page, pageSize);
  }

  async remove(id: string, userId?: string): Promise<void> {
    await this.prisma.newsletterSubscriber.delete({ where: { id } });
    await this.audit.record({ userId, action: 'newsletter.delete', entity: 'NewsletterSubscriber', entityId: id });
  }
}

@ApiTags('Newsletter')
@Controller('newsletter')
export class NewsletterController {
  constructor(private readonly svc: NewsletterService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('subscribe')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Subscribe to the newsletter (public, throttled)' })
  subscribe(@Body() dto: SubscribeDto) {
    return this.svc.subscribe(dto.email, dto.source);
  }

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  @Post('unsubscribe')
  @HttpCode(HttpStatus.NO_CONTENT)
  async unsubscribe(@Body() dto: EmailOnlyDto): Promise<void> {
    await this.svc.unsubscribe(dto.email);
  }
}

@ApiTags('Admin · Newsletter')
@Controller('admin/newsletter')
export class AdminNewsletterController {
  constructor(private readonly svc: NewsletterService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: PermissionSubject.NEWSLETTER })
  list(@Query() q: PaginationQueryDto) {
    return this.svc.list(q.page, q.pageSize);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: PermissionSubject.NEWSLETTER })
  remove(@Param('id') id: string, @CurrentUser('id') uid: string) {
    return this.svc.remove(id, uid);
  }
}

export { NewsletterService };
