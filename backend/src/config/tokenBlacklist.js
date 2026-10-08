// Armazena token -> timestamp de expiração
const blacklistedTokens = new Map();

// Adiciona token e define expiração em 7 dias para evitar vazamento de memória
const addToBlacklist = (token) => {
  const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
  blacklistedTokens.set(token, expiresAt);
};

const isBlacklisted = (token) => {
  if (!blacklistedTokens.has(token)) return false;
  const expiresAt = blacklistedTokens.get(token);
  if (Date.now() > expiresAt) {
    blacklistedTokens.delete(token);
    return false;
  }
  return true;
};

// Limpa tokens expirados periodicamente (a cada 1h)
setInterval(
  () => {
    const now = Date.now();
    for (const [token, expiresAt] of blacklistedTokens.entries()) {
      if (now > expiresAt) {
        blacklistedTokens.delete(token);
      }
    }
  },
  60 * 60 * 1000,
);

module.exports = { addToBlacklist, isBlacklisted };
