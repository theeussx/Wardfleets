import { formatCurrency as displayMoney } from '../formatters.js';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Pencil } from 'lucide-react';
import {
  Alert,
  Badge,
  Btn,
  EmptyState,
  Loading,
  PageHeader,
  Table,
} from '../components/ui/index.jsx';
import api from '../services/api.js';

const number = new Intl.NumberFormat('pt-BR');
const shortDate = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short' });
const missing = 'Indisponível';
const display = (value) => (value == null || value === '' ? missing : value);
const displayDate = (value) =>
  value ? shortDate.format(new Date(value.slice(0, 10) + 'T12:00:00')) : missing;

const ENTITIES = {
  vehicle: {
    label: 'Veículo',
    path: '/veiculos',
    load: api.getVeiculo,
    title: (v) => v.marca + ' ' + v.modelo,
    fields: (v) => [
      [
        'Placa',
        <span key="placa" className="plate">
          {v.placa}
        </span>,
      ],
      ['Status', <Badge key="status" status={v.status} />],
      ['Ano', v.ano],
      ['Cor', v.cor],
      ['Quilometragem', v.quilometragem == null ? null : number.format(v.quilometragem) + ' km'],
      ['Tarifa semanal', displayMoney(v.valor_semanal)],
      ['Tarifa mensal', displayMoney(v.valor_mensal)],
      ['Cadastro', displayDate(v.data_cadastro)],
    ],
  },
  driver: {
    label: 'Motorista',
    path: '/motoristas',
    load: api.getMotorista,
    loadHistory: api.getPagamentosMotorista,
    title: (m) => m.nome,
    fields: (m) => [
      ['WhatsApp', m.whatsapp],
      ['CPF', m.cpf],
      ['CNH', m.cnh],
      ['Endereço', m.endereco],
      [
        'Veículo locado',
        m.placa
          ? [m.veiculo_marca, m.veiculo_modelo, m.placa].filter(Boolean).join(' · ')
          : 'Sem locação ativa',
      ],
      [
        'Próximo vencimento',
        m.locacao_id ? displayDate(m.proximo_vencimento) : 'Sem locação ativa',
      ],
    ],
  },
};

export default function EntityDetails({ kind }) {
  const { id } = useParams();
  const entity = ENTITIES[kind];
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    if (!/^\d+$/.test(id)) {
      setResult({ error: { status: 404 } });
      return;
    }
    entity.load(id).then(
      async (record) => {
        if (!active) return;
        setResult({ record });
        if (!entity.loadHistory) return;
        try {
          const payments = await entity.loadHistory(id);
          if (active) setHistory({ payments });
        } catch {
          if (active) setHistory({ error: true });
        }
      },
      (error) => {
        if (active) setResult({ error });
      },
    );
    return () => {
      active = false;
    };
  }, [entity, id, attempt]);

  const retry = () => {
    setResult(null);
    setHistory(null);
    setAttempt((value) => value + 1);
  };
  const record = result?.record;
  return (
    <>
      <Link className="detail-back" to={entity.path}>
        <ArrowLeft size={16} aria-hidden="true" /> Voltar à lista
      </Link>
      <PageHeader
        title={record ? entity.title(record) : entity.label}
        sub={record ? entity.label + ' #' + record.id : undefined}
        action={
          record && (
            <Link className="btn btn-secondary" to={entity.path + '?editar=' + record.id}>
              <Pencil size={16} aria-hidden="true" /> Editar cadastro
            </Link>
          )
        }
      />
      {!result ? (
        <Loading text="Carregando cadastro…" />
      ) : result.error?.status === 404 ? (
        <EmptyState
          title="Cadastro não encontrado"
          description="Volte à lista para localizar outro registro."
        />
      ) : result.error ? (
        <Alert
          variant="danger"
          title="Não foi possível carregar o cadastro"
          action={
            <Btn variant="secondary" onClick={retry}>
              Tentar novamente
            </Btn>
          }
        />
      ) : (
        <>
          <section className="surface entity-panel" aria-labelledby="entity-info">
            <h2 id="entity-info">Informações cadastrais</h2>
            <dl className="entity-fields">
              {entity.fields(record).map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{display(value)}</dd>
                </div>
              ))}
            </dl>
          </section>
          {entity.loadHistory && (
            <section className="surface entity-panel" aria-labelledby="entity-history">
              <h2 id="entity-history">Histórico de pagamentos</h2>
              {!history ? (
                <Loading text="Carregando pagamentos…" />
              ) : history.error ? (
                <Alert
                  variant="danger"
                  title="O histórico está indisponível"
                  action={
                    <Btn variant="secondary" onClick={retry}>
                      Tentar novamente
                    </Btn>
                  }
                />
              ) : (
                <Table
                  label="Histórico de pagamentos"
                  cols={['Data', 'Valor', 'Status']}
                  rows={history.payments}
                  renderRow={(payment) => [
                    displayDate(payment.data_pagamento ?? payment.data_criacao),
                    displayMoney(payment.valor),
                    <Badge key="status" status={payment.status} />,
                  ]}
                />
              )}
            </section>
          )}
        </>
      )}
    </>
  );
}
