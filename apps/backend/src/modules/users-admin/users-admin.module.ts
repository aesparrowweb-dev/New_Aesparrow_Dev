import { Module } from '@nestjs/common';
import { UsersAdminController, RolesAdminController } from './users-admin.controller';
import { UsersAdminService } from './users-admin.service';
import { PasswordService } from '../auth/password.service';

@Module({
  controllers: [UsersAdminController, RolesAdminController],
  providers: [UsersAdminService, PasswordService],
})
export class UsersAdminModule {}
