import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { PermissionAction, PermissionSubject } from '@aesparrow/types';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { ConversionService } from './conversion.service';

/**
 * Read-only status of the outbound marketing/CRM integrations, for the admin
 * "Integrations" screen. Secrets live in env only and are never returned —
 * this reports which channels are configured and live, not their credentials.
 */
@ApiTags('Admin · Integrations')
@Controller('admin/integrations')
export class IntegrationsController {
  constructor(private readonly conversions: ConversionService) {}

  @Get('status')
  @RequirePermissions({ action: PermissionAction.READ, subject: PermissionSubject.INTEGRATION })
  @ApiOperation({ summary: 'Which outbound integrations are configured and enabled' })
  status() {
    return { integrations: this.conversions.status() };
  }
}
