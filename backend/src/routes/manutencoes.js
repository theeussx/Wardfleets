const express = require('express');
const router = express.Router();
const ManutencaoModel = require('../models/manutencaoModel');

router.get('/', async (req, res) => {
  try { res.json(await ManutencaoModel.findAll(req.query)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const m = await ManutencaoModel.findById(req.params.id);
    if (!m) return res.status(404).json({ error: 'Manutenção não encontrada.' });
    res.json(m);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  try { res.status(201).json(await ManutencaoModel.create(req.body)); }
  catch (err) { res.status(400).json({ error: err.message }); }
});

router.patch('/:id/status', async (req, res) => {
  try {
    const { status, custo_estimado } = req.body;
    const m = await ManutencaoModel.updateStatus(req.params.id, status, custo_estimado);
    res.json(m);
  } catch (err) { res.status(400).json({ error: err.message }); }
});

module.exports = router;
