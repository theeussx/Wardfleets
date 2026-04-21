const express = require('express');
const router = express.Router();
const VeiculoModel = require('../models/veiculoModel');

// FIX: /resumo deve vir ANTES de /:id, senão o Express interpreta "resumo" como um ID
router.get('/resumo', async (req, res) => {
  try { res.json(await VeiculoModel.getResumo()); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/', async (req, res) => {
  try { res.json(await VeiculoModel.findAll(req.query)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const v = await VeiculoModel.findById(req.params.id);
    if (!v) return res.status(404).json({ error: 'Veículo não encontrado.' });
    res.json(v);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  try { res.status(201).json(await VeiculoModel.create(req.body)); }
  catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'Placa já cadastrada.' });
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try { res.json(await VeiculoModel.update(req.params.id, req.body)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.delete('/:id', async (req, res) => {
  try {
    await VeiculoModel.delete(req.params.id);
    res.json({ success: true });
  } catch (err) { res.status(400).json({ error: err.message }); }
});

module.exports = router;

