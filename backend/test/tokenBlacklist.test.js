const assert = require('node:assert/strict');
const test = require('node:test');

const databasePath = require.resolve('../src/config/database');
const blacklistPath = require.resolve('../src/config/tokenBlacklist');
const originalDatabaseModule = require.cache[databasePath];
const originalBlacklistModule = require.cache[blacklistPath];
const originalSetInterval = global.setInterval;
const calls = [];
const errors = [];

const database = {
  client: 'mysql',
  async query(sql) {
    const statement = sql.trim();
    calls.push(statement);

    if (/^CREATE INDEX IF NOT EXISTS/i.test(statement)) {
      const error = new Error('You have an error in your SQL syntax near IF NOT EXISTS');
      error.code = 'ER_PARSE_ERROR';
      throw error;
    }

    if (/^SELECT 1 FROM information_schema\.statistics/i.test(statement)) {
      return [[], []];
    }

    return [[], []];
  },
};

global.setInterval = () => ({});
require.cache[databasePath] = {
  id: databasePath,
  filename: databasePath,
  loaded: true,
  exports: database,
};
delete require.cache[blacklistPath];
const { isBlacklisted } = require(blacklistPath);
global.setInterval = originalSetInterval;

test('initializes the MySQL blacklist index once without unsupported syntax', async () => {
  const originalConsoleError = console.error;
  console.error = (...args) => errors.push(args);

  try {
    assert.equal(await isBlacklisted('token-a'), false);
    assert.equal(await isBlacklisted('token-b'), false);
    assert.deepEqual(errors, []);
    assert.equal(calls.filter((sql) => /^CREATE TABLE IF NOT EXISTS/i.test(sql)).length, 1);
    assert.equal(calls.filter((sql) => /^CREATE INDEX /i.test(sql)).length, 1);
    assert.ok(calls.some((sql) => /^SELECT 1 FROM information_schema\.statistics/i.test(sql)));
  } finally {
    console.error = originalConsoleError;
    if (originalDatabaseModule) {
      require.cache[databasePath] = originalDatabaseModule;
    } else {
      delete require.cache[databasePath];
    }
    if (originalBlacklistModule) {
      require.cache[blacklistPath] = originalBlacklistModule;
    } else {
      delete require.cache[blacklistPath];
    }
  }
});
