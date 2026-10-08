const db = require('../config/database');

const VeiculoModel = {
  async findAll(filters = {}) {
    let query = 'SELECT * FROM veiculos';
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push('status = ?');
      params.push(filters.status);
    }

    // FIX: suporte para excluir um status específico (ex: excluir_status=manutencao)
    if (filters.excluir_status) {
      conditions.push('status != ?');
      params.push(filters.excluir_status);
    }

    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY data_cadastro DESC';

    const [rows] = await db.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await db.query('SELECT * FROM veiculos WHERE id = ?', [id]);
    return rows[0] || null;
  },

  async create(data) {
    const { marca, modelo, placa, ano, cor, quilometragem, valor_semanal, valor_mensal } = data;
    const [result] = await db.query(
      `INSERT INTO veiculos (marca, modelo, placa, ano, cor, quilometragem, valor_semanal, valor_mensal)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [marca, modelo, placa, ano, cor, quilometragem || 0, valor_semanal, valor_mensal],
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    const allowed = [
      'marca',
      'modelo',
      'placa',
      'ano',
      'cor',
      'quilometragem',
      'status',
      'valor_semanal',
      'valor_mensal',
    ];

    allowed.forEach((field) => {
      if (data[field] !== undefined) {
        fields.push(`${field} = ?`);
        params.push(data[field]);
      }
    });

    if (!fields.length) throw new Error('Nenhum campo para atualizar.');
    params.push(id);

    await db.query(`UPDATE veiculos SET ${fields.join(', ')} WHERE id = ?`, params);
    return this.findById(id);
  },

  async updateStatus(id, status) {
    await db.query('UPDATE veiculos SET status = ? WHERE id = ?', [status, id]);
    return this.findById(id);
  },

  async delete(id) {
    const [locacoesAtivas] = await db.query(
      "SELECT id FROM locacoes WHERE id_veiculo = ? AND status = 'ativo'",
      [id],
    );
    if (locacoesAtivas.length > 0) {
      throw new Error('Não é possível excluir um veículo que possui locação ativa.');
    }
    const [locacoesHistorico] = await db.query(
      'SELECT id FROM locacoes WHERE id_veiculo = ? LIMIT 1',
      [id],
    );
    if (locacoesHistorico.length > 0) {
      throw new Error(
        'Este veículo possui histórico de locações. Sugestão: altere o status para "reservado" em vez de excluí-lo.',
      );
    }
    await db.query('DELETE FROM veiculos WHERE id = ?', [id]);
    return true;
  },

  async getResumo() {
    const [rows] = await db.query(`
      SELECT
        COUNT(*) as total,
        SUM(status = 'disponivel') as disponiveis,
        SUM(status = 'alugado') as alugados,
        SUM(status = 'manutencao') as em_manutencao,
        SUM(status = 'reservado') as reservados
      FROM veiculos
    `);
    return rows[0];
  },
};

module.exports = VeiculoModel;
