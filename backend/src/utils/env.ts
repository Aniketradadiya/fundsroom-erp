import { cleanEnv, str, port, bool } from 'envalid';
import dotenv from 'dotenv';

dotenv.config();

export const env = cleanEnv(process.env, {
  PORT: port({ default: 5000 }),
  NODE_ENV: str({ default: 'development' }),
  JWT_SECRET: str({ default: 'fundsroom_erp_super_secret_jwt_key_2026_xyz' }),
  DB_HOST: str({ default: 'localhost' }),
  DB_PORT: port({ default: 5432 }),
  DB_USER: str({ default: 'postgres' }),
  DB_PASSWORD: str({ default: 'postgres' }),
  DB_NAME: str({ default: 'fundsroom_erp' }),
  DATABASE_URL: str({ default: '' }),
  DB_SSL: bool({ default: false }),
});

export default env;
