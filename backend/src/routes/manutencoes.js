const express = require('express');
const router = express.Router();
const ManutencaoModel = require('../models/manutencaoModel');
const controller = require('../controllers/manutencaoController');
const v = require('../utils/validation');
router.get('/', async (req, res) => {
  try {
    if (req.query.status)
      v.enumValue(req.query.status, 'Status', [
        'pendente',
        'em_andamento',
        'concluido',
        'cancelado',
      ]);
    res.json(await ManutencaoModel.findAll(req.query));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const item = await ManutencaoModel.findById(v.id(req.params.id));
    if (!item) return res.status(404).json({ error: 'Manutenção não encontrada.' });
    res.json(item);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.post('/', async (req, res) => {
  try {
    v.rejectUnknown(req.body, ['id_veiculo', 'descricao_problema', 'custo_estimado']);
    req.body.id_veiculo = v.id(req.body.id_veiculo, 'Veículo');
    req.body.descricao_problema = v.text(req.body.descricao_problema, 'Descrição', {
      min: 10,
      max: 5000,
    });
    if (req.body.custo_estimado !== undefined && req.body.custo_estimado !== null)
      req.body.custo_estimado = v.positiveMoney(req.body.custo_estimado, 'Custo');
    res.status(201).json(await ManutencaoModel.create(req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.patch('/:id/status', async (req, res, next) => {
  try {
    v.id(req.params.id);
    v.enumValue(req.body.status, 'Status', ['pendente', 'em_andamento', 'concluido', 'cancelado']);
    if (req.body.custo_estimado !== undefined && req.body.custo_estimado !== null)
      v.positiveMoney(req.body.custo_estimado, 'Custo');
    return controller.atualizarStatus(req, res);
  } catch (e) {
    return res.status(400).json({ error: e.message });
  }
});
module.exports = router;
