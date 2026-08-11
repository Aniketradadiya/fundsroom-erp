import { Sequelize } from 'sequelize';
import env from '../utils/env';

export const sequelize = env.DATABASE_URL
  ? new Sequelize(env.DATABASE_URL, {
      dialect: 'postgres',
      logging: false,
      dialectOptions: env.DB_SSL ? { ssl: { require: true, rejectUnauthorized: false } } : {}
    })
  : new Sequelize(env.DB_NAME, env.DB_USER, env.DB_PASSWORD, {
      host: env.DB_HOST,
      port: env.DB_PORT,
      dialect: 'postgres',
      logging: false
    });

console.log(`Sequelize ORM connected to PostgreSQL (${env.DB_NAME} at ${env.DB_HOST}:${env.DB_PORT}).`);

export default sequelize;
