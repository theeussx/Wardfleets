const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const {
  authMiddleware,
  generateAccessToken,
  generateRefreshToken,
  addToBlacklist,
} = require('../config/auth');

const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS_HASH = process.env.ADMIN_PASS_HASH;

if (!ADMIN_PASS_HASH) {
  throw new Error('ADMIN_PASS_HASH é obrigatório no .env');
}

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 dias
  path: '/',
};

function setTokenCookies(res, accessToken, refreshToken) {
  res.cookie('access_token', accessToken, { ...COOKIE_OPTIONS, maxAge: 15 * 60 * 1000 });
  res.cookie('refresh_token', refreshToken, COOKIE_OPTIONS);
}

function clearTokenCookies(res) {
  res.clearCookie('access_token', { ...COOKIE_OPTIONS, maxAge: 0 });
  res.clearCookie('refresh_token', { ...COOKIE_OPTIONS, maxAge: 0 });
}

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Informe usuário e senha.' });
  }

  let valid = false;
  if (username === ADMIN_USER) {
    valid = bcrypt.compareSync(password, ADMIN_PASS_HASH);
  }

  if (!valid) {
    // Log de tentativa falha (auditoria)
    console.warn(`🔐 Tentativa de login falhou: usuário="${username}" ip="${req.ip}"`);
    return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
  }

  const payload = { id: 1, username: ADMIN_USER };
  const accessToken = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);

  // Log de sucesso
  console.info(`✅ Login bem-sucedido: usuário="${ADMIN_USER}" ip="${req.ip}"`);

  setTokenCookies(res, accessToken, refreshToken);

  res.json({
    user: { username: ADMIN_USER },
    accessToken, // Para o frontend usar no header Authorization
    // refreshToken NÃO volta no body - só no cookie httpOnly
  });
});

router.post('/refresh', async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;

  if (!refreshToken) {
    return res.status(401).json({ error: 'Refresh token não fornecido.' });
  }

  try {
    const { verifyRefreshToken } = require('../config/auth');
    const decoded = verifyRefreshToken(refreshToken);

    // Rotação de refresh token: invalida o antigo, emite novo par
    await addToBlacklist(refreshToken);

    const payload = { id: decoded.id, username: decoded.username };
    const newAccessToken = generateAccessToken(payload);
    const newRefreshToken = generateRefreshToken(payload);

    setTokenCookies(res, newAccessToken, newRefreshToken);

    res.json({ accessToken: newAccessToken });
  } catch (err) {
    clearTokenCookies(res);
    return res
      .status(401)
      .json({ error: 'Refresh token inválido ou expirado.', code: 'REFRESH_FAILED' });
  }
});

router.get('/me', authMiddleware, (req, res) => {
  res.json({ user: { username: req.username, id: req.userId } });
});

router.post('/logout', async (req, res) => {
  const accessToken = req.headers.authorization?.split(' ')[1];
  const refreshToken = req.cookies?.refresh_token;

  if (accessToken) {
    await addToBlacklist(accessToken);
  }
  if (refreshToken) {
    await addToBlacklist(refreshToken);
  }

  clearTokenCookies(res);
  console.info(`👋 Logout: usuário="${req.username}" ip="${req.ip}"`);
  res.status(200).json({ message: 'Logout realizado com sucesso.' });
});

module.exports = router;
