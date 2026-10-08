/**
 * Leitura do schema real do banco conectado (MySQL via information_schema,
 * SQLite via sqlite_master/PRAGMA) — usada por introspect, lint e verify.
 */
import type { DbHandle } from './client';

export interface LiveColumn {
  name: string;
  type: string;
  nullable: boolean;
  default: string | null;
}

export interface LiveIndex {
  name: string;
  unique: boolean;
  columns: string[];
}

export interface LiveTable {
  name: string;
  columns: LiveColumn[];
  indexes: LiveIndex[];
}

async function readMysqlTables(db: DbHandle): Promise<string[]> {
  const [rows] = await db.query(
    "SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME",
  );
  return rows.map((row: any) => row.name);
}

async function readMysqlColumns(db: DbHandle, table: string): Promise<LiveColumn[]> {
  const [rows] = await db.query(
    `SELECT COLUMN_NAME AS name, COLUMN_TYPE AS type, IS_NULLABLE AS nullable, COLUMN_DEFAULT AS def
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
      ORDER BY ORDINAL_POSITION`,
    [table],
  );
  return rows.map((row: any) => ({
    name: String(row.name),
    type: String(row.type ?? '').toLowerCase(),
    nullable: String(row.nullable).toUpperCase() === 'YES',
    default: row.def === undefined ? null : row.def === null ? null : String(row.def),
  }));
}

async function readMysqlIndexes(db: DbHandle, table: string): Promise<LiveIndex[]> {
  const [rows] = await db.query(
    `SELECT INDEX_NAME AS name, NON_UNIQUE AS nonUnique, COLUMN_NAME AS column_name
       FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = ?
      ORDER BY INDEX_NAME, SEQ_IN_INDEX`,
    [table],
  );

  const indexes = new Map<string, LiveIndex>();
  for (const row of rows as any[]) {
    const name = String(row.name);
    if (!indexes.has(name)) {
      indexes.set(name, { name, unique: Number(row.nonUnique) === 0, columns: [] });
    }
    indexes.get(name)!.columns.push(String(row.column_name));
  }
  return [...indexes.values()];
}

async function readSqliteTables(db: DbHandle): Promise<string[]> {
  const [rows] = await db.query(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
  );
  return rows.map((row: any) => String(row.name));
}

async function readSqliteColumns(db: DbHandle, table: string): Promise<LiveColumn[]> {
  const [rows] = await db.query(`PRAGMA table_info(${JSON.stringify(table)})`);
  return rows.map((row: any) => ({
    name: String(row.name),
    type: String(row.type ?? '').toLowerCase(),
    nullable: Number(row.notnull) === 0 && Number(row.pk) === 0,
    default:
      row.dflt_value === undefined || row.dflt_value === null ? null : String(row.dflt_value),
  }));
}

async function readSqliteIndexes(db: DbHandle, table: string): Promise<LiveIndex[]> {
  const [list] = await db.query(`PRAGMA index_list(${JSON.stringify(table)})`);
  const indexes: LiveIndex[] = [];

  for (const row of list as any[]) {
    const name = String(row.name);
    const [columns] = await db.query(`PRAGMA index_info(${JSON.stringify(name)})`);
    indexes.push({
      name,
      unique: Number(row.unique) === 1,
      columns: (columns as any[]).map((column) => String(column.name)),
    });
  }
  return indexes;
}

/** Lê todas as tabelas (com colunas e índices) do banco conectado. */
export async function readLiveSchema(db: DbHandle): Promise<LiveTable[]> {
  const tableNames = db.client === 'mysql' ? await readMysqlTables(db) : await readSqliteTables(db);

  const tables: LiveTable[] = [];
  for (const name of tableNames) {
    tables.push({
      name,
      columns:
        db.client === 'mysql'
          ? await readMysqlColumns(db, name)
          : await readSqliteColumns(db, name),
      indexes:
        db.client === 'mysql'
          ? await readMysqlIndexes(db, name)
          : await readSqliteIndexes(db, name),
    });
  }
  return tables;
}
