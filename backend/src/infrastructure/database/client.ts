/**
 * Cliente de banco compartilhado pelas ferramentas db:* (TypeScript).
 *
 * - MySQL (principal): pool mysql2 + migrações Drizzle (pasta `drizzle/`).
 * - SQLite (opcional): arquivo backend/data/database.sqlite via sql.js,
 *   schema adaptado do setup.sql.
 */
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import mysql2 from 'mysql2/promise';
import { drizzle } from 'drizzle-orm/mysql2';
import { migrate } from 'drizzle-orm/mysql2/migrator';
import { resolveClient, shouldSeedDatabase } from '../../config/env';
import { connectionOptions, ensureMysqlDatabase, readMysqlEnv } from '../../config/mysql-admin';
import { applySqliteSchema } from '../../config/sqlite-schema';
import { openSqlite, runQuery, saveSqlite, withSqlite } from '../../config/sqlite-store';
import { seedDatabase } from '../../config/seed';

dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export type DbClient = 'mysql' | 'sqlite';

/** Handle unificado usado pelas ferramentas (formato de retorno igual ao mysql2). */
export interface DbHandle {
  client: DbClient;
  query(sql: string, params?: unknown[]): Promise<[any, any]>;
}

export interface MigrationResult {
  client: DbClient;
  /** Migrações (MySQL) ou tabelas criadas (SQLite) nesta execução. */
  applied: number;
  /** Total esperado: migrações no journal (MySQL) ou tabelas do schema (SQLite). */
  total: number;
}

export function getClient(): DbClient {
  return resolveClient() as DbClient;
}

export function getSqlitePath(): string {
  // __dirname = backend/src/infrastructure/database → backend/data
  return path.resolve(__dirname, '../../../data/database.sqlite');
}

export function getMigrationsFolder(): string {
  return path.resolve(__dirname, '../../../drizzle');
}

export interface JournalEntry {
  idx: number;
  version: string;
  when: number;
  tag: string;
  breakpoints: boolean;
}

/** Lê o journal gerado pelo drizzle-kit (drizzle/meta/_journal.json). */
export function readMigrationJournal(folder = getMigrationsFolder()): JournalEntry[] {
  const journalPath = path.join(folder, 'meta', '_journal.json');
  if (!fs.existsSync(journalPath)) return [];
  const journal = JSON.parse(fs.readFileSync(journalPath, 'utf8'));
  return Array.isArray(journal.entries) ? journal.entries : [];
}

function createMysqlPool() {
  const env = readMysqlEnv();
  return mysql2.createPool({
    ...connectionOptions(env, true),
    waitForConnections: true,
    connectionLimit: env.connectionLimit,
    queueLimit: 0,
  });
}

/** Abre o banco configurado, executa `fn` e fecha/persiste ao final. */
export async function withDatabase<T>(fn: (db: DbHandle) => Promise<T>): Promise<T> {
  const client = getClient();

  if (client === 'mysql') {
    const pool = createMysqlPool();
    try {
      return await fn({
        client,
        query: async (sql, params = []) => (await pool.query(sql, params)) as [any, any],
      });
    } finally {
      await pool.end();
    }
  }

  const dbPath = getSqlitePath();
  if (!fs.existsSync(dbPath)) {
    throw new Error(
      `Banco SQLite não encontrado em ${dbPath}. Execute \`npm run db:migrate\` antes.`,
    );
  }
  const db = await openSqlite(dbPath);
  let dirty = false;
  try {
    return await fn({
      client,
      query: async (sql, params = []) => {
        const isSelect = /^\s*(SELECT|PRAGMA|EXPLAIN|WITH)/i.test(sql);
        const result = runQuery(db, sql, params);
        if (!isSelect) dirty = true;
        return result as [any, any];
      },
    });
  } finally {
    if (dirty) saveSqlite(db, dbPath);
    db.close();
  }
}

async function countAppliedMigrations(pool: mysql2.Pool): Promise<number> {
  try {
    const [rows] = await pool.query('SELECT COUNT(*) AS c FROM `__drizzle_migrations`');
    return Number((rows as any[])[0]?.c ?? 0);
  } catch {
    // Tabela ainda não existe (primeira execução).
    return 0;
  }
}

function countSqliteTables(db: any): number {
  const result = db.exec(
    "SELECT COUNT(*) FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'",
  );
  return Number(result?.[0]?.values?.[0]?.[0] ?? 0);
}

/**
 * Garante que o banco exista (MySQL) e aplica as migrações pendentes.
 * - MySQL: migrações Drizzle da pasta `drizzle/` (geradas por db:generate).
 * - SQLite: schema idempotente do setup.sql adaptado para o dialeto.
 */
export async function runMigrations(): Promise<MigrationResult> {
  const client = getClient();

  if (client === 'mysql') {
    await ensureMysqlDatabase();
    const pool = createMysqlPool();
    try {
      const before = await countAppliedMigrations(pool);
      await migrate(drizzle(pool), { migrationsFolder: getMigrationsFolder() });
      const after = await countAppliedMigrations(pool);
      return { client, applied: after - before, total: readMigrationJournal().length };
    } finally {
      await pool.end();
    }
  }

  const dbPath = getSqlitePath();
  const db = await openSqlite(dbPath);
  try {
    const before = countSqliteTables(db);
    const errors = applySqliteSchema(db);
    if (errors.length > 0) {
      throw new Error(
        `Falha ao aplicar o schema SQLite:\n${errors
          .map((e: { statement: string; message: string }) => `  - ${e.message}: ${e.statement}`)
          .join('\n')}`,
      );
    }
    const after = countSqliteTables(db);
    saveSqlite(db, dbPath);
    return { client, applied: after - before, total: after };
  } finally {
    db.close();
  }
}

/**
 * Popula o banco com os dados de demonstração (idempotente: pula se já
 * houver motoristas cadastrados). Reutiliza o mesmo seed do runtime.
 */
export async function runSeed(): Promise<void> {
  const client = getClient();

  if (client === 'mysql') {
    const pool = createMysqlPool();
    try {
      await seedDatabase({ query: (sql: string, params?: unknown[]) => pool.query(sql, params) });
    } finally {
      await pool.end();
    }
    return;
  }

  await withSqlite(getSqlitePath(), async (db: any) => {
    await seedDatabase({ query: (sql: string, params?: unknown[]) => runQuery(db, sql, params) });
  });
}

export { shouldSeedDatabase };

/** Extrai uma mensagem legível de erros de rede/AggregateError (Node 18+). */
export function formatError(error: any): string {
  if (!error) return 'erro desconhecido';
  const nested = Array.isArray(error.errors) ? error.errors[0] : undefined;
  return (
    error.message ||
    nested?.message ||
    (nested ? `${nested.code ?? ''}`.trim() : '') ||
    error.code ||
    String(error)
  ).trim();
}
