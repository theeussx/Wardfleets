const db = require('../config/database');

const MotoristaModel = {
  async findAll(search = '') {
    let query = `
      SELECT m.*,
        l.id as locacao_id,
        l.status as locacao_status,
        l.proximo_vencimento,
        l.tipo_plano,
        v.placa,
        v.modelo as veiculo_modelo
      FROM motoristas m
      LEFT JOIN locacoes l ON l.id_motorista = m.id AND l.status = 'ativo'
      LEFT JOIN veiculos v ON v.id = l.id_veiculo
    `;
    const params = [];

    if (search) {
      query += ' WHERE m.nome LIKE ? OR m.whatsapp LIKE ? OR m.cpf LIKE ?';
      const like = `%${search}%`;
      params.push(like, like, like);
    }
    query += ' ORDER BY m.nome ASC';

    const [rows] = await db.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await db.query(`
      SELECT m.*,
        l.id as locacao_id,
        l.status as locacao_status,
        l.proximo_vencimento,
        l.tipo_plano,
        l.data_inicio,
        v.placa,
        v.modelo as veiculo_modelo,
        v.marca as veiculo_marca
      FROM motoristas m
      LEFT JOIN locacoes l ON l.id_motorista = m.id AND l.status = 'ativo'
      LEFT JOIN veiculos v ON v.id = l.id_veiculo
      WHERE m.id = ?
    `, [id]);
    return rows[0] || null;
  },

  async findByWhatsapp(whatsapp) {
    const raw = String(whatsapp || '');
    if (raw.includes('@newsletter') || raw.includes('@g.us') || raw.includes('@broadcast') || raw.includes('@lid')) {
      return null;
    }

    const digits = raw.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) return null;
    if (digits.startsWith('120363') && digits.length >= 15) return null;

    const local = digits.replace(/^55/, '');
    const variantes = [...new Set([digits, local, `55${local}`])];
    const limpo = "REPLACE(REPLACE(REPLACE(REPLACE(REPLACE(whatsapp, '-', ''), ' ', ''), '+', ''), '(', ''), ')', '')";
    const condicoes = variantes.map(() => `${limpo} LIKE ?`).join(' OR ');
    const params = variantes.map((v) => `%${v}`);

    const [rows] = await db.query(
      `SELECT * FROM motoristas WHERE ${condicoes}`,
      params
    );
    return rows[0] || null;
  },

  async create(data) {
    const { nome, whatsapp, cpf, cnh, endereco } = data;
    const [result] = await db.query(
      'INSERT INTO motoristas (nome, whatsapp, cpf, cnh, endereco) VALUES (?, ?, ?, ?, ?)',
      [nome, whatsapp, cpf, cnh, endereco]
    );
    return this.findById(result.insertId);
  },

  async update(id, data) {
    const fields = [];
    const params = [];
    const allowed = ['nome', 'whatsapp', 'cpf', 'cnh', 'endereco'];

    allowed.forEach(field => {
      if (data[field] !== undefined) {
        fields.push(`${field} = ?`);
        params.push(data[field]);
      }
    });

    if (!fields.length) throw new Error('Nenhum campo para atualizar.');
    params.push(id);

    await db.query(`UPDATE motoristas SET ${fields.join(', ')} WHERE id = ?`, params);
    return this.findById(id);
  },

  async getHistoricoPagamentos(id) {
    const [rows] = await db.query(`
      SELECT p.*, l.tipo_plano
      FROM pagamentos p
      JOIN locacoes l ON l.id = p.id_locacao
      WHERE l.id_motorista = ?
      ORDER BY p.data_criacao DESC
      LIMIT 20
    `, [id]);
    return rows;
  },

  async delete(id) {
    const [locacoesAtivas] = await db.query(
      "SELECT id FROM locacoes WHERE id_motorista = ? AND status = 'ativo'",
      [id]
    );
    if (locacoesAtivas.length > 0) {
      throw new Error('Não é possível excluir um motorista que possui locação ativa.');
    }
    const [locacoesHistorico] = await db.query(
      "SELECT id FROM locacoes WHERE id_motorista = ? LIMIT 1",
      [id]
    );
    if (locacoesHistorico.length > 0) {
      throw new Error('Este motorista possui histórico de locações/pagamentos. Mantenha os registros para fins de auditoria.');
    }
    await db.query('DELETE FROM motoristas WHERE id = ?', [id]);
    return true;
  },
};

module.exports = MotoristaModel;
