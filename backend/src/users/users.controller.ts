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
import { UsersService } from './users.service';
import { Roles, Role } from '../common/decorators/roles.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Roles(Role.ADMIN)
  @Get()
  findAll(@Query() query: any) {
    return this.usersService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Patch('customer/:id')
  updateCustomer(
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.usersService.updateCustomerProfile(id, body);
  }

  @Patch('seller/:id')
  updateSeller(
    @Param('id') id: string,
    @Body() body: any,
  ) {
    return this.usersService.updateSellerProfile(id, body);
  }

  @Roles(Role.ADMIN)
  @Patch(':id/status')
  updateStatus(
    @Param('id') id: string,
    @Body() body: { status: any },
  ) {
    return this.usersService.update(id, { status: body.status });
  }

  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}