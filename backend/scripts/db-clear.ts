/**
 * `npm run db:clear` — remove TODAS as tabelas do banco conectado
 * (equivalente a um reset de schema). Requer a flag `--yes`.
 *
 * Uso: npm run db:clear -- --yes
 */
import { getClient, withDatabase, formatError } from '../src/infrastructure/database/client';

async function listTables(): Promise<string[]> {
  return withDatabase(async (db) => {
    const [rows] =
      db.client === 'mysql'
        ? await db.query(
            "SELECT TABLE_NAME AS name FROM information_schema.TABLES WHERE TABLE_SCHEMA = DATABASE() AND TABLE_TYPE = 'BASE TABLE' ORDER BY TABLE_NAME",
          )
        : await db.query(
            "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
          );
    return rows.map((row: any) => String(row.name));
  });
}

async function main() {
  const args = process.argv.slice(2);
  const confirmed = args.includes('--yes');
  const client = getClient();

  const tables = await listTables();

  if (!confirmed) {
    console.log(`⚠️  db:clear apagaria TODAS as tabelas do banco (${client}):`);
    for (const name of tables) console.log(`  • ${name}`);
    if (tables.length === 0) console.log('  (nenhuma tabela encontrada)');
    console.log('\nConfirme com: npm run db:clear -- --yes');
    console.log('Após limpar, recrie a estrutura com: npm run db:migrate');
    process.exitCode = 1;
    return;
  }

  if (tables.length === 0) {
    console.log('✅ Nenhuma tabela para remover.');
    return;
  }

  await withDatabase(async (db) => {
    if (db.client === 'mysql') {
      await db.query('SET FOREIGN_KEY_CHECKS = 0');
      for (const name of tables) {
        await db.query(`DROP TABLE IF EXISTS \`${name}\``);
        console.log(`  🗑️  tabela ${name} removida.`);
      }
      await db.query('SET FOREIGN_KEY_CHECKS = 1');
      return;
    }

    await db.query('PRAGMA foreign_keys = OFF');
    for (const name of tables) {
      await db.query(`DROP TABLE IF EXISTS \`${name}\``);
      console.log(`  🗑️  tabela ${name} removida.`);
    }
    await db.query('PRAGMA foreign_keys = ON');
  });

  console.log(`\n✅ ${tables.length} tabela(s) removida(s). Recrie com: npm run db:migrate`);
}

main().catch((error) => {
  console.error('❌ Falha ao limpar o banco:', formatError(error));
  process.exitCode = 1;
});
