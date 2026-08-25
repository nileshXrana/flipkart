import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FeaturedBanner } from './entities/featured-banner.entity';
import { FeaturedBannersController } from './featured-banners.controller';
import { FeaturedBannersService } from './featured-banners.service';

@Module({
  imports: [TypeOrmModule.forFeature([FeaturedBanner])],
  controllers: [FeaturedBannersController],
  providers: [FeaturedBannersService],
})
export class FeaturedBannersModule {}
