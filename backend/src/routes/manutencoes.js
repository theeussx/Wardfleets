const express = require('express');
const router = express.Router();
const ManutencaoModel = require('../models/manutencaoModel');
// FIX: Importa o controller correto para usar a lógica de notificação WhatsApp
const manutencaoController = require('../controllers/manutencaoController');

router.get('/', async (req, res) => {
  try {
    res.json(await ManutencaoModel.findAll(req.query));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const m = await ManutencaoModel.findById(req.params.id);
    if (!m) return res.status(404).json({ error: 'Manutenção não encontrada.' });
    res.json(m);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function validarManutencao(req, res, next) {
  const { id_veiculo, descricao_problema } = req.body;
  if (!id_veiculo || !descricao_problema || !String(descricao_problema).trim()) {
    return res
      .status(400)
      .json({ error: 'Selecione o veículo e descreva o problema detalhadamente.' });
  }
  next();
}

router.post('/', validarManutencao, async (req, res) => {
  try {
    res.status(201).json(await ManutencaoModel.create(req.body));
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// FIX: Usa o controller (que notifica o WhatsApp bot) em vez de chamar o model diretamente
router.patch('/:id/status', manutencaoController.atualizarStatus);

module.exports = router;
