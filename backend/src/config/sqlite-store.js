/**
 * Persistência SQLite (sql.js) compartilhada entre o runtime (database.js)
 * e as ferramentas db:* em TypeScript. O banco é um arquivo .sqlite salvo
 * após cada escrita.
 */
const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');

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

/** Abre (ou cria) o arquivo SQLite, registrando UDFs e foreign keys. */
async function openSqlite(dbPath) {
  const SQL = await initSqlJs();

  if (!fs.existsSync(path.dirname(dbPath))) {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }

  const db = fs.existsSync(dbPath) ? new SQL.Database(fs.readFileSync(dbPath)) : new SQL.Database();

  registerUdfs(db);
  try {
    db.run('PRAGMA foreign_keys = ON;');
  } catch (error) {
    console.warn('⚠️ Não foi possível habilitar foreign keys no SQLite:', error.message);
  }
  return db;
}

/** Persiste o estado em memória para o arquivo e reaplica os UDFs. */
function saveSqlite(db, dbPath) {
  if (!db) return;
  try {
    const data = db.export();
    fs.writeFileSync(dbPath, Buffer.from(data));
    registerUdfs(db);
  } catch (err) {
    console.error(`❌ Erro ao salvar ${path.basename(dbPath)}:`, err.message);
  }
}

/**
 * Executa um SQL com parâmetros posicionais (?) e devolve um formato
 * compatível com o mysql2: [rows, fields] para SELECT e
 * [{ insertId, affectedRows }, fields] para escrita.
 */
function runQuery(db, sql, params = []) {
  const normalizedSql = sql.replace(/\s+FOR\s+UPDATE/gi, '');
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

  return [{ insertId, affectedRows }, []];
}

/**
 * Abre o banco, executa `fn(db)` e persiste o arquivo ao final.
 * Útil para as ferramentas db:* que precisam apenas de uma operação.
 */
async function withSqlite(dbPath, fn) {
  const db = await openSqlite(dbPath);
  try {
    return await fn(db);
  } finally {
    saveSqlite(db, dbPath);
    db.close();
  }
}

module.exports = { registerUdfs, openSqlite, saveSqlite, runQuery, withSqlite };
