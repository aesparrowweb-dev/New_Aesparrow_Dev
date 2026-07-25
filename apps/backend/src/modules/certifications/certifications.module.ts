import { Module } from '@nestjs/common';
import { Certification } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { SimpleContentService, CrudDelegate } from '../../common/crud/simple-content.service';
import {
  CertificationsController,
  AdminCertificationsController,
  CERTIFICATIONS_SERVICE,
} from './certifications.controller';

@Module({
  controllers: [CertificationsController, AdminCertificationsController],
  providers: [
    {
      provide: CERTIFICATIONS_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<Certification>(
          prisma.certification as unknown as CrudDelegate<Certification>,
          redis,
          audit,
          {
            entity: 'Certification',
            cachePrefix: 'certification:',
            searchFields: ['title', 'description', 'issuer'],
            hasStatus: true,
            hasDisplayOrder: true,
          },
        ),
    },
  ],
})
export class CertificationsModule {}
