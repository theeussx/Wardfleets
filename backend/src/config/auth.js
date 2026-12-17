const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { isBlacklisted, addToBlacklist } = require('./tokenBlacklist');

const JWT_SECRET = process.env.JWT_SECRET;
const REFRESH_SECRET = process.env.REFRESH_SECRET;
const BOT_API_SECRET = process.env.BOT_API_SECRET;

if (!JWT_SECRET || !REFRESH_SECRET) {
  throw new Error('JWT_SECRET e REFRESH_SECRET são obrigatórios no .env');
}

function secretsMatch(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function generateAccessToken(payload) {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: '15m', jwtid: crypto.randomUUID() });
}

function generateRefreshToken(payload) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: '7d', jwtid: crypto.randomUUID() });
}

function verifyAccessToken(token) {
  return jwt.verify(token, JWT_SECRET);
}

function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET);
}

const authMiddleware = async (req, res, next) => {
  // Bot WhatsApp autentica com a chave compartilhada (não usa JWT do painel)
  const botSecret = req.headers['x-api-secret'];
  if (botSecret && secretsMatch(botSecret, BOT_API_SECRET)) {
    req.userId = 'bot';
    req.authType = 'bot';
    return next();
  }

  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido.' });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2) {
    return res.status(401).json({ error: 'Erro no token.' });
  }

  const [scheme, token] = parts;

  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ error: 'Token malformatado.' });
  }

  // Verifica blacklist
  if (await isBlacklisted(token)) {
    return res.status(401).json({ error: 'Token invalidado.' });
  }

  try {
    const decoded = verifyAccessToken(token);
    req.userId = decoded.id;
    req.username = decoded.username;
    req.authType = 'jwt';
    return next();
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expirado.', code: 'TOKEN_EXPIRED' });
    }
    return res.status(401).json({ error: 'Token inválido.' });
  }
};

module.exports = {
  authMiddleware,
  generateAccessToken,
  generateRefreshToken,
  verifyAccessToken,
  verifyRefreshToken,
  addToBlacklist,
};
