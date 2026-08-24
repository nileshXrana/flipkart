import { Injectable } from '@nestjs/common';
import { CookieOptions, Response } from 'express';

@Injectable()
export class CookieService {
  private readonly isProd = process.env.NODE_ENV === 'production';

  private readonly AccessTokenTime = 24 * 60 * 60 * 1000;

  private readonly cookieOptions: CookieOptions = {
    httpOnly: true,
    secure: this.isProd,
    sameSite: this.isProd ? 'none' : 'lax',
  };

  setAuthCookies(
    response: Response,
    accessToken: string,
  ) {
    response.cookie('access_token', accessToken, {
      ...this.cookieOptions,
      maxAge: this.AccessTokenTime,
    });
  }

  clearAuthCookies(response: Response) {
    response.clearCookie('access_token', this.cookieOptions);
  }
}
