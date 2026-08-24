import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Address } from './entities/address.entity';
import { Pincode } from './entities/pincode.entity';

@Injectable()
export class AddressesService {
  constructor(
    @InjectRepository(Address)
    private readonly addressRepository: Repository<Address>,
    @InjectRepository(Pincode)
    private readonly pincodeRepository: Repository<Pincode>,
  ) {}

  async create(userId: string, data: any) {
    if (data.isDefault) {
      await this.addressRepository.update({ userId }, { isDefault: false });
    }
    const address = this.addressRepository.create({ ...data, userId });
    return await this.addressRepository.save(address);
  }

  async findAll(userId: string) {
    return await this.addressRepository.find({
      where: { userId },
      order: { isDefault: 'DESC', createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const address = await this.addressRepository.findOne({ where: { id } });
    if (!address) throw new NotFoundException('Address not found');
    return address;
  }

  async update(id: string, userId: string, data: any) {
    const address = await this.findOne(id);
    if (data.isDefault) {
      await this.addressRepository.update({ userId }, { isDefault: false });
    }
    Object.assign(address, data);
    return await this.addressRepository.save(address);
  }

  async remove(id: string) {
    await this.addressRepository.delete(id);
    return { success: true };
  }

  async checkPincode(code: string) {
    const pincode = await this.pincodeRepository.findOne({ where: { pincode: code } });
    if (!pincode) {
      return { pincode: code, isServiceable: true };
    }
    return { pincode: code, isServiceable: pincode.isServiceable };
  }

  async addPincode(data: any) {
    const existing = await this.pincodeRepository.findOne({ where: { pincode: data.pincode } });
    if (existing) {
      existing.isServiceable = data.isServiceable;
      return await this.pincodeRepository.save(existing);
    }
    const pin = this.pincodeRepository.create(data);
    return await this.pincodeRepository.save(pin);
  }

  async listPincodes() {
    return await this.pincodeRepository.find();
  }
}
