import { Module } from '@nestjs/common';
import { HomeService, ProjectStat } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { SimpleContentService, CrudDelegate } from '../../common/crud/simple-content.service';
import {
  HomeServicesController,
  AdminHomeServicesController,
  ProjectStatsController,
  AdminProjectStatsController,
  HOME_SERVICE,
  PROJECT_STAT_SERVICE,
} from './home-content.controllers';

@Module({
  controllers: [
    HomeServicesController,
    AdminHomeServicesController,
    ProjectStatsController,
    AdminProjectStatsController,
  ],
  providers: [
    {
      provide: HOME_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<HomeService>(
          prisma.homeService as unknown as CrudDelegate<HomeService>,
          redis,
          audit,
          { entity: 'HomeService', cachePrefix: 'home_service:', searchFields: ['title', 'description'], hasStatus: true, hasDisplayOrder: true },
        ),
    },
    {
      provide: PROJECT_STAT_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<ProjectStat>(
          prisma.projectStat as unknown as CrudDelegate<ProjectStat>,
          redis,
          audit,
          { entity: 'ProjectStat', cachePrefix: 'project_stat:', searchFields: ['label'], hasStatus: true, hasDisplayOrder: true },
        ),
    },
  ],
})
export class HomeContentModule {}
