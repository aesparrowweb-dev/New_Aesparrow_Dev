import { Module } from '@nestjs/common';
import { MenusController, AdminMenusController } from './menus.controller';
import { MenusService } from './menus.service';

@Module({
  controllers: [MenusController, AdminMenusController],
  providers: [MenusService],
  exports: [MenusService],
})
export class MenusModule {}
