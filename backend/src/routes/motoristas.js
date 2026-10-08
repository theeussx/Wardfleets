const express = require('express');
const router = express.Router();
const MotoristaModel = require('../models/motoristaModel');
const { variantesNumeroWhatsapp, normalizarParaCadastro } = require('../utils/telefone');

function validarMotorista(req, res, next) {
  const { nome, whatsapp, cpf, cnh } = req.body;
  if (!nome || !whatsapp || !cpf || !cnh) {
    return res.status(400).json({ error: 'Nome, WhatsApp, CPF e CNH são obrigatórios.' });
  }
  req.body.nome = String(nome).trim();
  if (!variantesNumeroWhatsapp(whatsapp).length) {
    return res
      .status(400)
      .json({ error: 'Número de WhatsApp deve conter o DDD e pelo menos 10 dígitos.' });
  }
  req.body.whatsapp = normalizarParaCadastro(whatsapp);
  req.body.cpf = String(cpf).trim();
  req.body.cnh = String(cnh).trim();
  next();
}

router.get('/', async (req, res) => {
  try {
    res.json(await MotoristaModel.findAll(req.query.search));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/buscar', async (req, res) => {
  try {
    const { whatsapp } = req.query;
    if (!whatsapp) return res.status(400).json({ error: 'WhatsApp não informado.' });
    const m = await MotoristaModel.findByWhatsapp(whatsapp);
    res.json(m);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const m = await MotoristaModel.findById(req.params.id);
    if (!m) return res.status(404).json({ error: 'Motorista não encontrado.' });
    res.json(m);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/pagamentos', async (req, res) => {
  try {
    res.json(await MotoristaModel.getHistoricoPagamentos(req.params.id));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', validarMotorista, async (req, res) => {
  try {
    res.status(201).json(await MotoristaModel.create(req.body));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY' || err.message?.includes('UNIQUE')) {
      return res.status(400).json({ error: 'CPF, CNH ou WhatsApp já cadastrado no sistema.' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', validarMotorista, async (req, res) => {
  try {
    res.json(await MotoristaModel.update(req.params.id, req.body));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await MotoristaModel.delete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
