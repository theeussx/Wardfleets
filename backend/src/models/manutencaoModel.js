const db = require('../config/database');
const dayjs = require('dayjs');

// ─── MAPEAMENTO BANCO → CÓDIGO ────────────────────────────────────────────────
// Banco usa:  status ENUM('pendente','em_andamento','concluido','cancelado')
// Banco usa:  data_criacao  (não tem data_abertura)
// Código usava: 'aberto', 'em_reparo', 'concluido' e data_abertura  ← ERRADO
// Corrigido para bater exatamente com o schema do banco.
// ─────────────────────────────────────────────────────────────────────────────

const ManutencaoModel = {
  async findAll(filters = {}) {
    let query = `
      SELECT 
        mn.*,
        v.placa, v.marca, v.modelo,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp
      FROM manutencoes mn
      JOIN veiculos v ON v.id = mn.id_veiculo
      LEFT JOIN locacoes l ON l.id = (
        SELECT l2.id FROM locacoes l2
        WHERE l2.id_veiculo = v.id 
          AND l2.status IN ('ativo','inadimplente')
        ORDER BY l2.id DESC
        LIMIT 1
      )
      LEFT JOIN motoristas m ON m.id = l.id_motorista
    `;

    const params = [];
    const conditions = [];

    if (filters.status) {
      conditions.push('mn.status = ?');
      params.push(filters.status);
    }

    if (filters.id_veiculo) {
      conditions.push('mn.id_veiculo = ?');
      params.push(filters.id_veiculo);
    }

    if (conditions.length) {
      query += ' WHERE ' + conditions.join(' AND ');
    }

    // FIX: era data_abertura (não existe no banco) → corrigido para data_criacao
    query += ' ORDER BY mn.data_criacao DESC';

    const [rows] = await db.query(query, params);
    return rows;
  },

  async findById(id) {
    const [rows] = await db.query(
      `
      SELECT 
        mn.*,
        v.placa, v.marca, v.modelo,
        m.nome as motorista_nome,
        m.whatsapp as motorista_whatsapp
      FROM manutencoes mn
      JOIN veiculos v ON v.id = mn.id_veiculo
      LEFT JOIN locacoes l ON l.id = (
        SELECT l2.id FROM locacoes l2
        WHERE l2.id_veiculo = v.id 
          AND l2.status IN ('ativo','inadimplente')
        ORDER BY l2.id DESC
        LIMIT 1
      )
      LEFT JOIN motoristas m ON m.id = l.id_motorista
      WHERE mn.id = ?
    `,
      [id],
    );

    return rows[0] || null;
  },

  async create(data) {
    const { id_veiculo, descricao_problema, custo_estimado } = data;

    const conn = await db.getConnection();
    await conn.beginTransaction();

    try {
      const [[veiculo]] = await conn.query('SELECT status FROM veiculos WHERE id = ? FOR UPDATE', [
        id_veiculo,
      ]);

      if (!veiculo) throw new Error('Veículo não encontrado');
      if (veiculo.status === 'manutencao') throw new Error('Veículo já está em manutenção');

      // FIX: status 'aberto' não existe no ENUM do banco → correto é 'pendente'
      // FIX: data_abertura não existe no banco → data_criacao é gerada automaticamente
      const [result] = await conn.query(
        `INSERT INTO manutencoes 
          (id_veiculo, descricao_problema, custo_estimado, status) 
         VALUES (?, ?, ?, 'pendente')`,
        [id_veiculo, descricao_problema, custo_estimado || null],
      );

      await conn.query("UPDATE veiculos SET status = 'manutencao' WHERE id = ?", [id_veiculo]);

      await conn.commit();
      return this.findById(result.insertId);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async updateStatus(id, status, custo_estimado = null) {
    const conn = await db.getConnection();
    await conn.beginTransaction();

    try {
      const manut = await this.findById(id);
      if (!manut) throw new Error('Manutenção não encontrada');
      const transicoes = {
        pendente: ['em_andamento', 'cancelado'],
        em_andamento: ['concluido', 'cancelado'],
        concluido: [],
        cancelado: [],
      };
      if (manut.status === status) throw new Error('A manutenção já está nesse status.');
      if (!transicoes[manut.status]?.includes(status)) {
        throw new Error(`Transição de ${manut.status} para ${status} não permitida.`);
      }

      // FIX: status 'em_reparo' não existe no ENUM → correto é 'em_andamento'
      // Valores válidos: 'pendente', 'em_andamento', 'concluido', 'cancelado'
      let query = 'UPDATE manutencoes SET status = ?';
      const params = [status];

      if (custo_estimado !== null) {
        query += ', custo_estimado = ?';
        params.push(custo_estimado);
      }

      if (status === 'concluido') {
        query += ', data_conclusao = ?';
        params.push(dayjs().format('YYYY-MM-DD HH:mm:ss'));
      }

      query += ' WHERE id = ?';
      params.push(id);

      await conn.query(query, params);

      if (status === 'concluido') {
        await conn.query("UPDATE veiculos SET status = 'disponivel' WHERE id = ?", [
          manut.id_veiculo,
        ]);
      }
      if (status === 'cancelado') {
        const [abertas] = await conn.query(
          "SELECT id FROM manutencoes WHERE id_veiculo = ? AND id <> ? AND status IN ('pendente','em_andamento') LIMIT 1",
          [manut.id_veiculo, id],
        );
        if (!abertas.length) {
          await conn.query("UPDATE veiculos SET status = 'disponivel' WHERE id = ?", [
            manut.id_veiculo,
          ]);
        }
      }

      await conn.commit();
      return this.findById(id);
    } catch (err) {
      await conn.rollback();
      throw err;
    } finally {
      conn.release();
    }
  },

  async getCustoTotalMes() {
    const inicioMes = dayjs().startOf('month').format('YYYY-MM-DD 00:00:00');
    const fimMes = dayjs().endOf('month').format('YYYY-MM-DD 23:59:59');
    const [rows] = await db.query(
      `
      SELECT SUM(custo_estimado) as total_custo
      FROM manutencoes
      WHERE status = 'concluido'
        AND data_conclusao >= ?
        AND data_conclusao <= ?
    `,
      [inicioMes, fimMes],
    );
    return rows[0].total_custo || 0;
  },
};

module.exports = ManutencaoModel;
