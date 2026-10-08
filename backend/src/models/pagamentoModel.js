const db = require('../config/database');
const dayjs = require('dayjs');

const PagamentoModel = {
  async findAll(filters = {}) {
    let query = `
      SELECT p.*,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp,
        v.placa,
        l.tipo_plano
      FROM pagamentos p
      JOIN locacoes l ON l.id = p.id_locacao
      JOIN motoristas m ON m.id = l.id_motorista
      JOIN veiculos v ON v.id = l.id_veiculo
    `;
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push('p.status = ?');
      params.push(filters.status);
    }
    if (filters.id_locacao) {
      conditions.push('p.id_locacao = ?');
      params.push(filters.id_locacao);
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY p.data_criacao DESC';

    const [rows] = await db.query(query, params);
    return rows;
  },

  async findByMpPaymentId(mp_payment_id) {
    const [rows] = await db.query('SELECT * FROM pagamentos WHERE mp_payment_id = ?', [
      mp_payment_id,
    ]);
    return rows[0] || null;
  },

  async findByMpPreferenceId(mp_preference_id) {
    const [rows] = await db.query('SELECT * FROM pagamentos WHERE mp_preference_id = ?', [
      mp_preference_id,
    ]);
    return rows[0] || null;
  },

  async create(data) {
    const { id_locacao, mp_preference_id, valor } = data;
    const [result] = await db.query(
      `INSERT INTO pagamentos (id_locacao, mp_preference_id, valor, status)
       VALUES (?, ?, ?, 'pendente')`,
      [id_locacao, mp_preference_id, valor],
    );
    const [rows] = await db.query('SELECT * FROM pagamentos WHERE id = ?', [result.insertId]);
    return rows[0];
  },

  async aprovar(id, { mp_payment_id, metodo_pagamento }) {
    // Verifica o status atual do pagamento antes de aprovar
    const [currentPayment] = await db.query('SELECT status FROM pagamentos WHERE id = ?', [id]);

    if (currentPayment[0] && currentPayment[0].status === 'aprovado') {
      console.log(`⚠️ Pagamento ${id} já está aprovado. Ignorando re-aprovação.`);
      return; // Já aprovado, não faz nada
    }

    await db.query(
      `UPDATE pagamentos
       SET status = 'aprovado', mp_payment_id = ?, metodo_pagamento = ?, data_pagamento = ?
       WHERE id = ?`,
      [
        mp_payment_id || 'manual_demo',
        metodo_pagamento || 'pix_demo',
        dayjs().format('YYYY-MM-DD HH:mm:ss'),
        id,
      ],
    );
  },

  async rejeitar(id) {
    await db.query("UPDATE pagamentos SET status = 'rejeitado' WHERE id = ?", [id]);
  },

  async expirar(id) {
    await db.query("UPDATE pagamentos SET status = 'expirado' WHERE id = ?", [id]);
  },

  async getResumoFinanceiro() {
    const inicioMes = dayjs().startOf('month').format('YYYY-MM-DD 00:00:00');
    const fimMes = dayjs().endOf('month').format('YYYY-MM-DD 23:59:59');
    const [rows] = await db.query(
      `
      SELECT
        SUM(CASE WHEN p.status = 'aprovado' THEN p.valor ELSE 0 END) as total_recebido,
        SUM(CASE WHEN p.status = 'pendente' THEN p.valor ELSE 0 END) as total_pendente,
        COUNT(CASE WHEN p.status = 'aprovado' THEN 1 END) as qtd_aprovados,
        COUNT(CASE WHEN p.status = 'pendente' THEN 1 END) as qtd_pendentes
      FROM pagamentos p
      WHERE p.data_criacao >= ? AND p.data_criacao <= ?
    `,
      [inicioMes, fimMes],
    );
    const r = rows[0] || {};
    return {
      total_recebido: parseFloat(r.total_recebido || 0),
      total_pendente: parseFloat(r.total_pendente || 0),
      qtd_aprovados: parseInt(r.qtd_aprovados || 0, 10),
      qtd_pendentes: parseInt(r.qtd_pendentes || 0, 10),
    };
  },

  async getFaturamentoMensal() {
    const [rows] = await db.query(`
      SELECT
        SUBSTR(data_pagamento, 1, 7) as mes,
        SUM(valor) as total
      FROM pagamentos
      WHERE status = 'aprovado' AND data_pagamento IS NOT NULL
      GROUP BY mes
      ORDER BY mes DESC
      LIMIT 12
    `);
    return rows;
  },
};

module.exports = PagamentoModel;
