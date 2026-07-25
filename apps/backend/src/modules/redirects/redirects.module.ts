import { Module } from '@nestjs/common';
import { RedirectsController, AdminRedirectsController } from './redirects.controller';
import { RedirectsService } from './redirects.service';

@Module({
  controllers: [RedirectsController, AdminRedirectsController],
  providers: [RedirectsService],
  exports: [RedirectsService],
})
export class RedirectsModule {}
