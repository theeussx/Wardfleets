const crypto = require('crypto');

function envBoolean(value, defaultValue = false) {
  if (value === undefined || value === '') return defaultValue;
  return value === 'true' || value === '1';
}

function generateSecureSecret(length = 32) {
  return crypto.randomBytes(length).toString('base64');
}

function resolveClient() {
  const client = process.env.DB_CLIENT?.toLowerCase();
  if (client === 'sqlite' || client === 'mysql') return client;
  console.warn('⚠️ DB_CLIENT inválido ou não definido. Usando "mysql" como padrão.');
  return 'mysql';
}

function shouldSeedDatabase(client) {
  if (client === 'sqlite') return envBoolean(process.env.DB_SEED, true);
  return envBoolean(process.env.DB_SEED, false);
}

function requireEnv(name, isRequired = true) {
  const value = process.env[name];
  if (!value && isRequired) {
    throw new Error(`Variável de ambiente obrigatória não definida: ${name}`);
  }
  return value;
}

// Validação de segredos críticos
function validateSecrets() {
  const errors = [];
  const warnings = [];

  // JWT_SECRET
  const jwtSecret = process.env.JWT_SECRET;
  if (
    !jwtSecret ||
    jwtSecret.length < 32 ||
    jwtSecret.includes('default') ||
    jwtSecret.includes('gere_um')
  ) {
    errors.push(
      'JWT_SECRET deve ter pelo menos 32 caracteres e ser único (não use valores padrão).',
    );
  }

  // REFRESH_SECRET
  const refreshSecret = process.env.REFRESH_SECRET;
  if (
    !refreshSecret ||
    refreshSecret.length < 32 ||
    refreshSecret.includes('default') ||
    refreshSecret.includes('gere_um')
  ) {
    errors.push('REFRESH_SECRET deve ter pelo menos 32 caracteres e ser único.');
  }

  // BOT_API_SECRET
  const botSecret = process.env.BOT_API_SECRET;
  if (
    !botSecret ||
    botSecret.length < 32 ||
    botSecret.includes('default') ||
    botSecret.includes('gere_um')
  ) {
    errors.push('BOT_API_SECRET deve ter pelo menos 32 caracteres e ser único.');
  }

  // ADMIN_PASS_HASH
  if (!process.env.ADMIN_PASS_HASH) {
    errors.push(
      "ADMIN_PASS_HASH é obrigatório. Gere com: node -e \"console.log(require('bcryptjs').hashSync('sua_senha', 12))\"",
    );
  }

  // FRONTEND_URL para CORS
  if (!process.env.FRONTEND_URL) {
    warnings.push('FRONTEND_URL não definido. CORS pode não funcionar corretamente.');
  }

  if (errors.length > 0) {
    console.error('❌ Erros de configuração de segurança:');
    errors.forEach((e) => console.error(`  - ${e}`));
    if (process.env.NODE_ENV === 'production') {
      process.exit(1);
    }
  }

  if (warnings.length > 0) {
    console.warn('⚠️ Avisos de configuração:');
    warnings.forEach((w) => console.warn(`  - ${w}`));
  }
}

module.exports = {
  envBoolean,
  generateSecureSecret,
  resolveClient,
  shouldSeedDatabase,
  requireEnv,
  validateSecrets,
};
