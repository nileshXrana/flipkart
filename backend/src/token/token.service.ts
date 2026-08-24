import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async generateAccessToken(payload: any): Promise<string> {
    const secret = this.configService.get<string>('JWT_SECRET', 'defaultsecretkey');
    return this.jwtService.signAsync(payload, {
      secret,
      expiresIn: '24h',
    });
  }

  async verifyAccessToken(token: string): Promise<any> {
    try {
      const secret = this.configService.get<string>('JWT_SECRET', 'defaultsecretkey');
      return await this.jwtService.verifyAsync(token, {
        secret,
      });
    } catch {
      throw new UnauthorizedException('Invalid access token');
    }
  }

  decode(token: string): any | null {
    return this.jwtService.decode(token);
  }
}
