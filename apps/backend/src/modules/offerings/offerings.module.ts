import { Module } from '@nestjs/common';
import { AesparrowService, VaptService } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { SimpleContentService, CrudDelegate } from '../../common/crud/simple-content.service';
import {
  VaptServicesController,
  AdminVaptServicesController,
  OfferingsController,
  AdminOfferingsController,
  VAPT_SERVICE,
  OFFERING_SERVICE,
} from './offerings.controllers';

@Module({
  controllers: [
    VaptServicesController,
    AdminVaptServicesController,
    OfferingsController,
    AdminOfferingsController,
  ],
  providers: [
    {
      provide: VAPT_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<VaptService>(
          prisma.vaptService as unknown as CrudDelegate<VaptService>,
          redis,
          audit,
          { entity: 'VaptService', cachePrefix: 'vapt:', searchFields: ['title', 'description'], hasStatus: true, hasDisplayOrder: true },
        ),
    },
    {
      provide: OFFERING_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<AesparrowService>(
          prisma.aesparrowService as unknown as CrudDelegate<AesparrowService>,
          redis,
          audit,
          { entity: 'AesparrowService', cachePrefix: 'offering:', searchFields: ['title', 'description'], hasStatus: false, hasDisplayOrder: true },
        ),
    },
  ],
})
export class OfferingsModule {}
