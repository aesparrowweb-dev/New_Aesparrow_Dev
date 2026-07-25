import { Module } from '@nestjs/common';
import { Faq } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { SimpleContentService, CrudDelegate } from '../../common/crud/simple-content.service';
import { FaqsController, AdminFaqsController, FAQ_SERVICE } from './faqs.controller';

@Module({
  controllers: [FaqsController, AdminFaqsController],
  providers: [
    {
      provide: FAQ_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<Faq>(
          prisma.faq as unknown as CrudDelegate<Faq>,
          redis,
          audit,
          { entity: 'Faq', cachePrefix: 'faq:', searchFields: ['question', 'answer', 'category'], hasStatus: true, hasDisplayOrder: true },
        ),
    },
  ],
})
export class FaqsModule {}
