import { useEffect, useState } from 'react';
import { RefreshCw, Link2, CheckCircle, CreditCard } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Table,
  StatCard,
  Loading,
  EmptyState,
  C_THEME as C,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—');
const fmtVal = (v) => 'R$ ' + parseFloat(v || 0).toFixed(2).replace('.', ',');

// ── Desktop Row Component ────────────────────────────────────────
function PagamentoRow({ p, onCopiarLink, onAprovarDemo }) {
  return [
    <div key="motorista" style={{ display: 'flex', alignItems: 'center', gap: 'var(--wf-space-3)' }}>
      <span style={{ fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-text)' }}>{p.motorista_nome}</span>
      <span style={{ fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)', fontFamily: 'var(--wf-font-mono)' }}>{p.placa}</span>
    </div>,
    <div key="plano" style={{ display: 'flex', alignItems: 'center', gap: 'var(--wf-space-2)' }}>
      <Badge status={p.tipo_plano} />
    </div>,
    <div key="metodo" style={{ fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-text-secondary)' }}>
      {p.metodo_pagamento || '—'}
    </div>,
    <strong key="valor" style={{ color: p.status === 'aprovado' ? 'var(--wf-success-strong)' : 'var(--wf-text)', fontSize: 'var(--wf-font-size-base)' }}>
      {fmtVal(p.valor)}
    </strong>,
    <div key="status" style={{ display: 'flex', alignItems: 'center', gap: 'var(--wf-space-2)' }}>
      <Badge status={p.status} />
    </div>,
    <span key="data" style={{ fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)' }}>
      {fmtData(p.data_pagamento || p.data_criacao)}
    </span>,
    <div key="actions" style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
      {p.status === 'pendente' && (
        <>
          <Btn size="sm" variant="secondary" onClick={() => onCopiarLink(p)} aria-label={`Gerar link para ${p.motorista_nome}`}>
            <Link2 size={14} /> Link
          </Btn>
          <Btn size="sm" variant="primary" onClick={() => onAprovarDemo(p)} aria-label={`Aprovar pagamento de ${p.motorista_nome}`}>
            <CheckCircle size={14} /> Aprovar
          </Btn>
        </>
      )}
    </div>,
  ];
}

// ── Mobile Card Component ────────────────────────────────────────
function PagamentoCard({ p, onCopiarLink, onAprovarDemo }) {
  return (
    <Card style={{ padding: 'var(--wf-space-4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div style={{ minWidth: 0 }}>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontWeight: 'var(--wf-font-weight-semibold)', fontSize: 'var(--wf-font-size-lg)', color: 'var(--wf-text)' }}>
            {p.motorista_nome}
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)' }}>
            {p.placa} · {p.metodo_pagamento || '—'}
          </p>
        </div>
        <strong style={{ fontSize: 'var(--wf-font-size-xl)', fontWeight: 'var(--wf-font-weight-bold)', color: p.status === 'aprovado' ? 'var(--wf-success-strong)' : 'var(--wf-text)', flexShrink: 0 }}>
          {fmtVal(p.valor)}
        </strong>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--wf-space-2)', marginBottom: 'var(--wf-space-3)' }}>
        <Badge status={p.tipo_plano} />
        <Badge status={p.status} />
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--wf-space-2)' }}>
        <span style={{ fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted)' }}>
          {fmtData(p.data_pagamento || p.data_criacao)}
        </span>
        {p.status === 'pendente' && (
          <div style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
            <Btn size="sm" variant="secondary" onClick={() => onCopiarLink(p)}>
              <Link2 size={13} /> Gerar Link
            </Btn>
            <Btn size="sm" variant="primary" onClick={() => onAprovarDemo(p)}>
              <CheckCircle size={13} /> Aprovar (Demo)
            </Btn>
          </div>
        )}
      </div>
    </Card>
  );
}

export default function Pagamentos() {
  const [pagamentos, setPagamentos] = useState([]);
  const [financeiro, setFinanceiro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([api.getPagamentos(filtro ? { status: filtro } : {}), api.getFinanceiro()])
      .then(([p, f]) => {
        setPagamentos(Array.isArray(p) ? p : []);
        setFinanceiro(f.resumo);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(load, [filtro]);

  const copiarLink = async (p) => {
    try {
      const link = await api.gerarLink(p.id_locacao);
      navigator.clipboard.writeText(link.checkout_url);
      alert('Link copiado!');
    } catch (e) {
      alert(e.message);
    }
  };

  const aprovarDemo = async (p) => {
    if (!confirm(`Aprovar pagamento pendente de ${fmtVal(p.valor)} de ${p.motorista_nome} (Modo Teste)?`)) return;
    try {
      await api.aprovarPagamentoDemo(p.id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const FILTROS = [
    { val: '', label: 'Todos' },
    { val: 'aprovado', label: 'Aprovados' },
    { val: 'pendente', label: 'Pendentes' },
    { val: 'rejeitado', label: 'Rejeitados' },
    { val: 'expirado', label: 'Expirados' },
  ];

  // ── Desktop Table Columns ──────────────────────────────────────
  const cols = ['Motorista', 'Plano', 'Método', 'Valor', 'Status', 'Data', 'Ações'];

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

      {/* Stats financeiros — 2 col mobile, 4 desktop */}
      {financeiro && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-5)' }} className="pay-stats">
          <StatCard label="Recebido (mês)" value={fmtVal(financeiro.total_recebido)} icon={CreditCard} color="var(--wf-success)" />
          <StatCard label="Pendente" value={fmtVal(financeiro.total_pendente)} icon={CreditCard} color="var(--wf-warning)" />
          <StatCard label="Aprovados" value={financeiro.qtd_aprovados} icon={CheckCircle} color="var(--wf-success)" />
          <StatCard label="Pendentes" value={financeiro.qtd_pendentes} icon={CreditCard} color="var(--wf-warning)" />
        </div>
      )}

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 'var(--wf-space-2)', marginBottom: 'var(--wf-space-4)', overflowX: 'auto', paddingBottom: 'var(--wf-space-1)', flexWrap: 'wrap' }}>
        {FILTROS.map((f) => (
          <Btn
            key={f.val}
            size="sm"
            variant={filtro === f.val ? 'primary' : 'secondary'}
            onClick={() => setFiltro(f.val)}
            style={{ flexShrink: 0 }}
          >
            {f.label}
          </Btn>
        ))}
      </div>

      {loading ? (
        <Loading text="Carregando pagamentos..." />
      ) : pagamentos.length === 0 ? (
        <EmptyState icon={CreditCard} title="Nenhum pagamento encontrado" description={filtro ? `Tente remover o filtro "${FILTROS.find(f => f.val === filtro)?.label}"` : 'Registre uma locação para gerar o primeiro pagamento.'} />
      ) : (
        <>
          {/* Desktop Table */}
          <div style={{ display: 'none' }} className="desktop-table">
            <Table
              cols={cols}
              rows={pagamentos}
              renderRow={(p) => PagamentoRow({ p, onCopiarLink: copiarLink, onAprovarDemo: aprovarDemo })}
              empty="Nenhum pagamento encontrado."
            />
          </div>

          {/* Mobile Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-3)' }} className="mobile-cards">
            {pagamentos.map((p, i) => (
              <PagamentoCard key={p.id || i} p={p} onCopiarLink={copiarLink} onAprovarDemo={aprovarDemo} />
            ))}
          </div>
        </>
      )}

      <style>{`
        @media (min-width: 769px) {
          .desktop-table { display: block !important; }
          .mobile-cards { display: none !important; }
          .pay-stats { grid-template-columns: repeat(4, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .desktop-table { display: none !important; }
          .mobile-cards { display: flex !important; }
          .pay-stats { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </>
  );
}