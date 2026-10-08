const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const MIGRATIONS_TABLE = 'schema_migrations';
const migrationsDirectory = path.join(__dirname, 'migrations');

function loadMigrations() {
  if (!fs.existsSync(migrationsDirectory)) return [];

  return fs
    .readdirSync(migrationsDirectory)
    .filter((file) => /^\d+.*\.js$/.test(file))
    .sort((a, b) => a.localeCompare(b))
    .map((file) => {
      const migration = require(path.join(migrationsDirectory, file));
      if (!migration.id || typeof migration.up !== 'function') {
        throw new Error(`Migração inválida: ${file}. Informe "id" e a função "up".`);
      }
      return { ...migration, file };
    });
}

async function runMigrations(pool, databaseName) {
  const connection = await pool.getConnection();
  const lockHash = crypto.createHash('sha256').update(databaseName).digest('hex').slice(0, 32);
  const lockName = `uber99_migrations_${lockHash}`;
  let lockAcquired = false;

  try {
    // Impede duas instâncias da API de alterarem o schema ao mesmo tempo.
    const [lockRows] = await connection.query('SELECT GET_LOCK(?, 60) AS acquired', [lockName]);
    lockAcquired = Number(lockRows[0]?.acquired) === 1;
    if (!lockAcquired) {
      throw new Error('Tempo esgotado aguardando o bloqueio das migrações MySQL.');
    }

    await connection.query(`
      CREATE TABLE IF NOT EXISTS ${MIGRATIONS_TABLE} (
        id VARCHAR(150) NOT NULL PRIMARY KEY,
        description VARCHAR(255) NULL,
        applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);

    const [rows] = await connection.query(`SELECT id FROM ${MIGRATIONS_TABLE}`);
    const appliedMigrations = new Set(rows.map((row) => row.id));
    const migrations = loadMigrations();
    let appliedCount = 0;

    for (const migration of migrations) {
      if (appliedMigrations.has(migration.id)) continue;

      console.log(
        `🔄 Aplicando migração MySQL ${migration.id}: ${migration.description || migration.file}`,
      );

      // DDL no MySQL pode fazer commit implícito. Cada migração deve ser
      // idempotente para poder ser executada novamente caso seja interrompida.
      await migration.up(connection, { databaseName });
      await connection.query(`INSERT INTO ${MIGRATIONS_TABLE} (id, description) VALUES (?, ?)`, [
        migration.id,
        migration.description || null,
      ]);
      appliedCount += 1;
    }

    if (appliedCount === 0) {
      console.log('✅ Estrutura MySQL já está atualizada.');
    } else {
      console.log(`✅ MySQL atualizado: ${appliedCount} migração(ões) aplicada(s).`);
    }
  } finally {
    if (lockAcquired) {
      try {
        await connection.query('SELECT RELEASE_LOCK(?)', [lockName]);
      } catch (error) {
        console.warn('⚠️ Não foi possível liberar o bloqueio das migrações:', error.message);
      }
    }
    connection.release();
  }
}

module.exports = { runMigrations, loadMigrations };
