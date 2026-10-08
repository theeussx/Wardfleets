const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const { isBlacklisted } = require('./tokenBlacklist');

const isProduction = process.env.NODE_ENV === 'production';
const JWT_SECRET = process.env.JWT_SECRET;
const BOT_API_SECRET = process.env.BOT_API_SECRET;
if (isProduction && (!JWT_SECRET || JWT_SECRET.length < 32))
  throw new Error('JWT_SECRET deve ter pelo menos 32 caracteres em produção.');
if (isProduction && (!BOT_API_SECRET || BOT_API_SECRET.length < 32))
  throw new Error('BOT_API_SECRET deve ter pelo menos 32 caracteres em produção.');
const effectiveJwtSecret = JWT_SECRET || 'desenvolvimento-apenas-jwt-secret-32-caracteres';
const effectiveBotSecret = BOT_API_SECRET || 'desenvolvimento-apenas-bot-secret-32-caracteres';

function secretsMatch(provided, expected) {
  if (!provided || !expected) return false;
  const a = Buffer.from(String(provided));
  const b = Buffer.from(String(expected));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
function readCookie(req, name) {
  const entry = (req.headers.cookie || '')
    .split(';')
    .map((p) => p.trim())
    .find((p) => p.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}
function botRouteAllowed(req) {
  const path = req.path;
  if (req.method === 'GET' && /^\/motoristas\/buscar$/.test(path)) return true;
  if (req.method === 'GET' && /^\/motoristas\/\d+\/pagamentos$/.test(path)) return true;
  if (req.method === 'GET' && /^\/locacoes(?:\/vencendo|\/inadimplentes)?$/.test(path)) return true;
  if (req.method === 'POST' && path === '/pagamentos/gerar-link') return true;
  if (req.method === 'POST' && path === '/manutencoes') return true;
  return false;
}

module.exports = function authMiddleware(req, res, next) {
  const botSecret = req.headers['x-api-secret'];
  if (botSecret && secretsMatch(botSecret, effectiveBotSecret)) {
    if (!botRouteAllowed(req))
      return res.status(403).json({ error: 'Escopo do bot não permitido.' });
    req.userId = 'bot';
    req.authType = 'bot';
    return next();
  }
  const bearer = req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
  const token = bearer || readCookie(req, 'uber99_access_token');
  if (!token) return res.status(401).json({ error: 'Autenticação necessária.' });
  if (isBlacklisted(token)) return res.status(401).json({ error: 'Sessão invalidada.' });
  try {
    const decoded = jwt.verify(token, effectiveJwtSecret, {
      algorithms: ['HS256'],
      issuer: 'uber99',
      audience: 'uber99-panel',
    });
    req.userId = decoded.id;
    req.username = decoded.username;
    req.role = decoded.role || 'admin';
    req.authType = 'jwt';
    return next();
  } catch {
    return res.status(401).json({ error: 'Sessão inválida ou expirada.' });
  }
};
module.exports.effectiveJwtSecret = effectiveJwtSecret;
module.exports.readCookie = readCookie;
