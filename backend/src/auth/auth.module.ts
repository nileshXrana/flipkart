import { Module } from '@nestjs/common';
import { TokenModule } from '../token/token.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { CookieService } from './services/cookie.service';

@Module({
  imports: [
    UsersModule,
    TokenModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, CookieService],
  exports: [AuthService],
})
export class AuthModule {}
