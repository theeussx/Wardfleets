const express = require('express');
const router = express.Router();
const MotoristaModel = require('../models/motoristaModel');

router.get('/', async (req, res) => {
  try { res.json(await MotoristaModel.findAll(req.query.search)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/buscar', async (req, res) => {
  try {
    const { whatsapp } = req.query;
    if (!whatsapp) return res.status(400).json({ error: 'WhatsApp não informado.' });
    const m = await MotoristaModel.findByWhatsapp(whatsapp);
    res.json(m);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id', async (req, res) => {
  try {
    const m = await MotoristaModel.findById(req.params.id);
    if (!m) return res.status(404).json({ error: 'Motorista não encontrado.' });
    res.json(m);
  } catch (err) { res.status(500).json({ error: err.message }); }
});

router.get('/:id/pagamentos', async (req, res) => {
  try { res.json(await MotoristaModel.getHistoricoPagamentos(req.params.id)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

router.post('/', async (req, res) => {
  try { res.status(201).json(await MotoristaModel.create(req.body)); }
  catch (err) {
    if (err.code === 'ER_DUP_ENTRY') return res.status(400).json({ error: 'CPF, CNH ou WhatsApp já cadastrado.' });
    res.status(500).json({ error: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try { res.json(await MotoristaModel.update(req.params.id, req.body)); }
  catch (err) { res.status(500).json({ error: err.message }); }
});

module.exports = router;
