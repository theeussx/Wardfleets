/**
 * Carrega e adapta o schema do setup.sql (dialeto MySQL) para SQLite.
 * Usado pelo runtime (database.js) e pela ferramenta db:migrate quando
 * DB_CLIENT=sqlite.
 */
const fs = require('fs');
const path = require('path');

const SCHEMA_PATH = path.join(__dirname, '../../../setup.sql');

/** Converte o DDL do setup.sql para o dialeto SQLite e separa os statements. */
function loadSqliteSchemaStatements(schemaPath = SCHEMA_PATH) {
  if (!fs.existsSync(schemaPath)) return [];

  // Remove linhas de comentário antes de separar por ";" — os comentários
  // podem conter pontuação que quebraria a separação.
  const schemaSql = fs
    .readFileSync(schemaPath, 'utf8')
    .split(/\r?\n/)
    .filter((line) => !line.trim().startsWith('--'))
    .join('\n')
    .replace(/INT\s+AUTO_INCREMENT\s+PRIMARY\s+KEY/gi, 'INTEGER PRIMARY KEY AUTOINCREMENT')
    .replace(/AUTO_INCREMENT/gi, 'AUTOINCREMENT')
    .replace(/ENUM\([^)]+\)/gi, 'TEXT')
    .replace(/DECIMAL\(\d+,\s*\d+\)/gi, 'REAL')
    .replace(/DATETIME/gi, 'TEXT')
    .replace(/DATE\s+NOT\s+NULL/gi, 'TEXT NOT NULL')
    .replace(/\)\s*ENGINE=InnoDB\s+DEFAULT\s+CHARSET=utf8mb4\s+COLLATE=utf8mb4_unicode_ci/gi, ')');

  return schemaSql
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);
}

/**
 * Executa o schema de forma idempotente (CREATE TABLE IF NOT EXISTS) em uma
 * instância do sql.js. Retorna a lista de erros, se houver.
 */
function applySqliteSchema(db) {
  const errors = [];
  for (const statement of loadSqliteSchemaStatements()) {
    try {
      db.run(statement);
    } catch (error) {
      errors.push({ statement, message: error.message });
    }
  }
  return errors;
}

module.exports = { SCHEMA_PATH, loadSqliteSchemaStatements, applySqliteSchema };
