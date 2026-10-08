const db = require('../config/database');
const dayjs = require('dayjs');

const LocacaoModel = {
  async findAll(filters = {}) {
    let query = `
      SELECT l.*,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp,
        v.placa, v.marca, v.modelo,
        v.valor_semanal, v.valor_mensal
      FROM locacoes l
      JOIN motoristas m ON m.id = l.id_motorista
      JOIN veiculos v ON v.id = l.id_veiculo
    `;
    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push('l.status = ?');
      params.push(filters.status);
    }
    if (conditions.length) query += ' WHERE ' + conditions.join(' AND ');
    query += ' ORDER BY l.proximo_vencimento ASC';

    const [rows] = await db.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await db.query(
      `
      SELECT l.*,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp,
        v.placa, v.marca, v.modelo,
        v.valor_semanal, v.valor_mensal
      FROM locacoes l
      JOIN motoristas m ON m.id = l.id_motorista
      JOIN veiculos v ON v.id = l.id_veiculo
      WHERE l.id = ?
    `,
      [id],
    );
    return rows[0] || null;
  },

  async create(data) {
    const { id_motorista, id_veiculo, tipo_plano, data_inicio } = data;
    const inicio = dayjs(data_inicio);
    const proximo_vencimento =
      tipo_plano === 'semanal'
        ? inicio.add(7, 'day').format('YYYY-MM-DD')
        : inicio.add(1, 'month').format('YYYY-MM-DD');

    const conn = await db.getConnection();
    await conn.beginTransaction();
    try {
      // Validação: veículo deve estar disponível e motorista sem locação ativa
      const [veic] = await conn.query('SELECT status FROM veiculos WHERE id = ?', [id_veiculo]);
      if (!veic || !veic[0] || veic[0].status !== 'disponivel') {
        throw new Error(
          `Este veículo não está disponível para locação (status atual: ${veic?.[0]?.status || 'desconhecido'}).`,
        );
      }
      const [motAtivo] = await conn.query(
        "SELECT id FROM locacoes WHERE id_motorista = ? AND status = 'ativo'",
        [id_motorista],
      );
      if (motAtivo && motAtivo.length > 0) {
        throw new Error(`Este motorista já possui uma locação ativa (#id ${motAtivo[0].id}).`);
      }

      // Cria locação
      const [result] = await conn.query(
        `INSERT INTO locacoes (id_motorista, id_veiculo, tipo_plano, data_inicio, proximo_vencimento)
         VALUES (?, ?, ?, ?, ?)`,
        [id_motorista, id_veiculo, tipo_plano, data_inicio, proximo_vencimento],
      );
      // Atualiza status do veículo
      await conn.query("UPDATE veiculos SET status = 'alugado' WHERE id = ?", [id_veiculo]);
      await conn.commit();
      conn.release();
      return this.findById(result.insertId);
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  },

  async finalizar(id) {
    const locacao = await this.findById(id);
    if (!locacao) throw new Error('Locação não encontrada.');

    const conn = await db.getConnection();
    await conn.beginTransaction();
    try {
      await conn.query("UPDATE locacoes SET status = 'finalizado' WHERE id = ?", [id]);
      await conn.query("UPDATE veiculos SET status = 'disponivel' WHERE id = ?", [
        locacao.id_veiculo,
      ]);
      await conn.commit();
      conn.release();
      return true;
    } catch (err) {
      await conn.rollback();
      conn.release();
      throw err;
    }
  },

  async atualizarVencimento(id, novaData) {
    await db.query('UPDATE locacoes SET proximo_vencimento = ? WHERE id = ?', [novaData, id]);
  },

  async marcarInadimplente(id) {
    await db.query("UPDATE locacoes SET status = 'inadimplente' WHERE id = ?", [id]);
  },

  // Busca locações vencendo em X dias (para lembretes)
  async findVencendoEm(dias) {
    const data = dayjs().add(dias, 'day').format('YYYY-MM-DD');
    const [rows] = await db.query(
      `
      SELECT l.*,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp,
        v.placa, v.modelo
      FROM locacoes l
      JOIN motoristas m ON m.id = l.id_motorista
      JOIN veiculos v ON v.id = l.id_veiculo
      WHERE l.status = 'ativo' AND l.proximo_vencimento = ?
    `,
      [data],
    );
    return rows;
  },

  // Busca inadimplentes (vencidos há mais de X dias)
  async findInadimplentes(diasAtraso = 1) {
    const data = dayjs().subtract(diasAtraso, 'day').format('YYYY-MM-DD');
    const [rows] = await db.query(
      `
      SELECT l.*,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp,
        v.placa, v.modelo
      FROM locacoes l
      JOIN motoristas m ON m.id = l.id_motorista
      JOIN veiculos v ON v.id = l.id_veiculo
      WHERE l.status = 'ativo' AND l.proximo_vencimento < ?
    `,
      [data],
    );
    return rows;
  },
};

module.exports = LocacaoModel;
