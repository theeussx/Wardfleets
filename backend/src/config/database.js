const fs = require('fs');
const path = require('path');
require('dotenv').config();

const USE_MYSQL = process.env.DB_CLIENT === 'mysql';

let dbPool;

if (USE_MYSQL) {
  const mysql = require('mysql2/promise');
  dbPool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASS || '',
    database: process.env.DB_NAME || 'uber_fleet_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    timezone: '-03:00',
  });

  dbPool.getConnection()
    .then(conn => {
      console.log('✅ MySQL conectado com sucesso!');
      conn.release();
    })
    .catch(err => {
      console.error('❌ Erro ao conectar MySQL:', err.message);
    });

} else {
  // ── Motor SQLite Embutido (sql.js) de Alta Performance com Persistência em Arquivo ──
  const initSqlJs = require('sql.js');
  const { seedDatabase } = require('./seed');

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
      db.create_function('MONTH', dt => {
        if (!dt) return null;
        const match = String(dt).match(/\b\d{4}-(\d{2})/);
        return match ? parseInt(match[1], 10) : null;
      });

      db.create_function('YEAR', dt => {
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

      // Habilita foreign keys
      try {
        sqliteDb.run('PRAGMA foreign_keys = ON;');
      } catch (e) {}

      // Executa criação de tabelas (setup.sql adaptado)
      const schemaPath = path.join(__dirname, '../../../setup.sql');
      if (fs.existsSync(schemaPath)) {
        let schemaSql = fs.readFileSync(schemaPath, 'utf8');
        // Tradução de tipos e sintaxe MySQL para SQLite
        schemaSql = schemaSql
          .replace(/INT\s+AUTO_INCREMENT\s+PRIMARY\s+KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
          .replace(/AUTO_INCREMENT/gi, 'AUTOINCREMENT')
          .replace(/ENUM\([^)]+\)/gi, 'TEXT')
          .replace(/DECIMAL\(\d+,\s*\d+\)/gi, 'REAL')
          .replace(/DATETIME/gi, 'TEXT')
          .replace(/DATE\s+NOT\s+NULL/gi, 'TEXT NOT NULL');

        const statements = schemaSql.split(';').map(s => s.trim()).filter(s => s.length > 0);
        for (const stmt of statements) {
          try {
            sqliteDb.run(stmt);
          } catch (e) {
            console.warn('⚠️ Aviso ao executar schema:', e.message);
          }
        }
      }

      // Popula o banco com seed data se estiver vazio
      await seedDatabase({
        query: (sql, params) => runSqliteQuery(sql, params)
      });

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

    // Normalização SQL para compatibilidade com SQLite
    let normSql = sql.replace(/\s+FOR\s+UPDATE/gi, '');

    // Sanitiza params para não ter undefined
    const cleanParams = (params || []).map(p => p === undefined ? null : p);

    const isSelect = /^\s*(SELECT|PRAGMA|EXPLAIN|WITH)/i.test(normSql);

    if (isSelect) {
      const stmt = db.prepare(normSql);
      stmt.bind(cleanParams);

      const rows = [];
      while (stmt.step()) {
        const row = stmt.getAsObject();
        rows.push(row);
      }
      stmt.free();
      return [rows, []];
    } else {
      // Modificações (INSERT, UPDATE, DELETE, etc.)
      db.run(normSql, cleanParams);
      const affectedRows = db.getRowsModified();
      let insertId = null;

      if (/^\s*INSERT/i.test(normSql)) {
        try {
          const res = db.exec('SELECT last_insert_rowid() as id');
          if (res && res[0] && res[0].values && res[0].values[0]) {
            insertId = res[0].values[0][0];
          }
        } catch (e) {}
      }

      saveToDisk();
      return [{ insertId, affectedRows }, []];
    }
  }

  dbPool = {
    query: async (sql, params) => {
      return runSqliteQuery(sql, params);
    },
    getConnection: async () => {
      await initSqlite();
      return {
        query: async (sql, params) => runSqliteQuery(sql, params),
        beginTransaction: async () => {
          try { await runSqliteQuery('BEGIN TRANSACTION'); } catch (e) {}
        },
        commit: async () => {
          try { await runSqliteQuery('COMMIT'); } catch (e) {}
        },
        rollback: async () => {
          try { await runSqliteQuery('ROLLBACK'); } catch (e) {}
        },
        release: () => {},
      };
    },
  };
}

module.exports = dbPool;
