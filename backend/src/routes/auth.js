const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require("bcryptjs");
const { addToBlacklist } = require("../config/tokenBlacklist");

// Para simplificar e permitir que o usuário configure, usaremos variáveis de ambiente
// Em um sistema real, as credenciais estariam no banco de dados.
const ADMIN_USER = process.env.ADMIN_USER;
const ADMIN_PASS_HASH = process.env.ADMIN_PASS_HASH;

router.post('/login', (req, res) => {
  const { username, password } = req.body;

  if (!ADMIN_USER || !ADMIN_PASS_HASH) {
    return res.status(500).json({ error: 'Credenciais de administrador não configuradas no servidor.' });
  }

  if (username !== ADMIN_USER || !bcrypt.compareSync(password, ADMIN_PASS_HASH)) {
    return res.status(401).json({ error: 'Usuário ou senha inválidos.' });
  }

  const token = jwt.sign({ id: 1 }, process.env.JWT_SECRET, {
    expiresIn: '1d', // Token expira em 1 dia
  });

  res.json({
    user: { username: ADMIN_USER },
    token
  });
});

router.post("/logout", (req, res) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (token) {
    addToBlacklist(token);
  }
  res.status(200).json({ message: "Logout realizado com sucesso." });
});

module.exports = router;

