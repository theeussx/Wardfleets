const fs = require('fs');
const path = require('path');
require('dotenv').config();

const { seedDatabase } = require('./seed');
const { runMigrations } = require('./migrate');

const USE_MYSQL = String(process.env.DB_CLIENT || 'sqlite').toLowerCase() === 'mysql';

function envBoolean(value, defaultValue) {
  if (value === undefined || value === null || value === '') return defaultValue;
  return ['1', 'true', 'yes', 'sim', 'on'].includes(String(value).toLowerCase());
}

function shouldSeedDatabase() {
  // Mantém o modo demonstração do SQLite. No MySQL, dados fictícios só são
  // inseridos quando o administrador habilitar DB_SEED=true explicitamente.
  return envBoolean(process.env.DB_SEED, !USE_MYSQL);
}

let dbPool;

if (USE_MYSQL) {
  const mysql = require('mysql2/promise');

  const databaseName = process.env.DB_NAME || 'uber_fleet_db';
  const sslEnabled = envBoolean(process.env.DB_SSL, false);
  let mysqlPool = null;
  let initPromise = null;

  function quoteIdentifier(identifier) {
    return `\`${String(identifier).replace(/`/g, '``')}\``;
  }

  function connectionOptions(includeDatabase = false) {
    const options = {
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT || 3306),
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASS || '',
      charset: 'utf8mb4',
      timezone: process.env.DB_TIMEZONE || '-03:00',
      connectTimeout: Number(process.env.DB_CONNECT_TIMEOUT || 10000),
    };

    if (includeDatabase) options.database = databaseName;
    if (sslEnabled) {
      options.ssl = {
        rejectUnauthorized: envBoolean(process.env.DB_SSL_REJECT_UNAUTHORIZED, true),
      };
    }

    return options;
  }

  async function ensureMysqlDatabase() {
    let adminConnection;

    try {
      adminConnection = await mysql.createConnection(connectionOptions(false));
      await adminConnection.query(
        `CREATE DATABASE IF NOT EXISTS ${quoteIdentifier(databaseName)} CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
      );
      console.log(`✅ Banco MySQL "${databaseName}" disponível.`);
    } catch (createError) {
      // Serviços MySQL gerenciados frequentemente não dão permissão de CREATE
      // DATABASE, mas já entregam o banco criado. Nesse caso, basta validar que
      // o banco configurado pode ser acessado.
      let databaseConnection;
      try {
        databaseConnection = await mysql.createConnection(connectionOptions(true));
        await databaseConnection.ping();
        console.warn(`⚠️ Sem permissão para criar o banco; usando "${databaseName}" já existente.`);
      } catch (accessError) {
        const error = new Error(
          `Não foi possível criar ou acessar o banco MySQL "${databaseName}": ${accessError.message}`,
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

  async function initMysql() {
    // Enquanto a preparação estiver em andamento, todas as consultas aguardam
    // a mesma Promise e nunca acessam tabelas antes do fim das migrações.
    if (initPromise) return initPromise;
    if (mysqlPool) return mysqlPool;

    initPromise = (async () => {
      await ensureMysqlDatabase();

      mysqlPool = mysql.createPool({
        ...connectionOptions(true),
        waitForConnections: true,
        connectionLimit: Number(process.env.DB_CONNECTION_LIMIT || 10),
        queueLimit: 0,
      });

      const connection = await mysqlPool.getConnection();
      try {
        await connection.ping();
      } finally {
        connection.release();
      }

      if (envBoolean(process.env.DB_AUTO_MIGRATE, true)) {
        await runMigrations(mysqlPool, databaseName);
      } else {
        console.warn('⚠️ Migrações automáticas do MySQL desativadas por DB_AUTO_MIGRATE=false.');
      }

      if (shouldSeedDatabase()) {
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
  const initSqlJs = require('sql.js');

  const dataDir = path.join(__dirname, '../../data');
  const dbPath = path.join(dataDir, 'database.sqlite');

  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }

  let sqliteDb = null;
  let initPromise = null;

  function registerUdfs(db) {
    if (!db) return;
    try {
      db.create_function('MONTH', (dt) => {
        if (!dt) return null;
        const match = String(dt).match(/\b\d{4}-(\d{2})/);
        return match ? parseInt(match[1], 10) : null;
      });

      db.create_function('YEAR', (dt) => {
        if (!dt) return null;
        const match = String(dt).match(/\b(\d{4})/);
        return match ? parseInt(match[1], 10) : null;
      });

      db.create_function('CURDATE', () => {
        return new Date().toISOString().substring(0, 10);
      });

      db.create_function('NOW', () => {
        const d = new Date();
        return d.toISOString().replace('T', ' ').substring(0, 19);
      });

      db.create_function('DATE_FORMAT', (dt, fmt) => {
        if (!dt) return null;
        const str = String(dt);
        if (fmt === '%Y-%m') return str.substring(0, 7);
        if (fmt === '%Y-%m-%d') return str.substring(0, 10);
        return str;
      });

      db.create_function('DATEDIFF', (d1, d2) => {
        if (!d1 || !d2) return null;
        return Math.round((new Date(d1) - new Date(d2)) / (1000 * 60 * 60 * 24));
      });
    } catch (err) {
      console.warn('⚠️ Erro ao registrar UDFs no SQLite:', err.message);
    }
  }

  async function initSqlite() {
    if (sqliteDb) return sqliteDb;
    if (initPromise) return initPromise;

    initPromise = (async () => {
      const SQL = await initSqlJs();

      if (fs.existsSync(dbPath)) {
        const fileBuffer = fs.readFileSync(dbPath);
        sqliteDb = new SQL.Database(fileBuffer);
        console.log('✅ SQLite embutido conectado (arquivo existente).');
      } else {
        sqliteDb = new SQL.Database();
        console.log('✅ SQLite embutido conectado (novo banco criado).');
      }

      registerUdfs(sqliteDb);

      try {
        sqliteDb.run('PRAGMA foreign_keys = ON;');
      } catch (error) {
        console.warn('⚠️ Não foi possível habilitar foreign keys no SQLite:', error.message);
      }

      // Executa a criação idempotente das tabelas do setup.sql.
      const schemaPath = path.join(__dirname, '../../../setup.sql');
      if (fs.existsSync(schemaPath)) {
        let schemaSql = fs.readFileSync(schemaPath, 'utf8');
        schemaSql = schemaSql
          .replace(/INT\s+AUTO_INCREMENT\s+PRIMARY\s+KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
          .replace(/AUTO_INCREMENT/gi, 'AUTOINCREMENT')
          .replace(/ENUM\([^)]+\)/gi, 'TEXT')
          .replace(/DECIMAL\(\d+,\s*\d+\)/gi, 'REAL')
          .replace(/DATETIME/gi, 'TEXT')
          .replace(/DATE\s+NOT\s+NULL/gi, 'TEXT NOT NULL')
          .replace(
            /\)\s*ENGINE=InnoDB\s+DEFAULT\s+CHARSET=utf8mb4\s+COLLATE=utf8mb4_unicode_ci/gi,
            ')',
          );

        const statements = schemaSql
          .split(';')
          .map((s) => s.trim())
          .filter(Boolean);
        for (const statement of statements) {
          try {
            sqliteDb.run(statement);
          } catch (error) {
            console.warn('⚠️ Aviso ao executar schema SQLite:', error.message);
          }
        }
      }

      if (shouldSeedDatabase()) {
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
    if (!sqliteDb) return;
    try {
      const data = sqliteDb.export();
      fs.writeFileSync(dbPath, Buffer.from(data));
      registerUdfs(sqliteDb);
    } catch (err) {
      console.error('❌ Erro ao salvar database.sqlite:', err.message);
    }
  }

  async function runSqliteQuery(sql, params = []) {
    const db = await initSqlite();

    let normalizedSql = sql.replace(/\s+FOR\s+UPDATE/gi, '');
    const cleanParams = (params || []).map((param) => (param === undefined ? null : param));
    const isSelect = /^\s*(SELECT|PRAGMA|EXPLAIN|WITH)/i.test(normalizedSql);

    if (isSelect) {
      const statement = db.prepare(normalizedSql);
      statement.bind(cleanParams);

      const rows = [];
      while (statement.step()) {
        rows.push(statement.getAsObject());
      }
      statement.free();
      return [rows, []];
    }

    db.run(normalizedSql, cleanParams);
    const affectedRows = db.getRowsModified();
    let insertId = null;

    if (/^\s*INSERT/i.test(normalizedSql)) {
      try {
        const result = db.exec('SELECT last_insert_rowid() as id');
        if (result?.[0]?.values?.[0]) {
          insertId = result[0].values[0][0];
        }
      } catch (error) {
        console.warn('⚠️ Não foi possível obter o ID inserido no SQLite:', error.message);
      }
    }

    saveToDisk();
    return [{ insertId, affectedRows }, []];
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
