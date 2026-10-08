/**
 * Metadados do schema Drizzle em tempo de execução — usado pelo db:lint
 * e pelo db:verify para comparar o código com o banco real.
 */
import { getTableConfig, type MySqlTable } from 'drizzle-orm/mysql-core';
import { schema as appSchema } from './schema';

export interface ExpectedColumn {
  name: string;
  sqlType: string;
  nullable: boolean;
  isUnique: boolean;
  isPrimaryKey: boolean;
}

export interface ExpectedIndex {
  name: string;
  unique: boolean;
  columns: string[];
}

export interface ExpectedTable {
  name: string;
  columns: ExpectedColumn[];
  indexes: ExpectedIndex[];
}

function toExpectedTable(table: MySqlTable): ExpectedTable {
  const config = getTableConfig(table);

  const columns = config.columns
    .map((column) => ({
      name: column.name,
      sqlType: String(column.getSQLType()).toLowerCase(),
      nullable: !column.notNull && !column.primary,
      isUnique: Boolean(column.isUnique),
      isPrimaryKey: Boolean(column.primary),
    }))
    .sort((a, b) => a.name.localeCompare(b.name));

  const indexes: ExpectedIndex[] = config.indexes.map((indexEntry) => ({
    name: indexEntry.config.name,
    unique: Boolean(indexEntry.config.unique),
    columns: indexEntry.config.columns.map(
      (column) => (column as { name?: string }).name ?? '<expressão>',
    ),
  }));

  // Colunas com .unique() também viram índices únicos no MySQL.
  for (const column of config.columns) {
    if (column.isUnique) {
      const name = column.uniqueName ?? column.name;
      if (!indexes.some((existing) => existing.name === name)) {
        indexes.push({ name, unique: true, columns: [column.name] });
      }
    }
  }

  return {
    name: config.name,
    columns,
    indexes: indexes.sort((a, b) => a.name.localeCompare(b.name)),
  };
}

/** Todas as tabelas esperadas pelo schema.ts, em ordem alfabética. */
export function getExpectedTables(): ExpectedTable[] {
  return Object.values(appSchema)
    .map((table) => toExpectedTable(table as MySqlTable))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/** Tabelas que o Drizzle gerencia internamente (não fazem parte do schema do app). */
export const DRIZZLE_INTERNAL_TABLES = ['__drizzle_migrations'];

/** Tabela de migrações do runner legado (apenas aviso de compatibilidade). */
export const LEGACY_MIGRATIONS_TABLE = 'schema_migrations';
