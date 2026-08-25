import { MigrationInterface, QueryRunner, Table } from "typeorm";

export class FeaturedBanners1787644674808 implements MigrationInterface {

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.createTable(
              new Table({
                name: 'featured_banners',
                columns: [
                  {
                    name: 'id',
                    type: 'uuid',
                    isPrimary: true,
                    generationStrategy: 'uuid',
                    default: 'uuid_generate_v4()',
                  },
                  {
                    name: 'image_url',
                    type: 'varchar',
                    length: '500',
                  },
                  {
                    name: 'redirect_url',
                    type: 'varchar',
                    length: '500',
                  },
                  {
                    name: 'created_at',
                    type: 'timestamp',
                    default: 'CURRENT_TIMESTAMP',
                  },
                ],
              }),
              true,
            );
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.dropTable('featured_banners');
    }

}
