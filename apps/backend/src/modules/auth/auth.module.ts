import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { PasswordService } from './password.service';
import { TokenService } from './token.service';
import { CaptchaService } from '../../common/security/captcha.service';
import { LoginThrottleService } from './login-throttle.service';
import { MfaService } from './mfa.service';
import { UsersModule } from '../users/users.module';

@Module({
  // `global: true` makes JwtService available app-wide — required because the
  // global JwtAuthGuard (registered as APP_GUARD in AppModule) injects it. The
  // guard/TokenService pass secrets explicitly, so an empty register() is fine.
  imports: [UsersModule, JwtModule.register({ global: true })],
  controllers: [AuthController],
  providers: [AuthService, PasswordService, TokenService, CaptchaService, LoginThrottleService, MfaService],
  exports: [AuthService, JwtModule],
})
export class AuthModule {}
