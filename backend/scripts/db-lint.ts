/**
 * `npm run db:lint` — confere a consistência do schema em três camadas:
 *
 *   1. Estático: pasta `drizzle/` × journal das migrações geradas;
 *   2. Estático: setup.sql (SQLite) × schema.ts (Drizzle/MySQL);
 *   3. Ao vivo: schema real do banco × schema.ts (tabelas, colunas,
 *      tipos e índices).
 *
 * Sai com código 1 quando há divergências (erros). O banco indisponível é
 * apenas um aviso — use `npm run db:verify` para checar a conexão.
 */
import fs from 'node:fs';
import path from 'node:path';
import {
  getMigrationsFolder,
  readMigrationJournal,
  withDatabase,
  formatError,
} from '../src/infrastructure/database/client';
import {
  DRIZZLE_INTERNAL_TABLES,
  getExpectedTables,
  LEGACY_MIGRATIONS_TABLE,
} from '../src/infrastructure/database/schema-meta';
import { readLiveSchema } from '../src/infrastructure/database/live-schema';
import { SCHEMA_PATH } from '../src/config/sqlite-schema';

const errors: string[] = [];
const warnings: string[] = [];

/** Divide o corpo de um CREATE TABLE nas colunas (preservando enums/FKs). */
function splitTopLevel(body: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = '';
  for (const char of body) {
    if (char === '(') depth += 1;
    if (char === ')') depth -= 1;
    if (char === ',' && depth === 0) {
      parts.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  if (current.trim()) parts.push(current);
  return parts;
}

/** Extrai { tabela: Set<colunas> } do setup.sql. */
function parseSetupSql(sqlText: string): Map<string, Set<string>> {
  const tables = new Map<string, Set<string>>();
  const createRe =
    /CREATE TABLE(?:\s+IF NOT EXISTS)?\s+`?(\w+)`?\s*\(([\s\S]*?)\)\s*(?:ENGINE[^;]*)?;/gi;
  const skipKeywords = ['FOREIGN', 'PRIMARY', 'UNIQUE', 'CONSTRAINT', 'KEY', 'INDEX', 'CHECK'];

  let match: RegExpExecArray | null;
  while ((match = createRe.exec(sqlText)) !== null) {
    const tableName = match[1];
    const body = match[2];
    const columns = new Set<string>();
    for (const fragment of splitTopLevel(body)) {
      const tokens = fragment.trim().replace(/`/g, '').split(/\s+/);
      if (!tokens[0] || skipKeywords.includes(tokens[0].toUpperCase())) continue;
      columns.add(tokens[0]);
    }
    tables.set(tableName, columns);
  }
  return tables;
}

function lintMigrationsFolder() {
  const folder = getMigrationsFolder();
  const journalPath = path.join(folder, 'meta', '_journal.json');

  if (!fs.existsSync(journalPath)) {
    errors.push(
      `Journal de migrações não encontrado em ${path.relative(process.cwd(), journalPath)} — rode \`npm run db:generate\`.`,
    );
    return;
  }

  const journal = readMigrationJournal(folder);
  if (journal.length === 0) {
    errors.push('O journal das migrações está vazio — rode `npm run db:generate`.');
    return;
  }

  for (const entry of journal) {
    if (!fs.existsSync(path.join(folder, `${entry.tag}.sql`))) {
      errors.push(`Migração listada no journal sem arquivo: ${entry.tag}.sql`);
    }
  }

  const files = fs.readdirSync(folder).filter((file) => file.endsWith('.sql'));
  for (const file of files) {
    if (!journal.some((entry) => `${entry.tag}.sql` === file)) {
      errors.push(`Arquivo de migração órfão (fora do journal): ${file}`);
    }
  }
}

function lintSetupSqlVsSchema() {
  if (!fs.existsSync(SCHEMA_PATH)) {
    errors.push(`setup.sql não encontrado em ${SCHEMA_PATH}.`);
    return;
  }

  const setup = parseSetupSql(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  const expected = getExpectedTables();

  if (setup.size === 0) {
    errors.push('Não foi possível interpretar nenhuma tabela no setup.sql.');
    return;
  }

  for (const table of expected) {
    if (!setup.has(table.name)) {
      errors.push(`Tabela do schema.ts ausente no setup.sql: ${table.name}`);
    }
  }
  for (const tableName of setup.keys()) {
    if (!expected.some((table) => table.name === tableName)) {
      errors.push(`Tabela do setup.sql ausente no schema.ts: ${tableName}`);
    }
  }

  for (const table of expected) {
    const setupColumns = setup.get(table.name);
    if (!setupColumns) continue;

    for (const column of table.columns) {
      if (!setupColumns.has(column.name)) {
        errors.push(`Coluna do schema.ts ausente no setup.sql: ${table.name}.${column.name}`);
      }
    }
    for (const columnName of setupColumns) {
      if (!table.columns.some((column) => column.name === columnName)) {
        errors.push(`Coluna do setup.sql ausente no schema.ts: ${table.name}.${columnName}`);
      }
    }
  }
}

function normalizeType(type: string): string {
  // Compara o tipo completo (incluindo enum/valores e precisão decimal),
  // ignorando espaços e a largura de exibição do int (int(11) × int).
  const normalized = type.toLowerCase().replace(/\s+/g, '');
  return normalized.replace(/^int\(\d+\)$/, 'int');
}

async function lintLiveSchema() {
  try {
    await withDatabase(async (db) => {
      const expected = getExpectedTables();
      const live = await readLiveSchema(db);
      const liveTables = new Map(live.map((table) => [table.name, table]));
      const expectedNames = new Set(expected.map((table) => table.name));

      for (const table of expected) {
        const liveTable = liveTables.get(table.name);
        if (!liveTable) {
          errors.push(`Tabela ausente no banco: ${table.name} — rode \`npm run db:migrate\`.`);
          continue;
        }

        const liveColumns = new Map(liveTable.columns.map((column) => [column.name, column]));
        for (const column of table.columns) {
          const liveColumn = liveColumns.get(column.name);
          if (!liveColumn) {
            errors.push(`Coluna ausente no banco: ${table.name}.${column.name}`);
            continue;
          }
          if (db.client === 'mysql') {
            if (normalizeType(liveColumn.type) !== normalizeType(column.sqlType)) {
              errors.push(
                `Tipo divergente em ${table.name}.${column.name}: banco=${liveColumn.type}, schema.ts=${column.sqlType}`,
              );
            }
            if (liveColumn.nullable !== column.nullable) {
              warnings.push(
                `Nullability divergente em ${table.name}.${column.name}: banco nullable=${liveColumn.nullable}, schema.ts nullable=${column.nullable}`,
              );
            }
          }
        }
        for (const liveColumn of liveTable.columns) {
          if (!table.columns.some((column) => column.name === liveColumn.name)) {
            errors.push(`Coluna extra no banco: ${table.name}.${liveColumn.name}`);
          }
        }

        if (db.client === 'mysql') {
          const liveIndexes = new Map(
            liveTable.indexes.map((indexEntry) => [indexEntry.name, indexEntry]),
          );
          for (const indexEntry of table.indexes) {
            if (!liveIndexes.has(indexEntry.name)) {
              errors.push(`Índice ausente no banco: ${table.name}.${indexEntry.name}`);
            }
          }
          for (const liveIndex of liveTable.indexes) {
            if (!table.indexes.some((indexEntry) => indexEntry.name === liveIndex.name)) {
              warnings.push(`Índice extra no banco: ${table.name}.${liveIndex.name}`);
            }
          }
        }
      }

      for (const liveTable of live) {
        if (expectedNames.has(liveTable.name)) continue;
        if (liveTable.name === LEGACY_MIGRATIONS_TABLE) {
          warnings.push(
            'Tabela legada `schema_migrations` detectada (runner antigo) — considere removê-la com `npm run db:clear -- --yes` + `npm run db:migrate`.',
          );
        } else if (!DRIZZLE_INTERNAL_TABLES.includes(liveTable.name)) {
          errors.push(`Tabela extra no banco (fora do schema.ts): ${liveTable.name}`);
        }
      }
    });
  } catch (error: any) {
    warnings.push(
      `Banco indisponível (${formatError(error)}) — apenas as verificações estáticas foram executadas.`,
    );
  }
}

async function main() {
  console.log('📋 db:lint — consistência do schema (código × banco)\n');

  let previousErrors = errors.length;
  lintMigrationsFolder();
  console.log(
    `  • Migrações (drizzle/ × journal): ${errors.length === previousErrors ? 'ok' : `${errors.length - previousErrors} erro(s)`}`,
  );

  previousErrors = errors.length;
  lintSetupSqlVsSchema();
  console.log(
    `  • setup.sql (SQLite) × schema.ts: ${errors.length === previousErrors ? 'ok' : `${errors.length - previousErrors} erro(s)`}`,
  );

  previousErrors = errors.length;
  const previousWarnings = warnings.length;
  await lintLiveSchema();
  const liveStatus =
    errors.length > previousErrors
      ? `${errors.length - previousErrors} erro(s)`
      : warnings.length > previousWarnings
        ? `${warnings.length - previousWarnings} aviso(s)`
        : 'ok';
  console.log(`  • Banco ao vivo × schema.ts: ${liveStatus}`);

  if (warnings.length > 0) {
    console.log('\n⚠️  Avisos:');
    for (const warning of warnings) console.log(`  - ${warning}`);
  }
  if (errors.length > 0) {
    console.log('\n❌ Divergências encontradas:');
    for (const error of errors) console.log(`  - ${error}`);
    console.log(`\n${errors.length} erro(s), ${warnings.length} aviso(s).`);
    process.exitCode = 1;
    return;
  }

  console.log(`\n✅ Schema consistente (0 erros, ${warnings.length} aviso(s)).`);
}

main().catch((error) => {
  console.error('❌ Falha no db:lint:', formatError(error));
  process.exitCode = 1;
});
