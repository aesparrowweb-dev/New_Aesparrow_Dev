import { Module } from '@nestjs/common';
import { AboutSection, WhyChoose } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { SimpleContentService, CrudDelegate } from '../../common/crud/simple-content.service';
import {
  AboutSectionsController,
  AdminAboutSectionsController,
  WhyChooseController,
  AdminWhyChooseController,
  ABOUT_SECTION_SERVICE,
  WHY_CHOOSE_SERVICE,
} from './about-content.controllers';

@Module({
  controllers: [
    AboutSectionsController,
    AdminAboutSectionsController,
    WhyChooseController,
    AdminWhyChooseController,
  ],
  providers: [
    {
      provide: ABOUT_SECTION_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<AboutSection>(
          prisma.aboutSection as unknown as CrudDelegate<AboutSection>,
          redis,
          audit,
          { entity: 'AboutSection', cachePrefix: 'about_section:', searchFields: ['heading'], hasStatus: true, hasDisplayOrder: false },
        ),
    },
    {
      provide: WHY_CHOOSE_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<WhyChoose>(
          prisma.whyChoose as unknown as CrudDelegate<WhyChoose>,
          redis,
          audit,
          { entity: 'WhyChoose', cachePrefix: 'why_choose:', searchFields: ['title', 'description'], hasStatus: true, hasDisplayOrder: true },
        ),
    },
  ],
})
export class AboutContentModule {}
