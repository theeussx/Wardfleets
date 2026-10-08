/**
 * `npm run db:seed` — popula o banco com os dados de demonstração.
 * Idempotente: pula o seed quando já existem motoristas cadastrados.
 */
import { runSeed, formatError } from './client';

async function main() {
  // O seedDatabase já registra o progresso no console.
  await runSeed();
}

main().catch((error) => {
  console.error('❌ Falha ao executar o seed:', formatError(error));
  process.exitCode = 1;
});
