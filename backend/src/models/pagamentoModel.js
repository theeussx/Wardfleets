const db = require('../config/database');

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

    if (filters.status) { conditions.push('p.status = ?'); params.push(filters.status); }
    if (filters.id_locacao) { conditions.push('p.id_locacao = ?'); params.push(filters.id_locacao); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY p.data_criacao DESC';

    const [rows] = await db.query(query, params);
    return rows;
  },

  async findByMpPaymentId(mp_payment_id) {
    const [rows] = await db.query(
      'SELECT * FROM pagamentos WHERE mp_payment_id = ?',
      [mp_payment_id]
    );
    return rows[0] || null;
  },

  async findByMpPreferenceId(mp_preference_id) {
    const [rows] = await db.query(
      'SELECT * FROM pagamentos WHERE mp_preference_id = ?',
      [mp_preference_id]
    );
    return rows[0] || null;
  },

  async create(data) {
    const { id_locacao, mp_preference_id, valor } = data;
    const [result] = await db.query(
      `INSERT INTO pagamentos (id_locacao, mp_preference_id, valor, status)
       VALUES (?, ?, ?, 'pendente')`,
      [id_locacao, mp_preference_id, valor]
    );
    const [rows] = await db.query('SELECT * FROM pagamentos WHERE id = ?', [result.insertId]);
    return rows[0];
  },

  async aprovar(id, { mp_payment_id, metodo_pagamento }) {
    // Verifica o status atual do pagamento antes de aprovar
    const [currentPayment] = await db.query(
      'SELECT status FROM pagamentos WHERE id = ?',
      [id]
    );

    if (currentPayment[0] && currentPayment[0].status === 'aprovado') {
      console.log(`⚠️ Pagamento ${id} já está aprovado. Ignorando re-aprovação.`);
      return; // Já aprovado, não faz nada
    }

    await db.query(
      `UPDATE pagamentos
       SET status = 'aprovado', mp_payment_id = ?, metodo_pagamento = ?, data_pagamento = NOW()
       WHERE id = ?`,
      [mp_payment_id, metodo_pagamento, id]
    );
  },

  async rejeitar(id) {
    await db.query("UPDATE pagamentos SET status = 'rejeitado' WHERE id = ?", [id]);
  },

  async expirar(id) {
    await db.query("UPDATE pagamentos SET status = 'expirado' WHERE id = ?", [id]);
  },

  async getResumoFinanceiro() {
    const [rows] = await db.query(`
      SELECT
        SUM(CASE WHEN p.status = 'aprovado' THEN p.valor ELSE 0 END) as total_recebido,
        SUM(CASE WHEN p.status = 'pendente' THEN p.valor ELSE 0 END) as total_pendente,
        COUNT(CASE WHEN p.status = 'aprovado' THEN 1 END) as qtd_aprovados,
        COUNT(CASE WHEN p.status = 'pendente' THEN 1 END) as qtd_pendentes
      FROM pagamentos p
      WHERE MONTH(p.data_criacao) = MONTH(NOW())
        AND YEAR(p.data_criacao) = YEAR(NOW())
    `);
    return rows[0];
  },

  async getFaturamentoMensal() {
    const [rows] = await db.query(`
      SELECT
        DATE_FORMAT(data_pagamento, '%Y-%m') as mes,
        SUM(valor) as total
      FROM pagamentos
      WHERE status = 'aprovado'
      GROUP BY mes
      ORDER BY mes DESC
      LIMIT 12
    `);
    return rows;
  },
};

module.exports = PagamentoModel;

