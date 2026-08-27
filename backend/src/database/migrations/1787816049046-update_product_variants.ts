import { MigrationInterface, QueryRunner, TableColumn } from 'typeorm';

export class UpdateProductVariants1787816049046 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {

    await queryRunner.addColumn(
      'product_variants',
      new TableColumn({
        name: 'images',
        type: 'jsonb',
        isNullable: true,
      }),
    );

    await queryRunner.changeColumn(
      'product_variants',
      'attributes',
      new TableColumn({
        name: 'attributes',
        type: 'jsonb',
        isNullable: true,
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {}
}
