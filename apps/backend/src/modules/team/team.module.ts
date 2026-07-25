import { Module } from '@nestjs/common';
import { TeamMember } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { RedisService } from '../../redis/redis.service';
import { AuditService } from '../audit/audit.service';
import { SimpleContentService, CrudDelegate } from '../../common/crud/simple-content.service';
import { TeamController, AdminTeamController, TEAM_SERVICE } from './team.controller';

@Module({
  controllers: [TeamController, AdminTeamController],
  providers: [
    {
      provide: TEAM_SERVICE,
      inject: [PrismaService, RedisService, AuditService],
      useFactory: (prisma: PrismaService, redis: RedisService, audit: AuditService) =>
        new SimpleContentService<TeamMember>(
          prisma.teamMember as unknown as CrudDelegate<TeamMember>,
          redis,
          audit,
          { entity: 'TeamMember', cachePrefix: 'team:', searchFields: ['name', 'role'], hasStatus: true, hasDisplayOrder: true },
        ),
    },
  ],
})
export class TeamModule {}
