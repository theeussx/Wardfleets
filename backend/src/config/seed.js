const dayjs = require('dayjs');

async function seedDatabase(db) {
  try {
    const [checkRows] = await db.query('SELECT COUNT(*) as count FROM motoristas');
    const count = checkRows[0]?.count || 0;
    if (count > 0) {
      console.log('📦 Banco de dados já contém registros. Pular seed.');
      return;
    }

    console.log('🌱 Populando banco de dados com dados iniciais de demonstração...');

    // 1. Veículos (6 veículos)
    const veiculosData = [
      ['Toyota', 'Corolla XEI', 'ABC1D23', 2022, 'Prata', 45000, 'alugado', 750.0, 2800.0],
      ['Chevrolet', 'Onix Plus', 'XYZ9A88', 2023, 'Branco', 28000, 'alugado', 550.0, 2000.0],
      ['Hyundai', 'HB20 Sense', 'BRA2E19', 2021, 'Preto', 62000, 'disponivel', 500.0, 1800.0],
      ['Fiat', 'Argo Drive', 'RIO3F44', 2023, 'Vermelho', 15000, 'disponivel', 520.0, 1900.0],
      ['Jeep', 'Renegade Longitude', 'SPP7H90', 2022, 'Cinza', 51000, 'manutencao', 850.0, 3200.0],
      ['Honda', 'Civic EXL', 'BHZ4J65', 2021, 'Azul', 58000, 'disponivel', 800.0, 3000.0],
    ];

    const veiculoIds = [];
    for (const v of veiculosData) {
      const [res] = await db.query(
        `INSERT INTO veiculos (marca, modelo, placa, ano, cor, quilometragem, status, valor_semanal, valor_mensal, data_cadastro)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [...v, dayjs().subtract(60, 'day').format('YYYY-MM-DD HH:mm:ss')],
      );
      veiculoIds.push(res.insertId);
    }

    // 2. Motoristas (5 motoristas)
    const motoristasData = [
      [
        'Carlos Eduardo Silva',
        '11998887766',
        '123.456.789-01',
        '05432198765',
        'Av. Paulista, 1000 - São Paulo, SP',
      ],
      [
        'Mariana Oliveira Santos',
        '11987654321',
        '234.567.890-12',
        '06543219876',
        'Rua Augusta, 500 - São Paulo, SP',
      ],
      [
        'João Pedro Souza',
        '21977776655',
        '345.678.901-23',
        '07654321987',
        'Av. Atlântica, 200 - Rio de Janeiro, RJ',
      ],
      [
        'Ana Beatriz Mendes',
        '31966665544',
        '456.789.012-34',
        '08765432198',
        'Av. Afonso Pena, 1500 - Belo Horizonte, MG',
      ],
      [
        'Lucas Ferreira Gomes',
        '41955554433',
        '567.890.123-45',
        '09876543219',
        'Rua XV de Novembro, 800 - Curitiba, PR',
      ],
    ];

    const motoristaIds = [];
    for (const m of motoristasData) {
      const [res] = await db.query(
        `INSERT INTO motoristas (nome, whatsapp, cpf, cnh, endereco, data_cadastro)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [...m, dayjs().subtract(50, 'day').format('YYYY-MM-DD HH:mm:ss')],
      );
      motoristaIds.push(res.insertId);
    }

    // 3. Locações (3 locações: 1 ativo em dia, 1 ativo inadimplente, 1 finalizado)
    const locacoesData = [
      // motorista 0 (Carlos), veiculo 0 (Corolla) -> ativo em dia
      [
        motoristaIds[0],
        veiculoIds[0],
        'semanal',
        dayjs().subtract(14, 'day').format('YYYY-MM-DD'),
        dayjs().add(3, 'day').format('YYYY-MM-DD'),
        'ativo',
        dayjs().subtract(14, 'day').format('YYYY-MM-DD HH:mm:ss'),
      ],
      // motorista 1 (Mariana), veiculo 1 (Onix) -> inadimplente (venceu 2 dias atrás)
      [
        motoristaIds[1],
        veiculoIds[1],
        'mensal',
        dayjs().subtract(32, 'day').format('YYYY-MM-DD'),
        dayjs().subtract(2, 'day').format('YYYY-MM-DD'),
        'inadimplente',
        dayjs().subtract(32, 'day').format('YYYY-MM-DD HH:mm:ss'),
      ],
      // motorista 2 (João), veiculo 2 (HB20) -> finalizado
      [
        motoristaIds[2],
        veiculoIds[2],
        'semanal',
        dayjs().subtract(45, 'day').format('YYYY-MM-DD'),
        dayjs().subtract(15, 'day').format('YYYY-MM-DD'),
        'finalizado',
        dayjs().subtract(45, 'day').format('YYYY-MM-DD HH:mm:ss'),
      ],
    ];

    const locacaoIds = [];
    for (const l of locacoesData) {
      const [res] = await db.query(
        `INSERT INTO locacoes (id_motorista, id_veiculo, tipo_plano, data_inicio, proximo_vencimento, status, data_criacao)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        l,
      );
      locacaoIds.push(res.insertId);
    }

    // 4. Pagamentos (histórico para gráfico de faturamento e resumo)
    const pagamentosData = [
      // Mês atual (-0 meses)
      [
        locacaoIds[0],
        'pref_101',
        'pay_101',
        750.0,
        'aprovado',
        'pix',
        dayjs().subtract(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
        dayjs().subtract(7, 'day').format('YYYY-MM-DD HH:mm:ss'),
      ],
      [
        locacaoIds[0],
        'pref_102',
        'pay_102',
        750.0,
        'aprovado',
        'pix',
        dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
        dayjs().subtract(1, 'day').format('YYYY-MM-DD HH:mm:ss'),
      ],
      [
        locacaoIds[1],
        'pref_103',
        null,
        2000.0,
        'pendente',
        'pix',
        null,
        dayjs().subtract(2, 'day').format('YYYY-MM-DD HH:mm:ss'),
      ],
      // Mês anterior (-1 mês)
      [
        locacaoIds[1],
        'pref_104',
        'pay_104',
        2000.0,
        'aprovado',
        'pix',
        dayjs().subtract(1, 'month').format('YYYY-MM-DD 14:00:00'),
        dayjs().subtract(1, 'month').format('YYYY-MM-DD 14:00:00'),
      ],
      [
        locacaoIds[0],
        'pref_105',
        'pay_105',
        750.0,
        'aprovado',
        'credit_card',
        dayjs().subtract(1, 'month').subtract(5, 'day').format('YYYY-MM-DD 10:00:00'),
        dayjs().subtract(1, 'month').subtract(5, 'day').format('YYYY-MM-DD 10:00:00'),
      ],
      // -2 meses
      [
        locacaoIds[1],
        'pref_106',
        'pay_106',
        2000.0,
        'aprovado',
        'pix',
        dayjs().subtract(2, 'month').format('YYYY-MM-DD 11:30:00'),
        dayjs().subtract(2, 'month').format('YYYY-MM-DD 11:30:00'),
      ],
      [
        locacaoIds[2],
        'pref_107',
        'pay_107',
        500.0,
        'aprovado',
        'pix',
        dayjs().subtract(2, 'month').subtract(10, 'day').format('YYYY-MM-DD 09:00:00'),
        dayjs().subtract(2, 'month').subtract(10, 'day').format('YYYY-MM-DD 09:00:00'),
      ],
      // -3 meses
      [
        locacaoIds[2],
        'pref_108',
        'pay_108',
        500.0,
        'aprovado',
        'credit_card',
        dayjs().subtract(3, 'month').format('YYYY-MM-DD 16:00:00'),
        dayjs().subtract(3, 'month').format('YYYY-MM-DD 16:00:00'),
      ],
      [
        locacaoIds[1],
        'pref_109',
        'pay_109',
        2000.0,
        'aprovado',
        'pix',
        dayjs().subtract(3, 'month').subtract(3, 'day').format('YYYY-MM-DD 12:00:00'),
        dayjs().subtract(3, 'month').subtract(3, 'day').format('YYYY-MM-DD 12:00:00'),
      ],
      // -4 meses
      [
        locacaoIds[0],
        'pref_110',
        'pay_110',
        2800.0,
        'aprovado',
        'pix',
        dayjs().subtract(4, 'month').format('YYYY-MM-DD 15:00:00'),
        dayjs().subtract(4, 'month').format('YYYY-MM-DD 15:00:00'),
      ],
    ];

    for (const p of pagamentosData) {
      await db.query(
        `INSERT INTO pagamentos (id_locacao, mp_preference_id, mp_payment_id, valor, status, metodo_pagamento, data_pagamento, data_criacao)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        p,
      );
    }

    // 5. Manutenções (3 manutenções: 1 concluída, 1 em andamento, 1 pendente)
    const manutencoesData = [
      // Renegade (id 4) -> pendente
      [
        veiculoIds[4],
        'Revisão periódica de 50.000km, troca de óleo e filtros',
        450.0,
        'pendente',
        dayjs().subtract(2, 'day').format('YYYY-MM-DD HH:mm:ss'),
        null,
      ],
      // Corolla (id 0) -> concluído no mês passado
      [
        veiculoIds[0],
        'Troca de pastilhas de freio dianteiras',
        380.0,
        'concluido',
        dayjs().subtract(20, 'day').format('YYYY-MM-DD HH:mm:ss'),
        dayjs().subtract(18, 'day').format('YYYY-MM-DD HH:mm:ss'),
      ],
      // Onix (id 1) -> concluído este mês
      [
        veiculoIds[1],
        'Alinhamento e balanceamento dos 4 pneus',
        180.0,
        'concluido',
        dayjs().subtract(5, 'day').format('YYYY-MM-DD HH:mm:ss'),
        dayjs().subtract(4, 'day').format('YYYY-MM-DD HH:mm:ss'),
      ],
    ];

    for (const m of manutencoesData) {
      await db.query(
        `INSERT INTO manutencoes (id_veiculo, descricao_problema, custo_estimado, status, data_criacao, data_abertura, data_conclusao)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [m[0], m[1], m[2], m[3], m[4], m[4], m[5]],
      );
    }

    console.log(
      '✅ Base de dados populada com sucesso (6 veículos, 5 motoristas, locações, manutenções, pagamentos)!',
    );
  } catch (err) {
    console.error('❌ Erro ao popular banco de dados com seed:', err);
    throw err;
  }
}

module.exports = { seedDatabase };
