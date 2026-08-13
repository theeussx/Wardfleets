const fs = require('fs');
const path = require('path');

function splitSqlStatements(sql) {
  // O setup atual não possui procedures/triggers; remover comentários de linha e
  // separar por ponto e vírgula é suficiente e mantém multipleStatements
  // desabilitado nas conexões utilizadas pela aplicação.
  return sql
    .split(/\r?\n/)
    .filter(line => !line.trim().startsWith('--'))
    .join('\n')
    .split(';')
    .map(statement => statement.trim())
    .filter(Boolean);
}

module.exports = {
  id: '001_initial_schema',
  description: 'Cria as tabelas necessárias para a gestão da frota',

  async up(connection) {
    const schemaPath = path.join(__dirname, '../../../../setup.sql');
    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const statements = splitSqlStatements(schemaSql);

    for (const statement of statements) {
      await connection.query(statement);
    }
  },
};
