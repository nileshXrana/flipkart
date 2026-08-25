import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity('featured_banners')
export class FeaturedBanner {

  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ name: 'image_url', length: 500 })
  imageUrl!: string;

  @Column({ name: 'redirect_url', length: 500 })
  redirectUrl!: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

}