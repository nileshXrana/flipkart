import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
} from '@nestjs/common';
import { CartService } from './cart.service';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Get('user/:userId')
  findOne(@Param('userId') userId: string) {
    return this.cartService.getOrCreateCart(userId);
  }

  @Post('add')
  addToCart(
    @Body() body: { userId: string; productId: string; quantity: number; unitPrice: number; variantId?: string },
  ) {
    return this.cartService.addToCart(body.userId, body.productId, body.quantity, body.unitPrice, body.variantId);
  }

  @Patch('item/:itemId')
  updateCartItem(
    @Param('itemId') itemId: string,
    @Body() body: { userId: string; quantity: number },
  ) {
    return this.cartService.updateCartItem(body.userId, itemId, body.quantity);
  }

  @Delete('item/:itemId/user/:userId')
  removeCartItem(
    @Param('itemId') itemId: string,
    @Param('userId') userId: string,
  ) {
    return this.cartService.removeCartItem(userId, itemId);
  }

  @Delete('clear/user/:userId')
  clearCart(@Param('userId') userId: string) {
    return this.cartService.clearCart(userId);
  }
}
