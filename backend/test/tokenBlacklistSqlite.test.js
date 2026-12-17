const assert = require('node:assert/strict');
const { randomBytes } = require('node:crypto');
const test = require('node:test');
const initSqlJs = require('sql.js');
const { runQuery } = require('../src/config/sqlite-store');

test('persiste a revogação de tokens no SQLite e aceita repetir a operação', async () => {
  const SQL = await initSqlJs();
  const sqlite = new SQL.Database();
  const databasePath = require.resolve('../src/config/database');
  const blacklistPath = require.resolve('../src/config/tokenBlacklist');
  const authPath = require.resolve('../src/config/auth');
  const originalInterval = global.setInterval;
  const originalJwtSecret = process.env.JWT_SECRET;
  const originalRefreshSecret = process.env.REFRESH_SECRET;
  require.cache[databasePath] = {
    exports: { client: 'sqlite', query: async (sql, params) => runQuery(sqlite, sql, params) },
  };

  try {
    global.setInterval = () => {};
    const { addToBlacklist, isBlacklisted } = require(blacklistPath);
    global.setInterval = originalInterval;

    assert.equal(await isBlacklisted('sqlite-test-token'), false);
    await addToBlacklist('sqlite-test-token');
    await addToBlacklist('sqlite-test-token');
    assert.equal(await isBlacklisted('sqlite-test-token'), true);
    const [[row]] = runQuery(sqlite, 'SELECT COUNT(*) AS total FROM token_blacklist');
    assert.equal(row.total, 1);

    process.env.JWT_SECRET = randomBytes(32).toString('hex');
    process.env.REFRESH_SECRET = randomBytes(32).toString('hex');
    const { generateAccessToken, generateRefreshToken } = require(authPath);
    const payload = { id: 1, iat: Math.floor(Date.now() / 1000) };
    for (const generateToken of [generateAccessToken, generateRefreshToken]) {
      const issued = generateToken(payload);
      await addToBlacklist(issued);
      assert.equal(await isBlacklisted(issued), true);
      assert.equal(await isBlacklisted(generateToken(payload)), false);
    }
  } finally {
    global.setInterval = originalInterval;
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = originalJwtSecret;
    if (originalRefreshSecret === undefined) delete process.env.REFRESH_SECRET;
    else process.env.REFRESH_SECRET = originalRefreshSecret;
    delete require.cache[databasePath];
    delete require.cache[blacklistPath];
    delete require.cache[authPath];
    sqlite.close();
  }
});
