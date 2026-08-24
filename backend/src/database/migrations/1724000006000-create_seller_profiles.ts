import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateSellerProfiles1724000006000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'seller_profiles',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'user_id',
            type: 'uuid',
            isUnique: true,
          },
          {
            name: 'mobile_number',
            type: 'varchar',
            length: '20',
            isNullable: true,
          },
          {
            name: 'business_name',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'business_description',
            type: 'text',
            isNullable: true,
          },
          {
            name: 'business_logo_url',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'gstin',
            type: 'varchar',
            length: '15',
            isNullable: true,
          },
          {
            name: 'pancard',
            type: 'varchar',
            length: '10',
            isNullable: true,
          },
          {
            name: 'business_type',
            type: 'varchar',
            length: '100',
            isNullable: true,
          },
          {
            name: 'profile_picture_url',
            type: 'varchar',
            length: '500',
            isNullable: true,
          },
          {
            name: 'is_verified',
            type: 'boolean',
            default: false,
          },
          {
            name: 'created_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
          {
            name: 'updated_at',
            type: 'timestamp',
            default: 'CURRENT_TIMESTAMP',
          },
        ],
      }),
      true,
    );

    await queryRunner.createForeignKey(
      'seller_profiles',
      new TableForeignKey({
        name: 'FK_SELLER_PROFILES_USER',
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('seller_profiles', 'FK_SELLER_PROFILES_USER');
    await queryRunner.dropTable('seller_profiles');
  }
}
