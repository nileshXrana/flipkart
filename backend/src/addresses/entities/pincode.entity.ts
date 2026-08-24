import {
  Column,
  CreateDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('pincodes')
export class Pincode {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column({ unique: true })
  pincode!: string;

  @Column({ name: 'is_serviceable', default: true })
  isServiceable!: boolean;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;
}
