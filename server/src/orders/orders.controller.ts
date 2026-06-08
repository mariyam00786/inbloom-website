import { Controller, Get, Post, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { GetUser } from '../decorators/get-user.decorator';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  async createOrder(@GetUser() user: any, @Body() orderDto: CreateOrderDto) {
    return this.ordersService.create(user._id, orderDto, user);
  }

  @Get()
  async getOrders(@GetUser() user: any) {
    return this.ordersService.findAll(user._id);
  }

  @Get(':id')
  async getOrderById(@GetUser() user: any, @Param('id') id: string) {
    return this.ordersService.findOne(user._id, user.role, id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  async updateOrderStatus(
    @Param('id') id: string,
    @Body('orderStatus') orderStatus: string,
  ) {
    return this.ordersService.updateStatus(id, orderStatus);
  }
}
