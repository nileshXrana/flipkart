import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TokenModule } from '../token/token.module';
import { UsersModule } from '../users/users.module';
import { AuthController } from './auth.controller';
import { AuthService } from './services/auth.service';
import { CookieService } from './services/cookie.service';
import { OtpChallenge } from './entities/otp-challenge.entity';

@Module({
  imports: [
    UsersModule,
    TokenModule,
    TypeOrmModule.forFeature([OtpChallenge]),
  ],
  controllers: [AuthController],
  providers: [AuthService, CookieService],
  exports: [AuthService],
})
export class AuthModule {}

