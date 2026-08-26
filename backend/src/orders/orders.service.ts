import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { Payment } from './entities/payment.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(OrderItem)
    private readonly orderItemRepository: Repository<OrderItem>,
    @InjectRepository(Payment)
    private readonly paymentRepository: Repository<Payment>,
  ) {}

  async create(userId: string, data: any) {
    const orderNumber = 'OD' + Date.now() + Math.floor(Math.random() * 1000);
    const order = this.orderRepository.create({
      orderNumber,
      customerId: userId,
      status: 'pending',
      paymentStatus: data.paymentMethod === 'cod' ? 'pending' : 'completed',
      paymentMethod: data.paymentMethod,
      totalAmount: data.totalAmount,
      shippingFullName: data.shippingFullName,
      shippingMobileNumber: data.shippingMobileNumber,
      shippingAddressLine1: data.shippingAddressLine1,
      shippingAddressLine2: data.shippingAddressLine2,
      shippingCity: data.shippingCity,
      shippingState: data.shippingState,
      shippingPostalCode: data.shippingPostalCode,
    });
    await this.orderRepository.save(order);

    const items = data.items.map((item: any) => {
      return this.orderItemRepository.create({
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId || null,
        sellerId: item.sellerId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalAmount: item.quantity * item.unitPrice,
        status: 'pending',
      });
    });
    await this.orderItemRepository.save(items);

    const payment = this.paymentRepository.create({
      orderId: order.id,
      paymentMode: data.paymentMethod,
      status: data.paymentMethod === 'cod' ? 'pending' : 'completed',
    });
    await this.paymentRepository.save(payment);

    return this.findOne(order.id);
  }

  async findAll() {
    return await this.orderRepository.find({
      relations: { items: { variant: true, product: { images: true } }, customer: { customerProfile: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: { items: { variant: true, product: { images: true } }, customer: { customerProfile: true } },
    });
    if (!order) throw new NotFoundException('Order not found');
    return order;
  }

  async findCustomerOrders(customerId: string) {
    return await this.orderRepository.find({
      where: { customerId },
      relations: { items: { variant: true, product: { images: true } } },
      order: { createdAt: 'DESC' },
    });
  }

  async findSellerOrders(sellerId: string) {
    return await this.orderItemRepository.find({
      where: { sellerId },
      relations: { order: true, product: { images: true }, variant: true },
      order: { createdAt: 'DESC' },
    });
  }

  async findSellerHistory(sellerId: string) {
    const items = await this.orderItemRepository.find({
      where: { sellerId, status: 'completed' },
    });
    const totalEarnings = items.reduce((acc, item) => acc + Number(item.totalAmount), 0);
    return {
      totalOrders: items.length,
      totalEarnings,
    };
  }

  async updateOrderStatus(id: string, status: string) {
    const order = await this.findOne(id);
    order.status = status;
    if (status === 'delivered') {
      order.paymentStatus = 'completed';
    }
    await this.orderRepository.save(order);
    await this.orderItemRepository.update({ orderId: id }, { status });
    return this.findOne(id);
  }

  async cancelOrder(id: string, role: string) {
    const order = await this.findOne(id);
    if (order.status === 'cancelled' || order.status === 'delivered') {
      throw new BadRequestException('Order cannot be cancelled in its current state');
    }

    if (role === 'customer') {
      const now = new Date();
      const diffMs = now.getTime() - new Date(order.createdAt).getTime();
      const diffHours = diffMs / (1000 * 60 * 60);
      if (diffHours > 24) {
        throw new BadRequestException('Orders can only be cancelled within 24 hours');
      }
    }

    order.status = 'cancelled';
    await this.orderRepository.save(order);
    await this.orderItemRepository.update({ orderId: id }, { status: 'cancelled' });

    const payment = await this.paymentRepository.findOne({ where: { orderId: id } });
    if (payment) {
      payment.status = 'failed';
      await this.paymentRepository.save(payment);
    }
    return this.findOne(id);
  }
}
