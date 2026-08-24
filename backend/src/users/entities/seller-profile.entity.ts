import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { User } from './user.entity';

@Entity('seller_profiles')
export class SellerProfile {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'user_id', unique: true })
  userId!: string;

  @Column({ name: 'mobile_number' })
  mobileNumber!: string;

  @Column({ name: 'business_name' })
  businessName!: string;

  @Column({ name: 'business_description', type: 'text', nullable: true })
  businessDescription?: string;

  @Column({ name: 'business_logo_url', nullable: true })
  businessLogoUrl?: string;

  @Column()
  gstin!: string;

  @Column()
  pancard!: string;

  @Column({ name: 'business_type' })
  businessType!: string;

  @Column({ name: 'profile_picture_url', nullable: true })
  profilePictureUrl?: string;

  @Column({ name: 'is_verified', default: false })
  isVerified!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToOne(() => User, (user) => user.sellerProfile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;
}
