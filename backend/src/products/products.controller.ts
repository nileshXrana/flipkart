import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  Req,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import CreateProductDto from './dto/create-product.dto';
import { Public } from '../common/decorators/public.decorator';
import { Role } from 'src/common/decorators/roles.decorator';

@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post()
  create(@Body() Product: CreateProductDto) {
    return this.productsService.create(Product);
  }

  @Get()
  @Public()
  findAll(@Query() query: any) {
    return this.productsService.findAll(query);
  }

  @Get(':id')
  @Public()
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() body: any) {
    return this.productsService.update(id, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  @Post('wishlist')
  addToWishlist(@Body() body: { userId: string; productId: string }) {
    return this.productsService.addToWishlist(body.userId, body.productId);
  }

  @Delete('wishlist/:userId/:productId')
  removeFromWishlist(
    @Param('userId') userId: string,
    @Param('productId') productId: string,
  ) {
    return this.productsService.removeFromWishlist(userId, productId);
  }

  @Get('wishlist/user/:userId')
  getWishlist(@Param('userId') userId: string) {
    return this.productsService.getWishlist(userId);
  }

  @Post(':id/reviews')
  createReview(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    return this.productsService.createReview(id, req.user.id, body);
  }

  @Get(':id/reviews')
  @Public()
  findReviews(@Param('id') id: string) {
    return this.productsService.findReviews(id);
  }
}
