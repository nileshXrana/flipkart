import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { OrderItem } from './order-item.entity';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'order_number', unique: true })
  orderNumber!: string;

  @Column({ name: 'customer_id' })
  customerId!: string;

  @Column({ default: 'pending' })
  status!: string;

  @Column({ name: 'payment_status', default: 'pending' })
  paymentStatus!: string;

  @Column({ name: 'payment_method' })
  paymentMethod!: string;

  @Column({ name: 'total_amount', type: 'decimal', precision: 12, scale: 2, default: 0 })
  totalAmount!: number;

  @Column({ name: 'shipping_full_name' })
  shippingFullName!: string;

  @Column({ name: 'shipping_mobile_number' })
  shippingMobileNumber!: string;

  @Column({ name: 'shipping_address_line1' })
  shippingAddressLine1!: string;

  @Column({ name: 'shipping_address_line2', nullable: true })
  shippingAddressLine2?: string;

  @Column({ name: 'shipping_city' })
  shippingCity!: string;

  @Column({ name: 'shipping_state' })
  shippingState!: string;

  @Column({ name: 'shipping_postal_code' })
  shippingPostalCode!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => User, (user) => user.orders, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'customer_id' })
  customer!: User;

  @OneToMany(() => OrderItem, (item) => item.order, { cascade: true })
  items!: OrderItem[];
}
