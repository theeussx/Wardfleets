import { useEffect, useState } from 'react';
import { RefreshCw, Link2, CreditCard, CheckCircle } from 'lucide-react';
import { PageHeader, Card, Badge, Btn, C_THEME as C } from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—');
const fmtVal = (v) =>
  'R$ ' +
  parseFloat(v || 0)
    .toFixed(2)
    .replace('.', ',');

function PagamentoCard({ p, onCopiarLink, onAprovarDemo }) {
  return (
    <div
      style={{
        background: '#0f172a',
        border: '1px solid #334155',
        borderRadius: 10,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: C.text }}>
            {p.motorista_nome}
          </p>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: C.muted }}>
            {p.placa} · {p.metodo_pagamento || '—'}
          </p>
        </div>
        <strong style={{ fontSize: 16, color: p.status === 'aprovado' ? '#4ade80' : C.text }}>
          {fmtVal(p.valor)}
        </strong>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <Badge status={p.tipo_plano} />
          <Badge status={p.status} />
        </div>
        <span style={{ fontSize: 11, color: C.muted }}>
          {fmtData(p.data_pagamento || p.data_criacao)}
        </span>
      </div>

      {p.status === 'pendente' && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn size="sm" variant="secondary" onClick={() => onCopiarLink(p)}>
            <Link2 size={13} /> Gerar Link
          </Btn>
          <Btn size="sm" variant="primary" onClick={() => onAprovarDemo(p)}>
            <CheckCircle size={13} /> Aprovar (Demo)
          </Btn>
        </div>
      )}
    </div>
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
    if (
      !confirm(
        `Aprovar pagamento pendente de ${fmtVal(p.valor)} de ${p.motorista_nome} (Modo Teste)?`,
      )
    )
      return;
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

  return (
    <>
      <PageHeader
        title="Pagamentos"
        sub="Histórico de transações"
        action={
          <Btn variant="secondary" size="sm" onClick={load}>
            <RefreshCw size={14} />
          </Btn>
        }
      />

      {/* Stats financeiros */}
      {financeiro && (
        <div
          style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}
          className="pay-stats"
        >
          {[
            { label: 'Recebido (mês)', value: fmtVal(financeiro.total_recebido), color: '#22c55e' },
            { label: 'Pendente', value: fmtVal(financeiro.total_pendente), color: '#eab308' },
            { label: 'Aprovados', value: financeiro.qtd_aprovados, color: '#22c55e' },
            { label: 'Pendentes', value: financeiro.qtd_pendentes, color: '#eab308' },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: '#1e293b',
                border: '1px solid #334155',
                borderRadius: 10,
                padding: '14px 16px',
              }}
            >
              <p
                style={{
                  margin: '0 0 4px',
                  fontSize: 11,
                  color: C.muted,
                  textTransform: 'uppercase',
                  letterSpacing: 0.4,
                }}
              >
                {s.label}
              </p>
              <p
                style={{
                  margin: 0,
                  fontSize: 22,
                  fontWeight: 700,
                  color: s.color,
                  fontFamily: 'Syne,sans-serif',
                }}
              >
                {s.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Filtros */}
      <div
        style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}
      >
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
        <p style={{ textAlign: 'center', color: C.muted, padding: 40 }}>Carregando...</p>
      ) : pagamentos.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '40px 24px' }}>
          <CreditCard size={32} color={C.muted} style={{ marginBottom: 12 }} />
          <p style={{ margin: 0, color: C.muted }}>Nenhum pagamento encontrado.</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {pagamentos.map((p, i) => (
            <PagamentoCard
              key={p.id || i}
              p={p}
              onCopiarLink={copiarLink}
              onAprovarDemo={aprovarDemo}
            />
          ))}
        </div>
      )}

      <style>{`
        @media (min-width: 640px) {
          .pay-stats { grid-template-columns: repeat(4, 1fr) !important; }
        }
      `}</style>
    </>
  );
}
