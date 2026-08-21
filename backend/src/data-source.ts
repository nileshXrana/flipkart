import { DataSource, DataSourceOptions } from 'typeorm';
import { SeederOptions } from 'typeorm-extension';



export const AppDataSourceOptions: DataSourceOptions & SeederOptions = {
    type: 'postgres',
    host: "localhost",
    port: 5432,
    username: "postgres",
    password: "12307080",
    database: "flipkart",
    synchronize: false,
    migrationsRun: true,
    logging: false,
    entities: [__dirname + '/**/entities/*.entity{.ts,.js}'],
    migrations: [__dirname + '/database/migrations/*{.ts,.js}'],
    seeds: [__dirname + '/database/seeds/*{.ts,.js}'],
};

export const AppDataSource = new DataSource(AppDataSourceOptions);