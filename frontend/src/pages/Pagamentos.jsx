import { useEffect, useState } from 'react';
import { RefreshCw, Link2 } from 'lucide-react';
import { PageHeader, Card, Badge, Btn, Table, StatCard, C_THEME as C } from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = d => d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—';
const fmtVal = v => 'R$ ' + parseFloat(v||0).toFixed(2).replace('.',',');

export default function Pagamentos() {
  const [pagamentos, setPagamentos] = useState([]);
  const [financeiro, setFinanceiro] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filtro, setFiltro] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      api.getPagamentos(filtro ? { status: filtro } : {}),
      api.getFinanceiro(),
    ]).then(([p, f]) => { setPagamentos(p); setFinanceiro(f.resumo); })
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(load, [filtro]);

  const copiarLink = async (p) => {
    try {
      const link = await api.gerarLink(p.id_locacao);
      navigator.clipboard.writeText(link.checkout_url);
      alert('Link copiado: ' + link.checkout_url);
    } catch (e) { alert(e.message); }
  };

  return (
    <>
      <PageHeader
        title="Pagamentos"
        sub="Histórico de transações e cobranças"
        action={<Btn variant="secondary" size="sm" onClick={load}><RefreshCw size={14} /></Btn>}
      />

      {/* Stats */}
      {financeiro && (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
          <StatCard label="Recebido (mês)" value={fmtVal(financeiro.total_recebido)} color="#22c55e" />
          <StatCard label="Pendente"       value={fmtVal(financeiro.total_pendente)}  color="#eab308" />
          <StatCard label="Aprovados"      value={financeiro.qtd_aprovados}           color="#22c55e" />
          <StatCard label="Pendentes"      value={financeiro.qtd_pendentes}           color="#eab308" />
        </div>
      )}

      {/* Filtros */}
      <div style={{ display:'flex', gap:8, marginBottom:16 }}>
        {['', 'aprovado', 'pendente', 'rejeitado', 'expirado'].map(s => (
          <Btn key={s} size="sm" variant={filtro === s ? 'primary' : 'secondary'} onClick={() => setFiltro(s)}>
            {s === '' ? 'Todos' : s.charAt(0).toUpperCase() + s.slice(1)}
          </Btn>
        ))}
      </div>

      <Card style={{ padding:0 }}>
        {loading
          ? <p style={{ padding:40, textAlign:'center', color:C.muted }}>Carregando...</p>
          : <Table
              cols={['Motorista', 'Veículo', 'Plano', 'Valor', 'Método', 'Data', 'Status', 'Ações']}
              rows={pagamentos}
              renderRow={p => [
                p.motorista_nome,
                <span style={{ fontSize:12, color:C.muted }}>{p.placa}</span>,
                <Badge status={p.tipo_plano} />,
                <strong style={{ color: p.status === 'aprovado' ? '#4ade80' : C.text }}>{fmtVal(p.valor)}</strong>,
                p.metodo_pagamento || '—',
                <span style={{ fontSize:11, color:C.muted }}>{fmtData(p.data_pagamento || p.data_criacao)}</span>,
                <Badge status={p.status} />,
                p.status === 'pendente'
                  ? <Btn size="sm" variant="secondary" onClick={() => copiarLink(p)} title="Gerar novo link"><Link2 size={13} /></Btn>
                  : null,
              ]}
            />
        }
      </Card>
    </>
  );
}
