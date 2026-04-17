const db = require('../config/database');

const ManutencaoModel = {
  async findAll(filters = {}) {
    let query = `
      SELECT mn.*,
        v.placa, v.marca, v.modelo,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp
      FROM manutencoes mn
      JOIN veiculos v ON v.id = mn.id_veiculo
      LEFT JOIN locacoes l ON l.id_veiculo = v.id AND l.status IN ('ativo','inadimplente')
      LEFT JOIN motoristas m ON m.id = l.id_motorista
    `;
    const params = [];
    const conditions = [];

    if (filters.status) { conditions.push('mn.status = ?'); params.push(filters.status); }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY mn.data_abertura DESC';

    const [rows] = await db.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await db.query(`
      SELECT mn.*,
        v.placa, v.marca, v.modelo,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp
      FROM manutencoes mn
      JOIN veiculos v ON v.id = mn.id_veiculo
      LEFT JOIN locacoes l ON l.id_veiculo = v.id AND l.status IN ('ativo','inadimplente')
      LEFT JOIN motoristas m ON m.id = l.id_motorista
      WHERE mn.id = ?
    `, [id]);
    return rows[0] || null;
  },

  async create(data) {
    const { id_veiculo, descricao_problema, custo_estimado } = data;

    const conn = await db.getConnection();
    await conn.beginTransaction();
    try {
      const [result] = await conn.query(
        'INSERT INTO manutencoes (id_veiculo, descricao_problema, custo_estimado) VALUES (?, ?, ?)',
        [id_veiculo, descricao_problema, custo_estimado || null]
      );
      // Coloca veículo em manutenção
      await conn.query("UPDATE veiculos SET status = 'manutencao' WHERE id = ?", [id_veiculo]);
      await conn.commit();
      conn.release();
      return this.findById(result.insertId);
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  },

  async updateStatus(id, status, custo_estimado = null) {
    const params = [];
    let query = 'UPDATE manutencoes SET status = ?';
    params.push(status);

    if (custo_estimado !== null) { query += ', custo_estimado = ?'; params.push(custo_estimado); }
    if (status === 'concluido') { query += ', data_conclusao = NOW()'; }
    query += ' WHERE id = ?';
    params.push(id);

    await db.query(query, params);

    // Se concluído, libera o veículo
    if (status === 'concluido') {
      const manut = await this.findById(id);
      await db.query("UPDATE veiculos SET status = 'disponivel' WHERE id = ?", [manut.id_veiculo]);
    }

    return this.findById(id);
  },

  async getCustoTotalMes() {
    const [rows] = await db.query(`
      SELECT SUM(custo_estimado) as total_custo
      FROM manutencoes
      WHERE status = 'concluido'
        AND MONTH(data_conclusao) = MONTH(NOW())
        AND YEAR(data_conclusao) = YEAR(NOW())
    `);
    return rows[0].total_custo || 0;
  },
};

module.exports = ManutencaoModel;
