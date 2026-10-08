function quoteIdentifier(identifier) {
  return `\`${String(identifier).replace(/`/g, '``')}\``;
}

async function columnExists(connection, databaseName, tableName, columnName) {
  const [rows] = await connection.query(
    `SELECT 1
       FROM information_schema.COLUMNS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?
      LIMIT 1`,
    [databaseName, tableName, columnName],
  );
  return rows.length > 0;
}

async function ensureColumn(connection, databaseName, tableName, columnName, definition) {
  if (await columnExists(connection, databaseName, tableName, columnName)) return;

  await connection.query(
    `ALTER TABLE ${quoteIdentifier(tableName)} ADD COLUMN ${quoteIdentifier(columnName)} ${definition}`,
  );
}

async function indexExists(connection, databaseName, tableName, indexName) {
  const [rows] = await connection.query(
    `SELECT 1
       FROM information_schema.STATISTICS
      WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND INDEX_NAME = ?
      LIMIT 1`,
    [databaseName, tableName, indexName],
  );
  return rows.length > 0;
}

async function ensureIndex(connection, databaseName, tableName, indexName, columns) {
  if (await indexExists(connection, databaseName, tableName, indexName)) return;

  const columnList = columns.map(quoteIdentifier).join(', ');
  await connection.query(
    `ALTER TABLE ${quoteIdentifier(tableName)} ADD INDEX ${quoteIdentifier(indexName)} (${columnList})`,
  );
}

module.exports = {
  id: '002_schema_compatibility_and_indexes',
  description: 'Atualiza bancos antigos e adiciona índices usados pelas consultas',

  async up(connection, { databaseName }) {
    // Compatibilidade com instalações criadas por versões antigas do setup.sql.
    await ensureColumn(
      connection,
      databaseName,
      'manutencoes',
      'data_abertura',
      'DATETIME NULL DEFAULT CURRENT_TIMESTAMP AFTER `data_criacao`',
    );
    await connection.query(
      'UPDATE manutencoes SET data_abertura = data_criacao WHERE data_abertura IS NULL',
    );

    const indexes = [
      ['motoristas', 'idx_motoristas_whatsapp', ['whatsapp']],
      ['veiculos', 'idx_veiculos_status', ['status']],
      ['locacoes', 'idx_locacoes_status_vencimento', ['status', 'proximo_vencimento']],
      ['locacoes', 'idx_locacoes_motorista_status', ['id_motorista', 'status']],
      ['locacoes', 'idx_locacoes_veiculo_status', ['id_veiculo', 'status']],
      ['pagamentos', 'idx_pagamentos_status_criacao', ['status', 'data_criacao']],
      ['pagamentos', 'idx_pagamentos_mp_payment_id', ['mp_payment_id']],
      ['pagamentos', 'idx_pagamentos_mp_preference_id', ['mp_preference_id']],
      ['manutencoes', 'idx_manutencoes_status_criacao', ['status', 'data_criacao']],
      ['manutencoes', 'idx_manutencoes_veiculo_status', ['id_veiculo', 'status']],
    ];

    for (const [tableName, indexName, columns] of indexes) {
      await ensureIndex(connection, databaseName, tableName, indexName, columns);
    }
  },
};
