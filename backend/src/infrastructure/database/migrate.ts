/**
 * `npm run db:migrate` — garante que o banco exista e aplica as migrações
 * pendentes (Drizzle no MySQL / setup.sql no SQLite).
 */
import { runMigrations, formatError } from './client';

async function main() {
  const result = await runMigrations();

  if (result.client === 'mysql') {
    if (result.applied === 0) {
      console.log(`✅ Estrutura MySQL já está atualizada (${result.total} migração(ões)).`);
    } else {
      console.log(`✅ MySQL atualizado: ${result.applied} migração(ões) aplicada(s).`);
    }
    return;
  }

  if (result.applied === 0) {
    console.log(`✅ Estrutura SQLite já está atualizada (${result.total} tabelas).`);
  } else {
    console.log(`✅ SQLite atualizado: ${result.applied} tabela(s) criada(s).`);
  }
}

main().catch((error) => {
  console.error('❌ Falha ao aplicar as migrações:', formatError(error));
  process.exitCode = 1;
});
