/**
 * `npm run db:introspect` — lê o schema real do banco conectado e:
 *   - imprime um resumo (tabelas, colunas, índices);
 *   - grava o snapshot em backend/schema-snapshot.json.
 */
import fs from 'node:fs';
import path from 'node:path';
import { getClient, withDatabase, formatError } from '../src/infrastructure/database/client';
import { readLiveSchema } from '../src/infrastructure/database/live-schema';

async function main() {
  const client = getClient();
  const snapshotPath = path.resolve(__dirname, '../schema-snapshot.json');

  const tables = await withDatabase(async (db) => readLiveSchema(db));

  const snapshot = {
    generatedAt: new Date().toISOString(),
    client,
    tables,
  };
  fs.writeFileSync(snapshotPath, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');

  console.log(`🔍 Introspecção concluída (${client}): ${tables.length} tabela(s).\n`);
  for (const table of tables) {
    const uniqueIndexes = table.indexes.filter((indexEntry) => indexEntry.unique).length;
    console.log(
      `  • ${table.name}: ${table.columns.length} coluna(s), ` +
        `${table.indexes.length} índice(s) (${uniqueIndexes} único(s))`,
    );
  }
  console.log(`\n📄 Snapshot gravado em ${path.relative(process.cwd(), snapshotPath)}`);
}

main().catch((error) => {
  console.error('❌ Falha na introspecção do schema:', formatError(error));
  process.exitCode = 1;
});
