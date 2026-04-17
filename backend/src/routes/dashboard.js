const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/dashboardController');

router.get('/resumo', DashboardController.getResumo);
router.get('/faturamento', DashboardController.getFaturamentoMensal);
router.get('/ranking-motoristas', DashboardController.getRankingMotoristas);

module.exports = router;
