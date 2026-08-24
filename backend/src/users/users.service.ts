import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { DeepPartial, Repository } from 'typeorm';
import { CustomerProfile } from './entities/customer-profile.entity';
import { SellerProfile } from './entities/seller-profile.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(CustomerProfile)
    private readonly customerProfileRepository: Repository<CustomerProfile>,
    @InjectRepository(SellerProfile)
    private readonly sellerProfileRepository: Repository<SellerProfile>,
  ) {}

  async create(data: any) {
    const user = this.userRepository.create({
      email: data.email,
      password: data.password,
      role: data.role,
      mobileNumber: data.mobileNumber,
    });
    await this.userRepository.save(user);
    if (data.role === 'vendor' || data.role === 'seller') {
      const sellerProfile = this.sellerProfileRepository.create({
        userId: user.id,
        mobileNumber: data.mobileNumber || '',
        businessName: data.businessName || '',
        gstin: data.gstin || '',
        pancard: data.pancard || '',
        businessType: data.businessType || '',
        businessDescription: data.businessDescription || '',
        businessLogoUrl: data.businessLogoUrl || '',
      });
      await this.sellerProfileRepository.save(sellerProfile);
    } else {
      const customerProfile = this.customerProfileRepository.create({
        userId: user.id,
        firstName: data.firstName || null,
        lastName: data.lastName || null,
        profilePictureUrl: data.profilePictureUrl || null,
        dateOfBirth: data.dateOfBirth || null,
        gender: data.gender || null,
      });
      await this.customerProfileRepository.save(customerProfile);
    }
    return this.findOne(user.id);
  }

  async findAll(query: any) {
    const { page = 1, limit = 10, search, role } = query;
    const skip = (page - 1) * limit;
    const queryBuilder = this.userRepository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.customerProfile', 'customerProfile')
      .leftJoinAndSelect('user.sellerProfile', 'sellerProfile')
      .orderBy('user.createdAt', 'DESC')
      .skip(skip)
      .take(limit);

    if (role) {
      queryBuilder.andWhere('user.role = :role', { role });
    }
    if (search) {
      queryBuilder.andWhere(
        '(user.email ILIKE :search OR customerProfile.firstName ILIKE :search OR sellerProfile.businessName ILIKE :search)',
        { search: `%${search}%` },
      );
    }

    const [users, total] = await queryBuilder.getManyAndCount();
    return {
      data: users,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: { customerProfile: true, sellerProfile: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async findOneByEmail(email: string) {
    return await this.userRepository.findOne({
      where: { email },
      relations: { customerProfile: true, sellerProfile: true },
    });
  }

  async updateCustomerProfile(userId: string, data: any) {
    const user = await this.findOne(userId);
    let profile = user.customerProfile;
    if (!profile) {
      profile = this.customerProfileRepository.create({ userId });
    }
    Object.assign(profile, data);
    await this.customerProfileRepository.save(profile);
    return this.findOne(userId);
  }

  async updateSellerProfile(userId: string, data: any) {
    const user = await this.findOne(userId);
    let profile = user.sellerProfile;
    if (!profile) {
      profile = this.sellerProfileRepository.create({ userId });
    }
    Object.assign(profile, data);
    await this.sellerProfileRepository.save(profile);
    return this.findOne(userId);
  }

  async update(id: string, data: DeepPartial<User>) {
    const user = await this.findOne(id);
    const merged = this.userRepository.merge(user, data);
    return await this.userRepository.save(merged);
  }

  async remove(id: string) {
    await this.userRepository.delete(id);
    return { message: 'User deleted successfully' };
  }

  async updateLastLogin(id: string, time: Date) {
    return await this.userRepository.update(id, { lastLoginAt: time });
  }
}
