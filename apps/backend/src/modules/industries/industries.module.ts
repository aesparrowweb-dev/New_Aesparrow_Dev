import { Module } from '@nestjs/common';
import { IndustriesController, AdminIndustriesController } from './industries.controller';
import { IndustriesService } from './industries.service';
import { IndustriesRepository } from './industries.repository';

@Module({
  controllers: [IndustriesController, AdminIndustriesController],
  providers: [IndustriesService, IndustriesRepository],
  exports: [IndustriesService],
})
export class IndustriesModule {}
