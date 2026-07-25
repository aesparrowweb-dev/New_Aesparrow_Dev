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
import { IsBoolean, IsInt, IsOptional, IsString, MaxLength } from 'class-validator';
import type { Request } from 'express';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { PaginationQueryDto } from '../../common/dto/pagination.dto';
import { ActorContext } from '../../common/types/actor-context';
import { RedirectsService } from './redirects.service';

class RedirectQueryDto extends PaginationQueryDto {
  @IsOptional()
  @IsString()
  search?: string;
}

class CreateRedirectDto {
  @IsString()
  @MaxLength(512)
  fromPath!: string;

  @IsString()
  @MaxLength(512)
  toPath!: string;

  @IsOptional()
  @IsInt()
  statusCode?: number;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;
}

class UpdateRedirectDto {
  @IsOptional() @IsString() @MaxLength(512) fromPath?: string;
  @IsOptional() @IsString() @MaxLength(512) toPath?: string;
  @IsOptional() @IsInt() statusCode?: number;
  @IsOptional() @IsBoolean() isActive?: boolean;
  @IsOptional() @IsString() @MaxLength(200) note?: string;
}

const P = PermissionSubject.REDIRECT;
const actor = (req: Request, userId?: string): ActorContext => ({
  userId: userId ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

@ApiTags('Redirects')
@Controller('redirects')
export class RedirectsController {
  constructor(private readonly redirects: RedirectsService) {}

  @Public()
  @Get()
  @ApiOperation({ summary: 'Active redirects (public, consumed by the site middleware)' })
  active() {
    return this.redirects.activeList();
  }
}

@ApiTags('Admin · Redirects')
@Controller('admin/redirects')
export class AdminRedirectsController {
  constructor(private readonly redirects: RedirectsService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  list(@Query() q: RedirectQueryDto) {
    return this.redirects.list(q.page, q.pageSize, q.search);
  }

  @Get(':id')
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  get(@Param('id') id: string) {
    return this.redirects.get(id);
  }

  @Post()
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  create(@Body() dto: CreateRedirectDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.redirects.create(dto, actor(req, uid));
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  update(@Param('id') id: string, @Body() dto: UpdateRedirectDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.redirects.update(id, dto, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.redirects.remove(id, actor(req, uid));
  }
}
