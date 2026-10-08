/**
 * `npm run db:verify` — verifica que o banco conectado está utilizável:
 *
 *   - conexão disponível;
 *   - migrações do Drizzle aplicadas por completo (MySQL);
 *   - todas as tabelas e colunas do schema.ts existem;
 *   - imprime a contagem de linhas de cada tabela.
 *
 * Sai com código 1 em caso de falha.
 */
import {
  readMigrationJournal,
  withDatabase,
  formatError,
} from '../src/infrastructure/database/client';
import { getExpectedTables } from '../src/infrastructure/database/schema-meta';
import { readLiveSchema } from '../src/infrastructure/database/live-schema';

const errors: string[] = [];

async function main() {
  console.log('🔎 db:verify — verificação de saúde do banco\n');

  const expected = getExpectedTables();

  await withDatabase(async (db) => {
    console.log(`  • Cliente: ${db.client}`);

    // 1. Migrações aplicadas (apenas MySQL — o SQLite usa o setup.sql idempotente).
    if (db.client === 'mysql') {
      const journal = readMigrationJournal();
      if (journal.length === 0) {
        errors.push('Nenhuma migração gerada — rode `npm run db:generate`.');
      } else {
        let applied = 0;
        try {
          const [rows] = await db.query('SELECT COUNT(*) AS c FROM `__drizzle_migrations`');
          applied = Number((rows as any[])[0]?.c ?? 0);
        } catch {
          applied = 0;
        }
        if (applied < journal.length) {
          errors.push(
            `${journal.length - applied} migração(ões) pendente(s) (${applied}/${journal.length} aplicadas) — rode \`npm run db:migrate\`.`,
          );
        } else {
          console.log(`  • Migrações Drizzle: ${applied}/${journal.length} aplicadas ✅`);
        }
      }
    }

    // 2. Tabelas e colunas do schema.
    const live = await readLiveSchema(db);
    const liveTables = new Map(live.map((table) => [table.name, table]));

    const missingTables: string[] = [];
    const missingColumns: string[] = [];
    for (const table of expected) {
      const liveTable = liveTables.get(table.name);
      if (!liveTable) {
        missingTables.push(table.name);
        continue;
      }
      const liveColumns = new Set(liveTable.columns.map((column) => column.name));
      for (const column of table.columns) {
        if (!liveColumns.has(column.name)) missingColumns.push(`${table.name}.${column.name}`);
      }
    }

    if (missingTables.length > 0) {
      errors.push(`Tabelas ausentes: ${missingTables.join(', ')} — rode \`npm run db:migrate\`.`);
    }
    if (missingColumns.length > 0) {
      errors.push(`Colunas ausentes: ${missingColumns.join(', ')}`);
    }

    // 3. Contagem de linhas por tabela esperada.
    console.log('\n  Tabelas:');
    for (const table of expected) {
      const liveTable = liveTables.get(table.name);
      if (!liveTable) {
        console.log(`  • ${table.name}: AUSENTE ❌`);
        continue;
      }
      try {
        const [rows] = await db.query(`SELECT COUNT(*) AS c FROM \`${table.name}\``);
        const count = Number((rows as any[])[0]?.c ?? 0);
        console.log(`  • ${table.name}: ${count} linha(s) ✅`);
      } catch (error: any) {
        errors.push(`Falha ao contar linhas de ${table.name}: ${formatError(error)}`);
        console.log(`  • ${table.name}: erro ❌`);
      }
    }
  });

  if (errors.length > 0) {
    console.log('\n❌ Banco NÃO está pronto para uso:');
    for (const error of errors) console.log(`  - ${error}`);
    process.exitCode = 1;
    return;
  }

  console.log('\n✅ Banco verificado: estrutura completa e migrações aplicadas.');
}

main().catch((error) => {
  console.error('❌ Falha no db:verify:', formatError(error));
  process.exitCode = 1;
});
