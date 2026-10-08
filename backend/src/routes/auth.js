const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { addToBlacklist } = require('../config/tokenBlacklist');
const auth = require('../config/auth');
const router = express.Router();
const ADMIN_USER =
  process.env.ADMIN_USER || (process.env.NODE_ENV === 'production' ? null : 'admin');
const ADMIN_PASS_HASH = process.env.ADMIN_PASS_HASH;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;
if (
  process.env.NODE_ENV === 'production' &&
  (!ADMIN_USER || (!ADMIN_PASS_HASH && !ADMIN_PASSWORD))
) {
  throw new Error('Configure ADMIN_USER e ADMIN_PASS_HASH (preferencial) em produção.');
}
const cookieOptions = [
  'Path=/',
  'HttpOnly',
  'SameSite=Lax',
  ...(process.env.NODE_ENV === 'production' ? ['Secure'] : []),
  'Max-Age=28800',
].join('; ');
const clearCookie = `uber99_access_token=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${process.env.NODE_ENV === 'production' ? '; Secure' : ''}`;

router.post('/login', async (req, res) => {
  const username = typeof req.body?.username === 'string' ? req.body.username.trim() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!username || !password || password.length > 200)
    return res.status(400).json({ error: 'Informe usuário e senha válidos.' });
  let valid = false;
  if (username === ADMIN_USER) {
    valid = ADMIN_PASS_HASH
      ? await bcrypt.compare(password, ADMIN_PASS_HASH)
      : password === ADMIN_PASSWORD;
  }
  if (!valid) return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
  const token = jwt.sign({ id: 1, username: ADMIN_USER, role: 'admin' }, auth.effectiveJwtSecret, {
    expiresIn: '8h',
    algorithm: 'HS256',
    issuer: 'uber99',
    audience: 'uber99-panel',
  });
  res.setHeader('Set-Cookie', `uber99_access_token=${encodeURIComponent(token)}; ${cookieOptions}`);
  return res.json({ user: { username: ADMIN_USER, role: 'admin' } });
});

router.post('/logout', (req, res) => {
  const token =
    req.headers.authorization?.match(/^Bearer\s+(.+)$/i)?.[1] ||
    auth.readCookie(req, 'uber99_access_token');
  if (token) addToBlacklist(token);
  res.setHeader('Set-Cookie', clearCookie);
  return res.json({ message: 'Logout realizado com sucesso.' });
});
router.get('/me', require('../config/auth'), (req, res) => {
  res.json({ user: { username: req.username, role: req.role } });
});
module.exports = router;
