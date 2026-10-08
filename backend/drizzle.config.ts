import 'dotenv/config';
import { defineConfig } from 'drizzle-kit';

/**
 * Configuração do Drizzle Kit (dialeto MySQL, banco principal).
 * As credenciais vêm de backend/.env (DB_HOST, DB_PORT, DB_USER, DB_PASS, DB_NAME).
 */
export default defineConfig({
  dialect: 'mysql',
  schema: './src/infrastructure/database/schema.ts',
  out: './drizzle',
  verbose: true,
  strict: false,
  dbCredentials: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'uber_fleet_db',
    ...(process.env.DB_SSL &&
    ['1', 'true', 'yes', 'sim', 'on'].includes(String(process.env.DB_SSL).toLowerCase())
      ? { ssl: {} }
      : {}),
  },
});
