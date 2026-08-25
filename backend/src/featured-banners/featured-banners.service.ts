import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {FeaturedBanner} from './entities/featured-banner.entity';

@Injectable()
export class FeaturedBannersService {
  constructor(
    @InjectRepository(FeaturedBanner)
    private readonly featuredBannerRepository: Repository<FeaturedBanner>,
  ) {}

    async create(images: string[], redirectUrl: string) {
        
        const featuredBanners = images.map((imageUrl) => {
            const featuredBanner = new FeaturedBanner();
            featuredBanner.imageUrl = imageUrl;
            featuredBanner.redirectUrl = redirectUrl;
            return featuredBanner;
        });

        return this.featuredBannerRepository.save(featuredBanners);
    }

    async getLatestBanners() {
        
        return this.featuredBannerRepository.find({
            order: {
                createdAt: 'DESC',
            },
            take: 5,
        });
    }


}