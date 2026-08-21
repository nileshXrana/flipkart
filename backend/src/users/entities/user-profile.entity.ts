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

@Entity('user_profiles')
export class UserProfile {
  @PrimaryGeneratedColumn()
  id!: string;
  @Column({ unique: true, name: 'user_id' })
  userId!: string;

  @Column({ length: 100, nullable: true, name: 'first_name' })
  firstName?: string;

  @Column({ length: 100, nullable: true, name: 'last_name' })
  lastName?: string;

  @Column({ length: 500, nullable: true, name: 'profile_picture_url' })
  profilePictureUrl?: string;

  @Column({ nullable: true, name: 'avatar' })
  avatar?: string;

  @Column({ type: 'date', nullable: true, name: 'date_of_birth' })
  dateOfBirth?: Date;

  @Column({ length: 30, nullable: true, name: 'gender' })
  gender?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt!: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt!: Date;

  @OneToOne(() => User, (user) => user.profile, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user!: User;
}
