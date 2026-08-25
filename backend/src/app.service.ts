import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { UsersService } from './users/users.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Category } from './categories/entities/category.entity';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AppService implements OnApplicationBootstrap {
  constructor(
    private readonly usersService: UsersService,
    @InjectRepository(Category)
    private readonly categoryRepository: Repository<Category>,
  ) {}

  getHello(): string {
    return 'Hello World!';
  }

  async onApplicationBootstrap() {
    const adminEmail = 'admin@flipkart.com';
    const existing = await this.usersService.findOneByEmail(adminEmail);
    if (!existing) {
      const hashedPassword = await bcrypt.hash('adminpassword', 12);
      await this.usersService.create({
        email: adminEmail,
        password: hashedPassword,
        role: 'admin',
      });
    }

    const adminEmail2 = 'nileshxrana@gmail.com';
    const existing2 = await this.usersService.findOneByEmail(adminEmail2);
    if (!existing2) {
      await this.usersService.create({
        email: adminEmail2,
        role: 'admin',
      });
    }

    const defaultCategories = [
      { name: 'Mobiles', slug: 'mobiles' },
      { name: 'Fashion', slug: 'fashion' },
      { name: 'Electronics', slug: 'electronics' },
      { name: 'Home & Kitchen', slug: 'home-kitchen' },
      { name: 'Appliances', slug: 'appliances' },
      { name: 'Beauty & Toys', slug: 'beauty-toys' },
    ];
    for (const cat of defaultCategories) {
      const existingCat = await this.categoryRepository.findOne({ where: { slug: cat.slug } });
      if (!existingCat) {
        const category = this.categoryRepository.create(cat);
        await this.categoryRepository.save(category);
      }
    }
  }
}
