import { Seeder } from 'typeorm-extension';
import { DataSource } from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { CustomerProfile } from '../../users/entities/customer-profile.entity';
import { UserRoleEnum } from '../../common/enums/erd.enums';

export default class AdminSeeder implements Seeder {
  public async run(dataSource: DataSource): Promise<any> {
    const userRepository = dataSource.getRepository(User);
    const customerProfileRepository = dataSource.getRepository(CustomerProfile);

    const adminEmail = 'nileshxrana@gmail.com';
    const existing = await userRepository.findOne({ where: { email: adminEmail } });

    if (!existing) {
      const user = userRepository.create({
        email: adminEmail,
        role: UserRoleEnum.ADMIN,
      });
      await userRepository.save(user);

      const customerProfile = customerProfileRepository.create({
        userId: user.id,
        firstName: 'Nilesh',
        lastName: 'Rana',
      });
      await customerProfileRepository.save(customerProfile);
    }
  }
}
