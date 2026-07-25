import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { validateEnv } from './config/env.validation';
import { PrismaModule } from './prisma/prisma.module';
import { RedisModule } from './redis/redis.module';
import { MailModule } from './mail/mail.module';
import { AuditModule } from './modules/audit/audit.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { BlogModule } from './modules/blog/blog.module';
import { ServicesModule } from './modules/services/services.module';
import { IndustriesModule } from './modules/industries/industries.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { MenusModule } from './modules/menus/menus.module';
import { SiteSettingsModule } from './modules/site-settings/site-settings.module';
import { MediaModule } from './modules/media/media.module';
import { TestimonialsModule } from './modules/testimonials/testimonials.module';
import { ClientsModule } from './modules/clients/clients.module';
import { CertificationsModule } from './modules/certifications/certifications.module';
import { LeadsModule } from './modules/leads/leads.module';
import { NewsletterModule } from './modules/newsletter/newsletter.module';
import { HomeContentModule } from './modules/home-content/home-content.module';
import { AboutContentModule } from './modules/about-content/about-content.module';
import { FaqsModule } from './modules/faqs/faqs.module';
import { TeamModule } from './modules/team/team.module';
import { CaseStudiesModule } from './modules/case-studies/case-studies.module';
import { NewsModule } from './modules/news/news.module';
import { CareersModule } from './modules/careers/careers.module';
import { UsersAdminModule } from './modules/users-admin/users-admin.module';
import { OfferingsModule } from './modules/offerings/offerings.module';
import { BannersModule } from './modules/banners/banners.module';
import { IntegrationsModule } from './modules/integrations/integrations.module';
import { RedirectsModule } from './modules/redirects/redirects.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { PermissionsGuard } from './common/guards/permissions.guard';
import { HealthController } from './health.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      cache: true,
      validate: validateEnv,
    }),
    ThrottlerModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => [
        {
          ttl: config.getOrThrow<number>('THROTTLE_TTL') * 1000,
          limit: config.getOrThrow<number>('THROTTLE_LIMIT'),
        },
      ],
    }),
    PrismaModule,
    RedisModule,
    MailModule,
    AuditModule,
    UsersModule,
    AuthModule,
    BlogModule,
    ServicesModule,
    IndustriesModule,
    AnalyticsModule,
    MenusModule,
    SiteSettingsModule,
    MediaModule,
    TestimonialsModule,
    ClientsModule,
    CertificationsModule,
    LeadsModule,
    NewsletterModule,
    HomeContentModule,
    AboutContentModule,
    FaqsModule,
    TeamModule,
    CaseStudiesModule,
    NewsModule,
    CareersModule,
    UsersAdminModule,
    OfferingsModule,
    BannersModule,
    IntegrationsModule,
    RedirectsModule,
  ],
  controllers: [HealthController],
  providers: [
    // Order matters: throttle → authenticate → authorize.
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
