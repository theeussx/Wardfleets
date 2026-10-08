// routes/locacoes.js
const express = require('express');
const router = express.Router();
const LocacaoModel = require('../models/locacaoModel');

router.get('/', async (req, res) => {
  try {
    res.json(await LocacaoModel.findAll(req.query));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/vencendo', async (req, res) => {
  try {
    const dias = parseInt(req.query.dias) || 1;
    res.json(await LocacaoModel.findVencendoEm(dias));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/inadimplentes', async (req, res) => {
  try {
    res.json(await LocacaoModel.findInadimplentes());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const l = await LocacaoModel.findById(req.params.id);
    if (!l) return res.status(404).json({ error: 'Locação não encontrada.' });
    res.json(l);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function validarLocacao(req, res, next) {
  const { id_motorista, id_veiculo, tipo_plano, data_inicio } = req.body;
  if (!id_motorista || !id_veiculo || !tipo_plano || !data_inicio) {
    return res
      .status(400)
      .json({ error: 'Motorista, veículo, plano e data de início são obrigatórios.' });
  }
  if (!['semanal', 'mensal'].includes(tipo_plano)) {
    return res.status(400).json({ error: 'Tipo de plano inválido.' });
  }
  next();
}

router.post('/', validarLocacao, async (req, res) => {
  try {
    res.status(201).json(await LocacaoModel.create(req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id/finalizar', async (req, res) => {
  try {
    await LocacaoModel.finalizar(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
