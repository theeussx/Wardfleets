// Blacklist persistente de tokens JWT (usa banco de dados)
const db = require('./database');

const TABLE = 'token_blacklist';
let initPromise;

// Inicializa tabela se não existir
function initBlacklistTable() {
  if (!initPromise) {
    initPromise = (async () => {
      try {
        await db.query(`
          CREATE TABLE IF NOT EXISTS ${TABLE} (
            token_hash CHAR(64) PRIMARY KEY,
            expires_at BIGINT NOT NULL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          )
        `);

        const indexName = `idx_${TABLE}_expires`;
        if (db.client === 'mysql') {
          const [indexes] = await db.query(
            `SELECT 1 FROM information_schema.statistics
             WHERE table_schema = DATABASE()
               AND table_name = ?
               AND index_name = ?
             LIMIT 1`,
            [TABLE, indexName],
          );
          if (!indexes.length) {
            try {
              await db.query(`CREATE INDEX ${indexName} ON ${TABLE} (expires_at)`);
            } catch (err) {
              if (err.code !== 'ER_DUP_KEYNAME') throw err;
            }
          }
        } else {
          await db.query(`CREATE INDEX IF NOT EXISTS ${indexName} ON ${TABLE} (expires_at)`);
        }
      } catch (err) {
        initPromise = null;
        console.error('❌ Erro ao inicializar tabela de blacklist:', err.message);
      }
    })();
  }
  return initPromise;
}

// Hash do token para não armazenar o token completo
function hashToken(token) {
  const crypto = require('crypto');
  return crypto.createHash('sha256').update(token).digest('hex');
}

const addToBlacklist = async (token) => {
  if (!token) return;
  await initBlacklistTable();
  const tokenHash = hashToken(token);
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 dias
  try {
    const values = `INTO ${TABLE} (token_hash, expires_at) VALUES (?, ?)`;
    const sql =
      db.client === 'sqlite'
        ? `INSERT ${values} ON CONFLICT(token_hash) DO NOTHING`
        : `INSERT IGNORE ${values}`;
    await db.query(sql, [tokenHash, expiresAt]);
  } catch (err) {
    console.error('❌ Erro ao adicionar token à blacklist:', err.message);
  }
};

const isBlacklisted = async (token) => {
  if (!token) return false;
  await initBlacklistTable();
  const tokenHash = hashToken(token);
  try {
    const [rows] = await db.query(`SELECT expires_at FROM ${TABLE} WHERE token_hash = ?`, [
      tokenHash,
    ]);
    if (!rows.length) return false;
    const expiresAt = rows[0].expires_at;
    if (Date.now() > expiresAt) {
      // Token expirado, remove da blacklist
      await db.query(`DELETE FROM ${TABLE} WHERE token_hash = ?`, [tokenHash]);
      return false;
    }
    return true;
  } catch (err) {
    console.error('❌ Erro ao verificar blacklist:', err.message);
    return false; // Fail-open para não bloquear usuário legítimo em caso de erro DB
  }
};

// Limpa tokens expirados periodicamente
setInterval(
  async () => {
    try {
      await initBlacklistTable();
      const now = Date.now();
      await db.query(`DELETE FROM ${TABLE} WHERE expires_at < ?`, [now]);
    } catch (err) {
      console.error('❌ Erro na limpeza da blacklist:', err.message);
    }
  },
  60 * 60 * 1000,
); // a cada 1h

module.exports = { addToBlacklist, isBlacklisted };
