import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Get,
  Req,
  UseGuards,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { AuthService } from './services/auth.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Public } from '../common/decorators/public.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @Public()
  async register(@Body() body: any) {
    return this.authService.register(body);
  }

  @Post('send-otp')
  @HttpCode(HttpStatus.OK)
  @Public()
  async sendOtp(@Body() body: { email: string }) {
    return this.authService.sendOtp(body.email);
  }

  @Post('login')  
  @HttpCode(HttpStatus.OK)
  @Public()
  async login(
    @Body() body: any,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.login(body.email, body.password, body.otp, response);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  @Public()
  async logout(@Res({ passthrough: true }) response: Response) {
    return this.authService.logout(response);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@Req() req: any) {
    return req.user;
  }
}