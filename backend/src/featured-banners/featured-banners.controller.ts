import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { FeaturedBannersService } from './featured-banners.service';
import { FeaturedBannerDto } from './dto/featured-banner.dto';
import { Role, Roles } from 'src/common/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';

@Controller('featured-banners')
export class FeaturedBannersController {
  constructor(private readonly featuredBannerService: FeaturedBannersService) {}

    @Post()
    @Roles(Role.ADMIN)
    async create(@Body() featuredBannerDto: FeaturedBannerDto) {
        const { images, redirectUrl } = featuredBannerDto;
        return this.featuredBannerService.create(images, redirectUrl);
    }

    @Get()
    async getLatestBanners() {
        return this.featuredBannerService.getLatestBanners();
    }

}