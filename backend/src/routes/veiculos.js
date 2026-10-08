const express = require('express');
const router = express.Router();
const VeiculoModel = require('../models/veiculoModel');
const v = require('../utils/validation');
function validar(req, res, next) {
  try {
    v.rejectUnknown(req.body, [
      'marca',
      'modelo',
      'placa',
      'ano',
      'cor',
      'quilometragem',
      'status',
      'valor_semanal',
      'valor_mensal',
    ]);
    req.body.marca = v.text(req.body.marca, 'Marca', { max: 100 });
    req.body.modelo = v.text(req.body.modelo, 'Modelo', { max: 100 });
    req.body.placa = v.plate(req.body.placa);
    req.body.ano = v.nonNegativeNumber(req.body.ano, 'Ano', 2100);
    if (req.body.ano < 1980) throw new Error('Ano do veículo inválido.');
    req.body.cor = v.optionalText(req.body.cor, 'Cor', 50);
    req.body.quilometragem =
      req.body.quilometragem === undefined
        ? 0
        : v.nonNegativeNumber(req.body.quilometragem, 'Quilometragem');
    req.body.valor_semanal = v.positiveMoney(req.body.valor_semanal, 'Valor semanal');
    req.body.valor_mensal = v.positiveMoney(req.body.valor_mensal, 'Valor mensal');
    if (req.body.status !== undefined)
      req.body.status = v.enumValue(req.body.status, 'Status', [
        'disponivel',
        'alugado',
        'manutencao',
        'reservado',
      ]);
    next();
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
}
router.get('/resumo', async (req, res) => {
  try {
    res.json(await VeiculoModel.getResumo());
  } catch (e) {
    res.status(500).json({ error: 'Erro ao consultar veículos.' });
  }
});
router.get('/', async (req, res) => {
  try {
    res.json(await VeiculoModel.findAll(req.query));
  } catch (e) {
    res.status(500).json({ error: 'Erro ao consultar veículos.' });
  }
});
router.get('/:id', async (req, res) => {
  try {
    const item = await VeiculoModel.findById(v.id(req.params.id));
    if (!item) return res.status(404).json({ error: 'Veículo não encontrado.' });
    res.json(item);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.post('/', validar, async (req, res) => {
  try {
    res.status(201).json(await VeiculoModel.create(req.body));
  } catch (e) {
    res
      .status(e.code === 'ER_DUP_ENTRY' || e.message?.includes('UNIQUE') ? 400 : 500)
      .json({ error: e.code === 'ER_DUP_ENTRY' ? 'Placa já cadastrada.' : e.message });
  }
});
router.put('/:id', validar, async (req, res) => {
  try {
    res.json(await VeiculoModel.update(v.id(req.params.id), req.body));
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.delete('/:id', async (req, res) => {
  try {
    await VeiculoModel.delete(v.id(req.params.id));
    res.json({ success: true });
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
module.exports = router;
