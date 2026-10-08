const db = require('../config/database');
const dayjs = require('dayjs');
const PagamentoModel = require('../models/pagamentoModel');
const VeiculoModel = require('../models/veiculoModel');
const ManutencaoModel = require('../models/manutencaoModel');

const DashboardController = {
  async getResumo(req, res) {
    try {
      const [frota, financeiro, custoManutencao, inadimplentes, manutencoesPendentes] =
        await Promise.all([
          VeiculoModel.getResumo(),
          PagamentoModel.getResumoFinanceiro(),
          ManutencaoModel.getCustoTotalMes(),
          // Locações vencidas (inadimplentes)
          db
            .query(
              `
            SELECT COUNT(*) as total FROM locacoes
            WHERE status = 'ativo' AND proximo_vencimento < ?
          `,
              [dayjs().format('YYYY-MM-DD')],
            )
            .then(([r]) => r[0].total),
          // Manutenções abertas
          db
            .query(
              `
            SELECT COUNT(*) as total FROM manutencoes WHERE status != 'concluido'
          `,
            )
            .then(([r]) => r[0].total),
        ]);

      const faturamento_bruto = parseFloat(financeiro.total_recebido || 0);
      const custo = parseFloat(custoManutencao || 0);
      const lucro_liquido = faturamento_bruto - custo;

      res.json({
        frota,
        financeiro: {
          ...financeiro,
          custo_manutencao: custo,
          lucro_liquido,
        },
        alertas: {
          inadimplentes,
          manutencoes_pendentes: manutencoesPendentes,
        },
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  async getFaturamentoMensal(req, res) {
    try {
      const data = await PagamentoModel.getFaturamentoMensal();
      res.json(data);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },

  // Ranking de motoristas (pontualidade)
  async getRankingMotoristas(req, res) {
    try {
      const [rows] = await db.query(`
        SELECT
          m.id,
          m.nome,
          m.whatsapp,
          COUNT(CASE WHEN p.status = 'aprovado' THEN 1 END) as pagamentos_em_dia,
          COUNT(CASE WHEN p.status = 'rejeitado' THEN 1 END) as pagamentos_rejeitados,
          ROUND(
            COUNT(CASE WHEN p.status = 'aprovado' THEN 1 END) * 100.0
            / NULLIF(COUNT(p.id), 0), 1
          ) as percentual_pontualidade
        FROM motoristas m
        JOIN locacoes l ON l.id_motorista = m.id
        LEFT JOIN pagamentos p ON p.id_locacao = l.id
        GROUP BY m.id, m.nome, m.whatsapp
        ORDER BY percentual_pontualidade DESC
        LIMIT 20
      `);
      res.json(rows);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = DashboardController;
