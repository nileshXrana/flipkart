import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
} from '@nestjs/common';
import { AddressesService } from './addresses.service';

@Controller('addresses')
export class AddressesController {
  constructor(private readonly addressesService: AddressesService) {}

  @Post()
  create(@Body() body: any) {
    return this.addressesService.create(body.userId, body);
  }

  @Get('user/:userId')
  findAll(@Param('userId') userId: string) {
    return this.addressesService.findAll(userId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.addressesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.addressesService.update(id, body.userId, body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.addressesService.remove(id);
  }

  @Get('pincode/:code')
  checkPincode(@Param('code') code: string) {
    return this.addressesService.checkPincode(code);
  }

  @Post('pincode')
  addPincode(@Body() body: any) {
    return this.addressesService.addPincode(body);
  }

  @Get('pincodes/list')
  listPincodes() {
    return this.addressesService.listPincodes();
  }
}
