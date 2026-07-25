import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ActorContext } from '../../common/types/actor-context';
import { LeadsService } from './leads.service';
import { CreateLeadDto, QueryLeadDto, UpdateLeadStatusDto } from './dto/lead.dto';

const P = PermissionSubject.LEAD;
const actor = (req: Request, uid?: string): ActorContext => ({
  userId: uid ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

@ApiTags('Leads')
@Controller('leads')
export class LeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Public()
  @Throttle({ default: { limit: 5, ttl: 60_000 } }) // anti-spam on the public form
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Submit the contact form (public, throttled, CAPTCHA-gated)' })
  submit(@Body() dto: CreateLeadDto, @Req() req: Request) {
    return this.leads.submit(dto, actor(req));
  }
}

@ApiTags('Admin · Leads')
@Controller('admin/leads')
export class AdminLeadsController {
  constructor(private readonly leads: LeadsService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  list(@Query() query: QueryLeadDto) {
    return this.leads.list(query);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  get(@Param('id') id: string) {
    return this.leads.get(id);
  }

  @Patch(':id/status')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  setStatus(@Param('id') id: string, @Body() dto: UpdateLeadStatusDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.leads.setStatus(id, dto.status, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.leads.remove(id, actor(req, uid));
  }
}
