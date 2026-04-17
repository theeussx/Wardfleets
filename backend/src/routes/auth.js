const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Para simplificar e permitir que o usuário configure, usaremos variáveis de ambiente
// Em um sistema real, as credenciais estariam no banco de dados.
const ADMIN_USER = process.env.ADMIN_USER || 'admin';
const ADMIN_PASS_HASH = process.env.ADMIN_PASS_HASH || bcrypt.hashSync('admin123', 8);

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (username !== ADMIN_USER || !bcrypt.compareSync(password, ADMIN_PASS_HASH)) {
    return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
  }

  const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET || 'fallback_secret_mudar_em_producao', {
    expiresIn: '1d', // Token expira em 1 dia
  });

  res.json({
    user: { username: ADMIN_USER },
    token
  });
});

module.exports = router;
