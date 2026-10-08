/**
 * Resolução de variáveis de ambiente compartilhada entre o runtime (JS)
 * e as ferramentas de banco em TypeScript (scripts db:*).
 */
require('dotenv').config();

/**
 * Padrão principal do sistema: MySQL.
 * SQLite continua disponível como modo opcional via DB_CLIENT=sqlite.
 */
const DEFAULT_CLIENT = 'mysql';

function envBoolean(value, defaultValue) {
  if (value === undefined || value === null || value === '') return defaultValue;
  return ['1', 'true', 'yes', 'sim', 'on'].includes(String(value).toLowerCase());
}

/** Retorna 'mysql' ou 'sqlite'. Qualquer valor diferente de mysql cai no SQLite. */
function resolveClient() {
  const raw = String(process.env.DB_CLIENT || DEFAULT_CLIENT).toLowerCase();
  return raw === 'mysql' ? 'mysql' : 'sqlite';
}

/**
 * Mantém o modo demonstração do SQLite. No MySQL, dados fictícios só são
 * inseridos quando o administrador habilitar DB_SEED=true explicitamente.
 */
function shouldSeedDatabase(client = resolveClient()) {
  return envBoolean(process.env.DB_SEED, client !== 'mysql');
}

module.exports = { DEFAULT_CLIENT, envBoolean, resolveClient, shouldSeedDatabase };
