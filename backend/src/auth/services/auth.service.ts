import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import type { Response } from 'express';
import { TokenService } from '../../token/token.service';
import { UsersService } from '../../users/users.service';
import { CookieService } from './cookie.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly tokenService: TokenService,
    private readonly cookiesService: CookieService,
  ) {}

  async register(data: any) {
    const existingUser = await this.userService.findOneByEmail(data.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }
    const hashedPassword = await bcrypt.hash(data.password, 12);
    const user = await this.userService.create({
      ...data,
      password: hashedPassword,
    });
    return user;
  }

  async login(email: string, password: string, response: Response) {
    const user = await this.userService.findOneByEmail(email);
    if (!user) throw new UnauthorizedException('Invalid credentials');
    if (!user.password) throw new UnauthorizedException('Invalid credentials');

    const passwordMatches = await bcrypt.compare(password, user.password);
    if (!passwordMatches) throw new UnauthorizedException('Invalid credentials');

    if (user.status === 'disabled' || user.status === 'suspended') {
      throw new UnauthorizedException('Your account is disabled or suspended');
    }

    await this.userService.updateLastLogin(user.id, new Date());
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const accessToken = await this.tokenService.generateAccessToken(payload);
    this.cookiesService.setAuthCookies(response, accessToken);

    return {
      user: {
        id: user.id,
        email: user.email,
        mobileNumber: user.mobileNumber,
        role: user.role,
        customerProfile: user.customerProfile,
        sellerProfile: user.sellerProfile,
      },
      accessToken,
    };
  }

  async validateUser(userId: string) {
    const user = await this.userService.findOne(userId);
    if (!user) throw new UnauthorizedException('User not found');
    return user;
  }

  async logout(response: Response) {
    this.cookiesService.clearAuthCookies(response);
    return { success: true };
  }
}
