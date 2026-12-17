const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { envBoolean, resolveClient, shouldSeedDatabase, validateSecrets } = require('./env');

// Valida segredos críticos na inicialização
validateSecrets();
const { readMysqlEnv, connectionOptions, ensureMysqlDatabase } = require('./mysql-admin');
const { applySqliteSchema } = require('./sqlite-schema');
const { openSqlite, saveSqlite, runQuery } = require('./sqlite-store');
const { seedDatabase } = require('./seed');

// MySQL é o banco principal; SQLite é opcional via DB_CLIENT=sqlite.
const CLIENT = resolveClient();
const USE_MYSQL = CLIENT === 'mysql';

let dbPool;

if (USE_MYSQL) {
  const mysql = require('mysql2/promise');
  const env = readMysqlEnv();

  let mysqlPool = null;
  let initPromise = null;

  async function runDrizzleMigrations(pool) {
    // As migrações do MySQL são gerenciadas pelo Drizzle ORM:
    // gere com `npm run db:generate` e aplique com `npm run db:migrate`.
    const { drizzle } = await import('drizzle-orm/mysql2');
    const { migrate } = await import('drizzle-orm/mysql2/migrator');
    const migrationsFolder = path.join(__dirname, '../../drizzle');
    await migrate(drizzle(pool), { migrationsFolder });
    console.log('✅ Migrações Drizzle aplicadas no MySQL.');
  }

  async function initMysql() {
    // Enquanto a preparação estiver em andamento, todas as consultas aguardam
    // a mesma Promise e nunca acessam tabelas antes do fim das migrações.
    if (initPromise) return initPromise;
    if (mysqlPool) return mysqlPool;

    initPromise = (async () => {
      await ensureMysqlDatabase();

      mysqlPool = mysql.createPool({
        ...connectionOptions(env, true),
        waitForConnections: true,
        connectionLimit: env.connectionLimit,
        queueLimit: 0,
      });

      const connection = await mysqlPool.getConnection();
      try {
        await connection.ping();
      } finally {
        connection.release();
      }

      if (envBoolean(process.env.DB_AUTO_MIGRATE, true)) {
        await runDrizzleMigrations(mysqlPool);
      } else {
        console.warn('⚠️ Migrações automáticas do MySQL desativadas por DB_AUTO_MIGRATE=false.');
      }

      if (shouldSeedDatabase(CLIENT)) {
        await seedDatabase({
          query: (sql, params) => mysqlPool.query(sql, params),
        });
      }

      console.log('✅ MySQL conectado e pronto para uso.');
      return mysqlPool;
    })();

    return initPromise;
  }

  dbPool = {
    client: 'mysql',
    initialize: initMysql,
    query: async (sql, params) => {
      const pool = await initMysql();
      return pool.query(sql, params);
    },
    getConnection: async () => {
      const pool = await initMysql();
      return pool.getConnection();
    },
    end: async () => {
      if (mysqlPool) {
        await mysqlPool.end();
        mysqlPool = null;
        initPromise = null;
      }
    },
  };
} else {
  // ── Motor SQLite Embutido (sql.js) com persistência em arquivo ──
  const dataDir = path.join(__dirname, '../../data');
  const dbPath = path.join(dataDir, 'database.sqlite');

  let sqliteDb = null;
  let initPromise = null;

  async function initSqlite() {
    if (sqliteDb) return sqliteDb;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      const arquivoExistente = fs.existsSync(dbPath);
      sqliteDb = await openSqlite(dbPath);
      console.log(
        arquivoExistente
          ? '✅ SQLite embutido conectado (arquivo existente).'
          : '✅ SQLite embutido conectado (novo banco criado).',
      );

      // Executa a criação idempotente das tabelas do setup.sql.
      const errors = applySqliteSchema(sqliteDb);
      for (const error of errors) {
        console.warn('⚠️ Aviso ao executar schema SQLite:', error.message);
      }

      if (shouldSeedDatabase(CLIENT)) {
        await seedDatabase({
          query: (sql, params) => runSqliteQuery(sql, params),
        });
      }

      saveToDisk();
      return sqliteDb;
    })();

    return initPromise;
  }

  function saveToDisk() {
    saveSqlite(sqliteDb, dbPath);
  }

  async function runSqliteQuery(sql, params = []) {
    const db = await initSqlite();
    const result = runQuery(db, sql, params);
    const isSelect = /^\s*(SELECT|PRAGMA|EXPLAIN|WITH)/i.test(sql);
    if (!isSelect) saveToDisk();
    return result;
  }

  dbPool = {
    client: 'sqlite',
    initialize: initSqlite,
    query: async (sql, params) => runSqliteQuery(sql, params),
    getConnection: async () => {
      await initSqlite();
      return {
        query: async (sql, params) => runSqliteQuery(sql, params),
        beginTransaction: async () => {
          try {
            await runSqliteQuery('BEGIN TRANSACTION');
          } catch (error) {}
        },
        commit: async () => {
          try {
            await runSqliteQuery('COMMIT');
          } catch (error) {}
        },
        rollback: async () => {
          try {
            await runSqliteQuery('ROLLBACK');
          } catch (error) {}
        },
        release: () => {},
      };
    },
    end: async () => {
      if (!sqliteDb) return;
      saveToDisk();
      sqliteDb.close();
      sqliteDb = null;
      initPromise = null;
    },
  };
}

module.exports = dbPool;
