import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
} from '@nestjs/common';
import { OrdersService } from './orders.service';

@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  create(@Body() body: any) {
    return this.ordersService.create(body.userId, body);
  }

  @Get()
  findAll() {
    return this.ordersService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  @Get('customer/:customerId')
  findCustomerOrders(@Param('customerId') customerId: string) {
    return this.ordersService.findCustomerOrders(customerId);
  }

  @Get('seller/:sellerId')
  findSellerOrders(@Param('sellerId') sellerId: string) {
    return this.ordersService.findSellerOrders(sellerId);
  }

  @Get('seller/:sellerId/history')
  findSellerHistory(@Param('sellerId') sellerId: string) {
    return this.ordersService.findSellerHistory(sellerId);
  }

  @Patch(':id/status')
  updateOrderStatus(
    @Param('id') id: string,
    @Body() body: { status: string },
  ) {
    return this.ordersService.updateOrderStatus(id, body.status);
  }

  @Post(':id/cancel')
  cancelOrder(
    @Param('id') id: string,
    @Body() body: { role: string },
  ) {
    return this.ordersService.cancelOrder(id, body.role);
  }
}
