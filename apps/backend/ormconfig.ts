import env from './src/config/env';
import { SnakeNamingStrategy } from 'typeorm-naming-strategies';
import { DataSourceOptions } from 'typeorm';
import { config } from 'dotenv';

config();

const isProd = env.NODE_ENV === 'production' || env.NODE_ENV === 'staging';
const rootDir = isProd ? 'dist/src' : 'src';

const ormconfig: DataSourceOptions = {
  name: 'default',
  type: 'postgres',
  url: env.DATABASE_URL,
  synchronize: false,
  migrationsTableName: 'migration',
  entities: [isProd ? `${rootDir}/db/entities/*.js` : 'src/db/entities/*.ts'],
  migrations: [isProd ? `${rootDir}/database/migrations/*.js` : 'src/database/migrations/*.ts'],
  namingStrategy: new SnakeNamingStrategy(),
  ssl: isProd ? { rejectUnauthorized: false } : false
};

export default ormconfig;
