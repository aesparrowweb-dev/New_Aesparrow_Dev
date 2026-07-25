import { Module } from '@nestjs/common';
import {
  NewsletterController,
  AdminNewsletterController,
  NewsletterService,
} from './newsletter.controller';

@Module({
  controllers: [NewsletterController, AdminNewsletterController],
  providers: [NewsletterService],
  exports: [NewsletterService],
})
export class NewsletterModule {}
