import {
  MigrationInterface,
  QueryRunner,
  Table,
  TableForeignKey,
  TableColumn,
} from 'typeorm';

export class AddVariantsAndReviews1724000018000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'product_variants',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'product_id',
            type: 'uuid',
          },
          {
            name: 'price',
            type: 'decimal',
            precision: 12,
            scale: 2,
          },
          {
            name: 'stock_quantity',
            type: 'integer',
            default: 0,
          },
          {
            name: 'attributes',
            type: 'jsonb',
            isNullable: true,
          },
          {
            name: 'images',
            type: 'jsonb',
            isNullable: true,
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
      'product_variants',
      new TableForeignKey({
        name: 'FK_PRODUCT_VARIANTS_PRODUCT',
        columnNames: ['product_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'products',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createTable(
      new Table({
        name: 'product_reviews',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'product_id',
            type: 'uuid',
          },
          {
            name: 'user_id',
            type: 'uuid',
          },
          {
            name: 'order_id',
            type: 'uuid',
            isNullable: true,
          },
          {
            name: 'rating',
            type: 'integer',
          },
          {
            name: 'comment',
            type: 'text',
            isNullable: true,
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
      'product_reviews',
      new TableForeignKey({
        name: 'FK_PRODUCT_REVIEWS_PRODUCT',
        columnNames: ['product_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'products',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'product_reviews',
      new TableForeignKey({
        name: 'FK_PRODUCT_REVIEWS_USER',
        columnNames: ['user_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.createForeignKey(
      'product_reviews',
      new TableForeignKey({
        name: 'FK_PRODUCT_REVIEWS_ORDER',
        columnNames: ['order_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'orders',
        onDelete: 'SET NULL',
      }),
    );

    await queryRunner.addColumn(
      'cart_items',
      new TableColumn({
        name: 'variant_id',
        type: 'uuid',
        isNullable: true,
      }),
    );

    await queryRunner.createForeignKey(
      'cart_items',
      new TableForeignKey({
        name: 'FK_CART_ITEMS_VARIANT',
        columnNames: ['variant_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'product_variants',
        onDelete: 'CASCADE',
      }),
    );

    await queryRunner.addColumn(
      'order_items',
      new TableColumn({
        name: 'variant_id',
        type: 'uuid',
        isNullable: true,
      }),
    );

    await queryRunner.createForeignKey(
      'order_items',
      new TableForeignKey({
        name: 'FK_ORDER_ITEMS_VARIANT',
        columnNames: ['variant_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'product_variants',
        onDelete: 'RESTRICT',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('order_items', 'FK_ORDER_ITEMS_VARIANT');
    await queryRunner.dropColumn('order_items', 'variant_id');

    await queryRunner.dropForeignKey('cart_items', 'FK_CART_ITEMS_VARIANT');
    await queryRunner.dropColumn('cart_items', 'variant_id');

    await queryRunner.dropForeignKey(
      'product_reviews',
      'FK_PRODUCT_REVIEWS_ORDER',
    );
    await queryRunner.dropForeignKey(
      'product_reviews',
      'FK_PRODUCT_REVIEWS_USER',
    );
    await queryRunner.dropForeignKey(
      'product_reviews',
      'FK_PRODUCT_REVIEWS_PRODUCT',
    );
    await queryRunner.dropTable('product_reviews');

    await queryRunner.dropForeignKey(
      'product_variants',
      'FK_PRODUCT_VARIANTS_PRODUCT',
    );
    await queryRunner.dropTable('product_variants');
  }
}
