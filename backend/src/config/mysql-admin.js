/**
 * Utilitários de administração do MySQL compartilhados entre o runtime
 * (backend/src/config/database.js) e as ferramentas db:* (TypeScript).
 */
const mysql = require('mysql2/promise');
const { envBoolean } = require('./env');

function quoteIdentifier(identifier) {
  return `\`${String(identifier).replace(/`/g, '``')}\``;
}

/** Lê as credenciais do MySQL a partir do ambiente com os padrões do projeto. */
function readMysqlEnv() {
  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    databaseName: process.env.DB_NAME || 'uber_fleet_db',
    charset: 'utf8mb4',
    timezone: process.env.DB_TIMEZONE || '-03:00',
    connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT || 10000),
    connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
    sslEnabled: envBoolean(process.env.DB_SSL, false),
    sslRejectUnauthorized: envBoolean(process.env.DB_SSL_REJECT_UNAUTHORIZED, true),
  };
}

/** Opções de conexão do mysql2; `includeDatabase` controla a seleção do schema. */
function connectionOptions(env, includeDatabase = false) {
  const options = {
    host: env.host,
    port: env.port,
    user: env.user,
    password: env.password,
    charset: env.charset,
    timezone: env.timezone,
    connectTimeout: env.connectTimeout,
  };

  if (includeDatabase) options.database = env.databaseName;
  if (env.sslEnabled) {
    options.ssl = { rejectUnauthorized: env.sslRejectUnauthorized };
  }

  return options;
}

/**
 * Garante que o banco configurado exista. Serviços MySQL gerenciados
 * frequentemente não dão permissão de CREATE DATABASE; nesse caso basta
 * validar que o banco já existente pode ser acessado.
 */
async function ensureMysqlDatabase() {
  const env = readMysqlEnv();
  let adminConnection;

  try {
    adminConnection = await mysql.createConnection(connectionOptions(env, false));
    await adminConnection.query(
      `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(env.databaseName)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
    console.log(`✅ Banco MySQL "${env.databaseName}" disponível.`);
  } catch (createError) {
    let databaseConnection;
    try {
      databaseConnection = await mysql.createConnection(connectionOptions(env, true));
      await databaseConnection.ping();
      console.warn(
        `⚠️ Sem permissão para criar o banco; usando "${env.databaseName}" já existente.`,
      );
    } catch (accessError) {
      const error = new Error(
        `Não foi possível criar ou acessar o banco MySQL "${env.databaseName}": ${accessError.message}\n` +
          `   → Verifique se o MySQL está em execução e as credenciais em backend/.env (DB_HOST/DB_USER/DB_PASS).\n` +
          `   → Para rodar sem MySQL, use o modo opcional: DB_CLIENT=sqlite.`,
      );
      error.code = accessError.code || createError.code;
      error.cause = createError;
      throw error;
    } finally {
      if (databaseConnection) await databaseConnection.end();
    }
  } finally {
    if (adminConnection) await adminConnection.end();
  }
}

module.exports = { quoteIdentifier, readMysqlEnv, connectionOptions, ensureMysqlDatabase };
