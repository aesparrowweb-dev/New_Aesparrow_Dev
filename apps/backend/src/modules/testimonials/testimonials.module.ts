import { Module } from '@nestjs/common';
import { Testimonial } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import {
  SimpleContentService,
  CrudDelegate,
} from '../../common/crud/simple-content.service';
import {
  TestimonialsController,
  AdminTestimonialsController,
  TESTIMONIALS_SERVICE,
} from './testimonials.controller';

@Module({
  controllers: [TestimonialsController, AdminTestimonialsController],
  providers: [
    {
      provide: TESTIMONIALS_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<Testimonial>(
          prisma.testimonial as unknown as CrudDelegate<Testimonial>,
          redis,
          audit,
          {
            entity: 'Testimonial',
            cachePrefix: 'testimonial:',
            searchFields: ['name', 'company', 'quote'],
            hasStatus: true,
            hasDisplayOrder: true,
          },
        ),
    },
  ],
})
export class TestimonialsModule {}
