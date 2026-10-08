const express = require('express');
const router = express.Router();
const VeiculoModel = require('../models/veiculoModel');

function validarVeiculo(req, res, next) {
  const { marca, modelo, placa, ano, valor_semanal, valor_mensal } = req.body;
  if (!marca || !modelo || !placa) {
    return res.status(400).json({ error: 'Marca, modelo e placa são obrigatórios.' });
  }
  if (req.method === 'POST') {
    if (!valor_semanal || !valor_mensal || isNaN(valor_semanal) || isNaN(valor_mensal)) {
      return res
        .status(400)
        .json({ error: 'Valor semanal e mensal são obrigatórios e devem ser numéricos.' });
    }
  }
  req.body.placa = String(placa).toUpperCase().trim();
  req.body.marca = String(marca).trim();
  req.body.modelo = String(modelo).trim();
  if (ano && isNaN(ano)) return res.status(400).json({ error: 'Ano deve ser um número válido.' });
  next();
}

// FIX: /resumo deve vir ANTES de /:id, senão o Express interpreta "resumo" como um ID
router.get('/resumo', async (req, res) => {
  try {
    res.json(await VeiculoModel.getResumo());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    res.json(await VeiculoModel.findAll(req.query));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const v = await VeiculoModel.findById(req.params.id);
    if (!v) return res.status(404).json({ error: 'Veículo não encontrado.' });
    res.json(v);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', validarVeiculo, async (req, res) => {
  try {
    res.status(201).json(await VeiculoModel.create(req.body));
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY' || err.message?.includes('UNIQUE')) {
      return res.status(400).json({ error: 'Placa já cadastrada.' });
    }
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', validarVeiculo, async (req, res) => {
  try {
    res.json(await VeiculoModel.update(req.params.id, req.body));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await VeiculoModel.delete(req.params.id);
    res.json({ success: true });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
