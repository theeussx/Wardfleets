const express = require('express');
const router = express.Router();
const PagamentoController = require('../controllers/pagamentoController');

router.get('/', PagamentoController.listar);
router.post('/gerar-link', PagamentoController.gerarLink);
router.get('/financeiro', PagamentoController.resumoFinanceiro);

module.exports = router;
