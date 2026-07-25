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
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength } from 'class-validator';
import type { Request } from 'express';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { ActorContext } from '../../common/types/actor-context';
import { MediaService } from './media.service';

const P = PermissionSubject.MEDIA;
const actor = (req: Request, userId?: string): ActorContext => ({
  userId: userId ?? null,
  ip: req.ip ?? null,
  userAgent: req.headers['user-agent'] ?? null,
});

class UploadMetaDto {
  @IsOptional()
  @IsString()
  @MaxLength(150)
  alt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  folder?: string;
}

class UpdateAltDto {
  @IsString()
  @MaxLength(150)
  alt!: string;
}

interface UploadedMulterFile {
  originalname: string;
  mimetype: string;
  buffer: Buffer;
  size: number;
}

@ApiTags('Admin · Media')
@Controller('admin/media')
export class MediaController {
  constructor(private readonly media: MediaService) {}

  @Get()
  @RequirePermissions({ action: PermissionAction.READ, subject: P })
  list(
    @Query('page') page?: string,
    @Query('pageSize') pageSize?: string,
    @Query('folder') folder?: string,
  ) {
    return this.media.list(Number(page) || 1, Number(pageSize) || 24, folder);
  }

  @Post('upload')
  @RequirePermissions({ action: PermissionAction.CREATE, subject: P })
  @ApiConsumes('multipart/form-data')
  @ApiOperation({ summary: 'Upload an image/document (type + size validated)' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
        alt: { type: 'string' },
        folder: { type: 'string' },
      },
    },
  })
  @UseInterceptors(FileInterceptor('file'))
  upload(
    @UploadedFile() file: UploadedMulterFile,
    @Body() meta: UploadMetaDto,
    @Req() req: Request,
    @CurrentUser('id') uid: string,
  ) {
    return this.media.upload(
      {
        originalName: file.originalname,
        mimeType: file.mimetype,
        buffer: file.buffer,
        size: file.size,
        alt: meta.alt,
        folder: meta.folder,
      },
      actor(req, uid),
    );
  }

  @Patch(':id')
  @RequirePermissions({ action: PermissionAction.UPDATE, subject: P })
  updateAlt(@Param('id') id: string, @Body() dto: UpdateAltDto, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.media.updateAlt(id, dto.alt, actor(req, uid));
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @RequirePermissions({ action: PermissionAction.DELETE, subject: P })
  remove(@Param('id') id: string, @Req() req: Request, @CurrentUser('id') uid: string) {
    return this.media.remove(id, actor(req, uid));
  }
}
