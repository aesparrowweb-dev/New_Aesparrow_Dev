import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Inject,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { TeamMember } from '@prisma/client';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ContentQueryDto } from '../../common/dto/content-query.dto';
import { BulkActionDto } from '../../common/dto/bulk-action.dto';
import { ActorContext } from '../../common/types/actor-context';
import { SimpleContentService } from '../../common/crud/simple-content.service';
import { CreateTeamMemberDto, UpdateTeamMemberDto } from './dto';

/** DI token defined here (not in the module) to avoid a module↔controller import cycle. */
export const TEAM_SERVICE = Symbol('TEAM_SERVICE');

const P = PermissionSubject.TEAM_MEMBER;
const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

@ApiTags('Team')
@Controller('team')
export class TeamController {
  constructor(@Inject(TEAM_SERVICE) private readonly svc: SimpleContentService<TeamMember>) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'List published team members (public, cached)' })
  list(@Query() q: ContentQueryDto) {
    return this.svc.listPublic(q);
  }
}

@ApiTags('Admin · Team')
@Controller('admin/team')
export class AdminTeamController {
  constructor(@Inject(TEAM_SERVICE) private readonly svc: SimpleContentService<TeamMember>) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  list(@Query() q: ContentQueryDto) {
    return this.svc.list(q);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  get(@Param('id') id: string) {
    return this.svc.get(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  create(@Body() dto: CreateTeamMemberDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.create({ ...dto }, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  update(@Param('id') id: string, @Body() dto: UpdateTeamMemberDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.update(id, { ...dto }, actor(req, uid));
  }

  @Post(':id/publish')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.PUBLISH, subject: P })
  publish(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.setStatus(id, 'PUBLISHED', actor(req, uid));
  }

  @Post(':id/archive')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.ARCHIVE, subject: P })
  archive(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.setStatus(id, 'ARCHIVED', actor(req, uid));
  }

  @Post('bulk')
  @HttpCode(HttpStatus.OK)
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  bulk(@Body() dto: BulkActionDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.bulk(dto.action, dto.ids, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.svc.remove(id, actor(req, uid));
  }
}
