import { Module } from '@nestjs/common';
import { LeadsController, AdminLeadsController } from './leads.controller';
import { LeadsService } from './leads.service';
import { CaptchaService } from '../../common/security/captcha.service';

@Module({
  controllers: [LeadsController, AdminLeadsController],
  providers: [LeadsService, CaptchaService],
  exports: [LeadsService],
})
export class LeadsModule {}
