import { BadRequestException, Injectable } from '@nestjs/common';
import { Lead, LeadStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { AuditService } from '../audit/audit.service';
import { MailService } from '../../mail/mail.service';
import { CaptchaService } from '../../common/security/captcha.service';
import { paginate, PaginatedResult } from '../../common/dto/pagination.dto';
import { ActorContext } from '../../common/types/actor-context';
import { ConversionService } from '../integrations/conversion.service';
import { CreateLeadDto, QueryLeadDto } from './dto/lead.dto';

@Injectable()
export class LeadsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly audit: AuditService,
    private readonly captcha: CaptchaService,
    private readonly mail: MailService,
    private readonly conversions: ConversionService,
  ) {}

  /** Public submission. CAPTCHA-gated, throttled at the controller. */
  async submit(dto: CreateLeadDto, ctx: ActorContext): Promise<{ id: string; status: LeadStatus }> {
    const human = await this.captcha.verify(dto.captchaToken, 'contact');
    if (!human) throw new BadRequestException('CAPTCHA verification failed');

    const lead = await this.prisma.lead.create({
      data: {
        name: dto.name,
        email: dto.email,
        phone: dto.phone ?? null,
        countryCode: dto.countryCode ?? null,
        company: dto.company ?? null,
        subject: dto.subject ?? null,
        message: dto.message,
        source: dto.source ?? 'contact_form',
        ip: ctx.ip ?? null,
        userAgent: ctx.userAgent ?? null,
      },
      select: { id: true, status: true },
    });
    await this.audit.record({
      action: 'lead.submit',
      entity: 'Lead',
      entityId: lead.id,
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });
    await this.mail.notifyNewLead({
      name: dto.name,
      email: dto.email,
      subject: dto.subject,
      message: dto.message,
    });
    // Fan out to CRM (Odoo) + ad platforms (Meta CAPI, GA4) + webhooks.
    // Fully fail-soft — never blocks the submission.
    await this.conversions.record({
      type: 'lead',
      email: dto.email,
      name: dto.name,
      phone: dto.phone,
      company: dto.company,
      subject: dto.subject,
      message: dto.message,
      source: 'contact_form',
      eventId: lead.id,
      ip: ctx.ip,
      userAgent: ctx.userAgent,
    });
    return lead;
  }

  async list(query: QueryLeadDto): Promise<PaginatedResult<Lead>> {
    const where: Prisma.LeadWhereInput = {};
    if (query.status) where.status = query.status;
    if (query.search) {
      where.OR = [
        { name: { contains: query.search, mode: 'insensitive' } },
        { email: { contains: query.search, mode: 'insensitive' } },
        { company: { contains: query.search, mode: 'insensitive' } },
      ];
    }
    const [data, total] = await this.prisma.$transaction([
      this.prisma.lead.findMany({
        where,
        orderBy: { createdAt: query.sort === 'oldest' ? 'asc' : 'desc' },
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.lead.count({ where }),
    ]);
    return paginate(data, total, query.page, query.pageSize);
  }

  async get(id: string): Promise<Lead> {
    const lead = await this.prisma.lead.findUnique({ where: { id } });
    if (!lead) throw new BadRequestException('Lead not found');
    return lead;
  }

  async setStatus(id: string, status: LeadStatus, actor: ActorContext): Promise<Lead> {
    const before = await this.get(id);
    const updated = await this.prisma.lead.update({ where: { id }, data: { status } });
    await this.audit.record({
      userId: actor.userId,
      action: 'lead.status',
      entity: 'Lead',
      entityId: id,
      before: { status: before.status },
      after: { status: updated.status },
      ip: actor.ip,
      userAgent: actor.userAgent,
    });
    return updated;
  }

  async remove(id: string, actor: ActorContext): Promise<void> {
    await this.get(id);
    await this.prisma.lead.delete({ where: { id } });
    await this.audit.record({ userId: actor.userId, action: 'lead.delete', entity: 'Lead', entityId: id, ip: actor.ip, userAgent: actor.userAgent });
  }
}
