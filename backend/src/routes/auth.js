const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { addToBlacklist } = require('../config/tokenBlacklist');

// Para simplificar e permitir que o usuário configure, usaremos variáveis de ambiente
// Em um sistema real, as credenciais estariam no banco de dados.
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS_HASH = process.env.ADMIN_PASS_HASH;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123';

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ error: 'Informe usuário e senha.' });
  }

  let valid = false;
  if (username === ADMIN_USER) {
    if (ADMIN_PASS_HASH) {
      valid = bcrypt.compareSync(password, ADMIN_PASS_HASH);
    } else {
      valid = password === ADMIN_PASSWORD;
    }
  }

  if (!valid) {
    return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
  }

  const token = jwt.sign(
    { id: 1, username: ADMIN_USER },
    process.env.JWT_SECRET || 'secret-key-default-uber99',
    {
      expiresIn: '7d',
    },
  );

  res.json({
    user: { username: ADMIN_USER },
    token,
  });
});

router.post('/logout', (req, res) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    addToBlacklist(token);
  }
  res.status(200).json({ message: 'Logout realizado com sucesso.' });
});

module.exports = router;
