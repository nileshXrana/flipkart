import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import type { Response } from 'express';
import { TokenService } from '../../token/token.service';
import { UsersService } from '../../users/users.service';
import { CookieService } from './cookie.service';
import { OtpChallenge } from '../entities/otp-challenge.entity';
import * as nodemailer from 'nodemailer';

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UsersService,
    private readonly tokenService: TokenService,
    private readonly cookiesService: CookieService,
    @InjectRepository(OtpChallenge)
    private readonly otpChallengeRepository: Repository<OtpChallenge>,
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
      role: 'customer',
    });
    return user;
  }

  async sendOtp(email: string) {
    const cleanEmail = email.toLowerCase().trim();
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpHash = await bcrypt.hash(otp, 12);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await this.otpChallengeRepository.update(
      { email: cleanEmail, used: false },
      { used: true }
    );

    const challenge = this.otpChallengeRepository.create({
      email: cleanEmail,
      otpHash,
      expiresAt,
      used: false,
      attempts: 0,
    });
    await this.otpChallengeRepository.save(challenge);

    console.log(`Generated OTP for ${cleanEmail}: ${otp}`);

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: parseInt(process.env.SMTP_PORT || '587', 10),
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    try {
      await transporter.sendMail({
        from: `"Flipkart" <${process.env.SMTP_USER}>`,
        to: cleanEmail,
        subject: 'Your OTP for Flipkart Login',
        text: `Your OTP for login is ${otp}. It is valid for 10 minutes.`,
        html: `<p>Your OTP for login is <b>${otp}</b>. It is valid for 10 minutes.</p>`,
      });
    } catch (error) {
      console.error('Failed to send email via SMTP:', error);
    }

    return { success: true, message: 'OTP sent successfully' };
  }

  async login(email: string, password?: string, otp?: string, response?: Response) {
    const cleanEmail = email.toLowerCase().trim();

    if (otp) {
      const challenge = await this.otpChallengeRepository.findOne({
        where: { email: cleanEmail, used: false },
        order: { createdAt: 'DESC' },
      });

      if (!challenge) {
        throw new UnauthorizedException('OTP not sent or expired');
      }

      if (challenge.expiresAt < new Date()) {
        throw new UnauthorizedException('OTP has expired');
      }

      if (challenge.attempts >= 5) {
        throw new UnauthorizedException('Too many incorrect OTP attempts');
      }

      const otpMatches = await bcrypt.compare(otp, challenge.otpHash);
      if (!otpMatches) {
        challenge.attempts += 1;
        await this.otpChallengeRepository.save(challenge);
        throw new UnauthorizedException('Invalid OTP');
      }

      challenge.used = true;
      await this.otpChallengeRepository.save(challenge);

      let user = await this.userService.findOneByEmail(cleanEmail);
      if (!user) {
        user = await this.userService.create({
          email: cleanEmail,
          role: 'customer',
        });
      }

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
      if (response) {
        this.cookiesService.setAuthCookies(response, accessToken);
      }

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
    } else {
      const user = await this.userService.findOneByEmail(cleanEmail);
      if (!user) throw new UnauthorizedException('Invalid credentials');

      if (user.role === 'customer') {
        throw new UnauthorizedException('Customers must login via OTP');
      }

      if (!user.password) throw new UnauthorizedException('Invalid credentials');

      const passwordMatches = await bcrypt.compare(password!, user.password);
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
      if (response) {
        this.cookiesService.setAuthCookies(response, accessToken);
      }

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
