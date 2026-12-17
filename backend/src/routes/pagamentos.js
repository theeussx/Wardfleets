const express = require('express');
const router = express.Router();
const controller = require('../controllers/pagamentoController');
const v = require('../utils/validation');
router.get('/', async (req, res, next) => {
  try {
    if (req.query.status)
      v.enumValue(req.query.status, 'Status', ['pendente', 'aprovado', 'rejeitado', 'expirado']);
    if (req.query.id_locacao) v.id(req.query.id_locacao, 'Locação');
    return controller.listar(req, res, next);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.post('/gerar-link', async (req, res) => {
  try {
    const id = v.id(req.body.id_locacao, 'Locação');
    req.body.id_locacao = id;
    return controller.gerarLink(req, res);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.post('/:id/aprovar-demo', async (req, res) => {
  try {
    v.id(req.params.id);
    return controller.aprovarDemo(req, res);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});
router.get('/financeiro', controller.resumoFinanceiro);
module.exports = router;
