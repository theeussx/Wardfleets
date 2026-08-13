const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { isBlacklisted } = require('./tokenBlacklist');

const JWT_SECRET = process.env.JWT_SECRET || 'secret-key-default-uber99';
const BOT_API_SECRET = process.env.BOT_API_SECRET || 'secret-bot-uber99';

function secretsMatch(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

const authMiddleware = (req, res, next) => {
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

  if (isBlacklisted(token)) {
    return res.status(401).json({ error: 'Token invalidado.' });
  }

  if (!/^Bearer$/i.test(scheme)) {
    return res.status(401).json({ error: 'Token malformatado.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).json({ error: 'Token inválido.' });
    }

    req.userId = decoded.id;
    req.authType = 'jwt';
    return next();
  });
};

module.exports = authMiddleware;
