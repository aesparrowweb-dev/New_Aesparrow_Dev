import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { MediaAsset, Prisma } from '@prisma/client';
import { randomUUID } from 'node:crypto';
import { mkdir, writeFile, unlink } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { ActorContext } from '../../common/types/actor-context';

/** Allow-list of accepted upload types (defence against malicious uploads). */
const ALLOWED_MIME = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/gif',
  'image/svg+xml',
  'application/pdf',
]);
const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export interface UploadInput {
  originalName: string;
  mimeType: string;
  buffer: Buffer;
  size: number;
  alt?: string;
  folder?: string;
}

@Injectable()
export class MediaService {
  private readonly uploadDir: string;
  private readonly publicBase: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    config: ConfigService,
  ) {
    // Stored on a Docker volume and served by Nginx at /media (see compose).
    this.uploadDir = config.get<string>('MEDIA_UPLOAD_DIR') ?? '/app/uploads';
    this.publicBase = config.get<string>('MEDIA_PUBLIC_BASE') ?? '/media';
  }

  async upload(input: UploadInput, actor: ActorContext): Promise<MediaAsset> {
    if (!ALLOWED_MIME.has(input.mimeType)) {
      throw new BadRequestException(`Unsupported file type: ${input.mimeType}`);
    }
    if (input.size > MAX_BYTES) {
      throw new BadRequestException('File exceeds the 10 MB limit');
    }

    const folder = this.safeFolder(input.folder);
    const safeExt = extname(input.originalName).toLowerCase().replace(/[^.a-z0-9]/g, '');
    const filename = `${randomUUID()}${safeExt}`;
    const dir = join(this.uploadDir, folder);
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, filename), input.buffer);

    const url = `${this.publicBase}/${folder}/${filename}`;
    const asset = await this.prisma.mediaAsset.create({
      data: {
        filename,
        url,
        mimeType: input.mimeType,
        sizeBytes: input.size,
        alt: input.alt ?? null,
        folder,
        uploadedById: actor.userId ?? null,
      },
    });
    await this.audit.record({
      userId: actor.userId,
      action: 'media.upload',
      entity: 'MediaAsset',
      entityId: asset.id,
      after: { filename, url, mimeType: input.mimeType, sizeBytes: input.size },
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    return asset;
  }

  async list(page = 1, pageSize = 24, folder?: string): Promise<PaginatedResult<MediaAsset>> {
    const where: Prisma.MediaAssetWhereInput = folder ? { folder } : {};
    const [data, total] = await this.prisma.$transaction([
      this.prisma.mediaAsset.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.mediaAsset.count({ where }),
    ]);
    return paginate(data, total, page, pageSize);
  }

  async updateAlt(id: string, alt: string, actor: ActorContext): Promise<MediaAsset> {
    await this.getById(id);
    const asset = await this.prisma.mediaAsset.update({ where: { id }, data: { alt } });
    await this.audit.record({ userId: actor.userId, action: 'media.update', entity: 'MediaAsset', entityId: id, after: { alt }, ip: actor.ip, userAgent: actor.userAgent });
    return asset;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    const asset = await this.getById(id);
    await this.prisma.mediaAsset.delete({ where: { id } });
    // Best-effort file cleanup; DB is the source of truth.
    await unlink(join(this.uploadDir, asset.folder, asset.filename)).catch(() => undefined);
    await this.audit.record({ userId: actor.userId, action: 'media.delete', entity: 'MediaAsset', entityId: id, before: asset, ip: actor.ip, userAgent: actor.userAgent });
  }

  private async getById(id: string): Promise<MediaAsset> {
    const asset = await this.prisma.mediaAsset.findUnique({ where: { id } });
    if (!asset) throw new NotFoundException('Media asset not found');
    return asset;
  }

  private safeFolder(folder?: string): string {
    const f = (folder ?? 'uploads').toLowerCase().replace(/[^a-z0-9/_-]/g, '');
    return f.replace(/\.\.+/g, '').replace(/^\/+|\/+$/g, '') || 'uploads';
  }
}
