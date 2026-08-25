import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { AddressTypeEnum } from '../../common/enums/erd.enums';
import { User } from '../../users/entities/user.entity';

@Entity('addresses')
export class Address {
  @PrimaryGeneratedColumn()
  id!: string;

  @Column({ name: 'user_id' })
  userId!: string;

  @Column({ length: 200, name: 'full_name' })
  fullName!: string;

  @Column({ length: 20, name: 'mobile_number' })
  mobileNumber!: string;

  @Column({ length: 255, name: 'address_line_1' })
  addressLine1!: string;

  @Column({ length: 255, nullable: true, name: 'address_line_2' })
  addressLine2?: string;

  @Column({ length: 100 })
  city!: string;

  @Column({ length: 100 })
  state!: string;

  @Column({ length: 20, name: 'postal_code' })
  postalCode!: string;

  @Column({ default: false, name: 'is_default' })
  isDefault!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @ManyToOne(() => User, (user) => user.addresses, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;
}
