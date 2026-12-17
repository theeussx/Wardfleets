const express = require('express');
const router = express.Router();
const LocacaoModel = require('../models/locacaoModel');
const v = require('../utils/validation');
router.get('/', async (req, res) => {
  try {
    if (req.query.status)
      v.enumValue(req.query.status, 'Status', ['ativo', 'finalizado', 'inadimplente']);
    res.json(await LocacaoModel.findAll(req.query));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.get('/vencendo', async (req, res) => {
  try {
    const dias = v.nonNegativeNumber(req.query.dias ?? 1, 'Dias', 365);
    res.json(await LocacaoModel.findVencendoEm(dias));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.get('/inadimplentes', async (req, res) => {
  try {
    res.json(await LocacaoModel.findInadimplentes());
  } catch (e) {
    res.status(500).json({ error: 'Erro ao consultar inadimplentes.' });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const item = await LocacaoModel.findById(v.id(req.params.id));
    if (!item) return res.status(404).json({ error: 'Locação não encontrada.' });
    res.json(item);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
function validar(req, res, next) {
  try {
    v.rejectUnknown(req.body, ['id_motorista', 'id_veiculo', 'tipo_plano', 'data_inicio']);
    req.body.id_motorista = v.id(req.body.id_motorista, 'Motorista');
    req.body.id_veiculo = v.id(req.body.id_veiculo, 'Veículo');
    req.body.tipo_plano = v.enumValue(req.body.tipo_plano, 'Plano', ['semanal', 'mensal']);
    req.body.data_inicio = v.date(req.body.data_inicio, 'Data de início');
    next();
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
}
router.post('/', validar, async (req, res) => {
  try {
    res.status(201).json(await LocacaoModel.create(req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.patch('/:id/finalizar', async (req, res) => {
  try {
    await LocacaoModel.finalizar(v.id(req.params.id));
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
module.exports = router;
