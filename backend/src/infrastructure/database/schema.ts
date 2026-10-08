/**
 * Schema Drizzle ORM (MySQL) — fonte de verdade do banco principal.
 *
 * - Gere as migrações com:  npm run db:generate
 * - Aplique com:            npm run db:migrate
 * - Verifique a deriva com:  npm run db:lint
 *
 * O modo opcional SQLite usa o `setup.sql` (adaptado em runtime); o
 * `db:lint` confere que os dois arquivos continuem em sincronia.
 */
import { sql } from 'drizzle-orm';
import {
  date,
  datetime,
  decimal,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  varchar,
} from 'drizzle-orm/mysql-core';

export const motoristas = mysqlTable(
  'motoristas',
  {
    id: int('id').autoincrement().primaryKey(),
    nome: varchar('nome', { length: 255 }).notNull(),
    whatsapp: varchar('whatsapp', { length: 20 }).notNull(),
    cpf: varchar('cpf', { length: 14 }).notNull().unique(),
    cnh: varchar('cnh', { length: 20 }),
    endereco: text('endereco'),
    dataCadastro: datetime('data_cadastro').default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [index('idx_motoristas_whatsapp').on(t.whatsapp)],
);

export const veiculos = mysqlTable(
  'veiculos',
  {
    id: int('id').autoincrement().primaryKey(),
    marca: varchar('marca', { length: 100 }).notNull(),
    modelo: varchar('modelo', { length: 100 }).notNull(),
    placa: varchar('placa', { length: 10 }).notNull().unique(),
    ano: int('ano').notNull(),
    cor: varchar('cor', { length: 50 }),
    quilometragem: int('quilometragem').default(0),
    status: mysqlEnum('status', ['disponivel', 'alugado', 'manutencao', 'reservado']).default(
      'disponivel',
    ),
    valorSemanal: decimal('valor_semanal', { precision: 10, scale: 2 }).notNull(),
    valorMensal: decimal('valor_mensal', { precision: 10, scale: 2 }).notNull(),
    dataCadastro: datetime('data_cadastro').default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [index('idx_veiculos_status').on(t.status)],
);

export const locacoes = mysqlTable(
  'locacoes',
  {
    id: int('id').autoincrement().primaryKey(),
    idMotorista: int('id_motorista')
      .notNull()
      .references(() => motoristas.id, { onDelete: 'restrict' }),
    idVeiculo: int('id_veiculo')
      .notNull()
      .references(() => veiculos.id, { onDelete: 'restrict' }),
    tipoPlano: mysqlEnum('tipo_plano', ['semanal', 'mensal']).notNull(),
    dataInicio: date('data_inicio').notNull(),
    proximoVencimento: date('proximo_vencimento').notNull(),
    status: mysqlEnum('status', ['ativo', 'finalizado', 'inadimplente']).default('ativo'),
    dataCriacao: datetime('data_criacao').default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [
    index('idx_locacoes_status_vencimento').on(t.status, t.proximoVencimento),
    index('idx_locacoes_motorista_status').on(t.idMotorista, t.status),
    index('idx_locacoes_veiculo_status').on(t.idVeiculo, t.status),
  ],
);

export const pagamentos = mysqlTable(
  'pagamentos',
  {
    id: int('id').autoincrement().primaryKey(),
    idLocacao: int('id_locacao')
      .notNull()
      .references(() => locacoes.id, { onDelete: 'cascade' }),
    mpPreferenceId: varchar('mp_preference_id', { length: 255 }),
    mpPaymentId: varchar('mp_payment_id', { length: 255 }),
    valor: decimal('valor', { precision: 10, scale: 2 }).notNull(),
    status: mysqlEnum('status', ['pendente', 'aprovado', 'rejeitado', 'expirado']).default(
      'pendente',
    ),
    metodoPagamento: varchar('metodo_pagamento', { length: 100 }),
    dataPagamento: datetime('data_pagamento'),
    dataCriacao: datetime('data_criacao').default(sql`CURRENT_TIMESTAMP`),
  },
  (t) => [
    index('idx_pagamentos_status_criacao').on(t.status, t.dataCriacao),
    index('idx_pagamentos_mp_payment_id').on(t.mpPaymentId),
    index('idx_pagamentos_mp_preference_id').on(t.mpPreferenceId),
  ],
);

export const manutencoes = mysqlTable(
  'manutencoes',
  {
    id: int('id').autoincrement().primaryKey(),
    idVeiculo: int('id_veiculo')
      .notNull()
      .references(() => veiculos.id, { onDelete: 'cascade' }),
    descricaoProblema: text('descricao_problema').notNull(),
    custoEstimado: decimal('custo_estimado', { precision: 10, scale: 2 }),
    status: mysqlEnum('status', ['pendente', 'em_andamento', 'concluido', 'cancelado']).default(
      'pendente',
    ),
    dataCriacao: datetime('data_criacao').default(sql`CURRENT_TIMESTAMP`),
    dataAbertura: datetime('data_abertura').default(sql`CURRENT_TIMESTAMP`),
    dataConclusao: datetime('data_conclusao'),
  },
  (t) => [
    index('idx_manutencoes_status_criacao').on(t.status, t.dataCriacao),
    index('idx_manutencoes_veiculo_status').on(t.idVeiculo, t.status),
  ],
);

/** Todas as tabelas do schema, para as ferramentas db:lint/db:verify/db:clear. */
export const schema = { motoristas, veiculos, locacoes, pagamentos, manutencoes };
