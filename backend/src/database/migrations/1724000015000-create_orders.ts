import { MigrationInterface, QueryRunner, Table, TableForeignKey } from 'typeorm';

export class CreateOrders1724000015000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.createTable(
      new Table({
        name: 'orders',
        columns: [
          {
            name: 'id',
            type: 'uuid',
            isPrimary: true,
            generationStrategy: 'uuid',
            default: 'uuid_generate_v4()',
          },
          {
            name: 'order_number',
            type: 'varchar',
            length: '100',
            isUnique: true,
          },
          {
            name: 'customer_id',
            type: 'uuid',
          },
          {
            name: 'status',
            type: 'varchar',
            length: '50',
            default: "'pending'",
          },
          {
            name: 'payment_status',
            type: 'varchar',
            length: '50',
            default: "'pending'",
          },
          {
            name: 'payment_method',
            type: 'varchar',
            length: '50',
          },
          {
            name: 'total_amount',
            type: 'decimal',
            precision: 12,
            scale: 2,
          },
          {
            name: 'shipping_full_name',
            type: 'varchar',
            length: '200',
          },
          {
            name: 'shipping_mobile_number',
            type: 'varchar',
            length: '20',
          },
          {
            name: 'shipping_address_line1',
            type: 'varchar',
            length: '255',
          },
          {
            name: 'shipping_address_line2',
            type: 'varchar',
            length: '255',
            isNullable: true,
          },
          {
            name: 'shipping_city',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'shipping_state',
            type: 'varchar',
            length: '100',
          },
          {
            name: 'shipping_postal_code',
            type: 'varchar',
            length: '20',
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
      'orders',
      new TableForeignKey({
        name: 'FK_ORDERS_USER',
        columnNames: ['customer_id'],
        referencedColumnNames: ['id'],
        referencedTableName: 'users',
        onDelete: 'CASCADE',
      }),
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.dropForeignKey('orders', 'FK_ORDERS_USER');
    await queryRunner.dropTable('orders');
  }
}
