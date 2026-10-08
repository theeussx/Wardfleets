/**
 * `npm run db:bootstrap` — prepara um banco do zero:
 *   1. cria o banco MySQL (se não existir);
 *   2. aplica todas as migrações pendentes;
 *   3. carrega os dados de demonstração (padrão no SQLite; no MySQL apenas
 *      com DB_SEED=true ou a flag `--seed`).
 *
 * Flags: --seed | --no-seed
 */
import { resolveClient } from '../../config/env';
import { runMigrations, runSeed, shouldSeedDatabase, formatError } from './client';

async function main() {
  const args = process.argv.slice(2);
  const forceSeed = args.includes('--seed');
  const skipSeed = args.includes('--no-seed');
  const client = resolveClient();

  console.log(`🚀 Bootstrap do banco de dados (${client})...`);

  const result = await runMigrations();
  if (result.client === 'mysql') {
    console.log(
      result.applied === 0
        ? `✅ Estrutura MySQL já está atualizada (${result.total} migração(ões)).`
        : `✅ MySQL atualizado: ${result.applied} migração(ões) aplicada(s).`,
    );
  } else {
    console.log(
      result.applied === 0
        ? `✅ Estrutura SQLite já está atualizada (${result.total} tabelas).`
        : `✅ SQLite atualizado: ${result.applied} tabela(s) criada(s).`,
    );
  }

  const wantSeed = forceSeed || (!skipSeed && shouldSeedDatabase(client));

  if (wantSeed) {
    await runSeed();
  } else {
    console.log('ℹ️ Seed ignorado. Use `npm run db:seed` ou a flag --seed para popular dados.');
  }

  console.log('🎉 Bootstrap concluído.');
}

main().catch((error) => {
  console.error('❌ Falha no bootstrap do banco de dados:', formatError(error));
  process.exitCode = 1;
});
