import { Module } from '@nestjs/common';
import { NewsController, AdminNewsController } from './news.controller';
import { NewsService } from './news.service';

@Module({
  controllers: [NewsController, AdminNewsController],
  providers: [NewsService],
  exports: [NewsService],
})
export class NewsModule {}
