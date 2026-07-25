import { Global, Module } from '@nestjs/common';
import { OdooService } from './odoo.service';
import { MetaCapiService } from './meta-capi.service';
import { GoogleConversionService } from './google-conversion.service';
import { WebhookService } from './webhook.service';
import { ConversionService } from './conversion.service';
import { IntegrationsController } from './integrations.controller';

/**
 * Global so any module (leads, newsletter, careers, …) can inject
 * ConversionService without importing this module explicitly.
 */
@Global()
@Module({
  controllers: [IntegrationsController],
  providers: [OdooService, MetaCapiService, GoogleConversionService, WebhookService, ConversionService],
  exports: [ConversionService, OdooService],
})
export class IntegrationsModule {}
