import { Module } from '@nestjs/common';
import { TrustedCompany } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { SimpleContentService, CrudDelegate } from '../../common/crud/simple-content.service';
import { ClientsController, AdminClientsController, CLIENTS_SERVICE } from './clients.controller';

@Module({
  controllers: [ClientsController, AdminClientsController],
  providers: [
    {
      provide: CLIENTS_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<TrustedCompany>(
          prisma.trustedCompany as unknown as CrudDelegate<TrustedCompany>,
          redis,
          audit,
          {
            entity: 'TrustedCompany',
            cachePrefix: 'client:',
            searchFields: ['name'],
            hasStatus: true,
            hasDisplayOrder: true,
          },
        ),
    },
  ],
})
export class ClientsModule {}
