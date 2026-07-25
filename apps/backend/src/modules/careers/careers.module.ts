import { Module } from '@nestjs/common';
import { CareersController, AdminCareersController } from './careers.controller';
import { CareersService } from './careers.service';
import { MediaModule } from '../media/media.module';

@Module({
  imports: [MediaModule], // for CV upload via MediaService
  controllers: [CareersController, AdminCareersController],
  providers: [CareersService],
  exports: [CareersService],
})
export class CareersModule {}
