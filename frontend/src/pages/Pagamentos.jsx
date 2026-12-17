import { ConfirmDialog } from '../components/ui/FormModal.jsx';
import { formatCurrency as fmtVal } from '../formatters.js';
import RecordList from '../components/ui/RecordList.jsx';
import { useSearchParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { RefreshCw, Link2, CheckCircle, CreditCard } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  StatCard,
  Loading,
  EmptyState,
  Alert,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—');
const methods = {
  pix: 'Pix',
  credit_card: 'Cartão de crédito',
  debit_card: 'Cartão de débito',
  boleto: 'Boleto',
};
const method = (value) => methods[value] || value || '—';

function PaymentActions({ payment, onCopy, onApprove }) {
  if (payment.status !== 'pendente') return null;
  return (
    <div className="row-actions">
      <Btn
        size="sm"
        variant="secondary"
        onClick={onCopy}
        aria-label={`Gerar link para ${payment.motorista_nome}`}
      >
        <Link2 size={15} aria-hidden="true" /> Gerar link
      </Btn>
      <Btn
        size="sm"
        variant="secondary"
        onClick={onApprove}
        aria-label={`Aprovar pagamento de ${payment.motorista_nome} (demonstração)`}
      >
        <CheckCircle size={15} aria-hidden="true" /> Aprovar
      </Btn>
    </div>
  );
}

export default function Pagamentos() {
  const [pagamentos, setPagamentos] = useState([]);
  const [financeiro, setFinanceiro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [confirmation, setConfirmation] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [filtro, setFiltro] = useState('');
  const [params, setParams] = useSearchParams();
  const recordId = params.get('registro');
  const displayed = recordId ? pagamentos.filter(({ id }) => String(id) === recordId) : pagamentos;

  const load = () => {
    setLoadError(false);
    setLoading(true);
    Promise.all([api.getPagamentos(filtro ? { status: filtro } : {}), api.getFinanceiro()])
      .then(([p, f]) => {
        setPagamentos(Array.isArray(p) ? p : []);
        setFinanceiro(f.resumo);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };
  useEffect(load, [filtro]);

  const copiarLink = async (p) => {
    setFeedback(null);
    try {
      const link = await api.gerarLink(p.id_locacao);
      await navigator.clipboard.writeText(link.checkout_url);
      setFeedback({ variant: 'success', title: 'Link de pagamento copiado' });
    } catch (e) {
      setFeedback({
        variant: 'danger',
        title: 'Não foi possível copiar o link',
        message: e.message,
      });
    }
  };

  const aprovarDemo = (p) =>
    setConfirmation({
      title: 'Aprovar pagamento em modo de teste?',
      details: `Confirme a aprovação de ${fmtVal(p.valor)} para ${p.motorista_nome}.`,
      label: 'Aprovar em teste',
      variant: 'primary',
      onConfirm: async () => {
        await api.aprovarPagamentoDemo(p.id);
        load();
      },
    });

  const FILTROS = [
    { val: '', label: 'Todos' },
    { val: 'aprovado', label: 'Aprovados' },
    { val: 'pendente', label: 'Pendentes' },
    { val: 'rejeitado', label: 'Rejeitados' },
    { val: 'expirado', label: 'Expirados' },
  ];

  // ── Desktop Table Columns ──────────────────────────────────────
  const cols = ['Motorista e veículo', 'Valor', 'Status', 'Plano', 'Método', 'Data', 'Ações'];
  const actions = (p) => (
    <PaymentActions payment={p} onCopy={() => copiarLink(p)} onApprove={() => aprovarDemo(p)} />
  );

  return (
    <>
      <PageHeader
        title="Pagamentos"
        sub="Histórico de transações e cobranças"
        action={
          <Btn variant="secondary" size="sm" onClick={load} aria-label="Atualizar lista">
            <RefreshCw size={14} />
          </Btn>
        }
      />

      {feedback && (
        <div className="page-feedback">
          <Alert variant={feedback.variant} title={feedback.title}>
            {feedback.message}
          </Alert>
        </div>
      )}

      {/* Stats financeiros — 2 col mobile, 4 desktop */}
      {financeiro && (
        <div className="stat-strip">
          <StatCard
            label="Recebido (mês)"
            value={fmtVal(financeiro.total_recebido)}
            icon={CreditCard}
            color="var(--wf-success)"
          />
          <StatCard
            label="Pendente"
            value={fmtVal(financeiro.total_pendente)}
            icon={CreditCard}
            color="var(--wf-warning)"
          />
          <StatCard
            label="Aprovados"
            value={financeiro.qtd_aprovados}
            icon={CheckCircle}
            color="var(--wf-success)"
          />
          <StatCard
            label="Pendentes"
            value={financeiro.qtd_pendentes}
            icon={CreditCard}
            color="var(--wf-warning)"
          />
        </div>
      )}

      {/* Filtros */}
      {recordId && (
        <Alert
          variant="info"
          title={'Registro #' + recordId}
          action={
            <Btn
              variant="secondary"
              onClick={() => {
                setParams({});
                setFiltro('');
              }}
            >
              Ver todos os registros
            </Btn>
          }
        />
      )}
      <div className="filters" role="group" aria-label="Filtrar por status">
        {FILTROS.map((f) => (
          <Btn
            key={f.val}
            size="sm"
            variant="ghost"
            className="filter-button"
            aria-pressed={filtro === f.val}
            onClick={() => setFiltro(f.val)}
            style={{ flexShrink: 0 }}
          >
            {f.label}
          </Btn>
        ))}
      </div>

      {loading ? (
        <Loading text="Carregando pagamentos..." />
      ) : loadError ? (
        <Alert
          variant="danger"
          title="Não foi possível carregar os pagamentos"
          action={
            <Btn variant="secondary" onClick={load}>
              Tentar novamente
            </Btn>
          }
        />
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="Nenhum pagamento encontrado"
          description={
            filtro
              ? `Tente remover o filtro "${FILTROS.find((f) => f.val === filtro)?.label}"`
              : 'Registre uma locação para gerar o primeiro pagamento.'
          }
        />
      ) : (
        <RecordList
          key={filtro + ':' + recordId}
          label="Pagamentos"
          cols={cols}
          rows={displayed}
          sortValues={[
            (p) => p.motorista_nome,
            (p) => Number(p.valor),
            (p) => p.status,
            (p) => p.tipo_plano,
            (p) => p.metodo_pagamento,
            (p) => p.data_pagamento ?? p.data_criacao,
          ]}
          renderRow={(p) => [
            <div key="motorista" className="record-id">
              <strong>{p.motorista_nome}</strong>
              <span className="plate">{p.placa}</span>
            </div>,
            <strong key="valor" className="numeric">
              {fmtVal(p.valor)}
            </strong>,
            <Badge key="status" status={p.status} />,
            <Badge key="plano" status={p.tipo_plano} />,
            method(p.metodo_pagamento),
            <span key="data" className="muted numeric">
              {fmtData(p.data_pagamento || p.data_criacao)}
            </span>,
            actions(p),
          ]}
          renderCard={(p) => (
            <Card key={p.id} className="record-card">
              <div className="record-top">
                <div className="record-id">
                  <strong>{p.motorista_nome}</strong>
                  <span className="plate">{p.placa}</span>
                </div>
                <Badge status={p.status} />
              </div>
              <strong className="numeric">{fmtVal(p.valor)}</strong>
              <dl className="record-detail">
                <div>
                  <dt className="record-label">Plano</dt>
                  <dd>
                    <Badge status={p.tipo_plano} />
                  </dd>
                </div>
                <div>
                  <dt className="record-label">Método</dt>
                  <dd>{method(p.metodo_pagamento)}</dd>
                </div>
                <div>
                  <dt className="record-label">Data</dt>
                  <dd className="numeric">{fmtData(p.data_pagamento || p.data_criacao)}</dd>
                </div>
              </dl>
              {actions(p)}
            </Card>
          )}
        />
      )}
      {confirmation && (
        <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
      )}
    </>
  );
}
