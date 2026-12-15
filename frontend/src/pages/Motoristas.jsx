import { useEffect, useState } from 'react';
import { Plus, Pencil, RefreshCw, History, ExternalLink, Users, Trash2, AlertTriangle, Calendar } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Table,
  Modal,
  Input,
  Loading,
  EmptyState,
  Alert,
  StatCard,
  C_THEME as C,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const EMPTY = { nome: '', whatsapp: '', cpf: '', cnh: '', endereco: '' };
const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '—');
const fmtVal = (v) => 'R$ ' + parseFloat(v || 0).toFixed(2).replace('.', ',');

// ── Desktop Row Component ────────────────────────────────────────
function MotoristaRow({ m, onEdit, onHistorico, onDelete }) {
  const dias = m.proximo_vencimento ? dayjs(m.proximo_vencimento).diff(dayjs(), 'day') : null;
  const isAtrasado = dias !== null && dias < 0;
  const isVenceHoje = dias === 0;
  const isProximo = dias !== null && dias > 0 && dias <= 2;

  let vencStatus = 'var(--wf-muted)';
  if (isAtrasado) vencStatus = 'var(--wf-danger-strong)';
  else if (isVenceHoje || isProximo) vencStatus = 'var(--wf-warning-strong)';

  return [
    <div key="nome" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}>
      <p style={{ margin: 0, fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-text)' }}>
        {m.nome}
      </p>
      <a
        href={`https://wa.me/${(() => { const d = String(m.whatsapp || '').replace(/\D/g, ''); return d.length <= 11 ? `55${d}` : d; })()}`}
        target="_blank"
        rel="noreferrer"
        style={{ color: 'var(--wf-success-strong)', textDecoration: 'none', fontSize: 'var(--wf-font-size-sm)', display: 'inline-flex', alignItems: 'center', gap: 'var(--wf-space-1)' }}
        aria-label={`Abrir WhatsApp de ${m.nome}`}
      >
        {m.whatsapp} <ExternalLink size={12} aria-hidden="true" />
      </a>
    </div>,
    <div key="veiculo" style={{ fontSize: 'var(--wf-font-size-sm)', color: m.placa ? 'var(--wf-text-secondary)' : 'var(--wf-muted)' }}>
      {m.placa ? `${m.veiculo_modelo} (${m.placa})` : 'Sem veículo'}
    </div>,
    <div key="vencimento" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}>
      <span style={{ color: vencStatus, fontSize: 'var(--wf-font-size-sm)', fontWeight: 'var(--wf-font-weight-medium)' }}>
        {m.proximo_vencimento ? fmtData(m.proximo_vencimento) : '—'}
      </span>
      {(isAtrasado || isVenceHoje) && (
        <span style={{ fontSize: 'var(--wf-font-size-xs)', color: vencStatus }}>
          {isAtrasado ? `${Math.abs(dias)}d atraso` : 'Vence hoje'}
        </span>
      )}
    </div>,
    <div key="status" style={{ display: 'flex', alignItems: 'center' }}>
      <Badge status={m.locacao_status || 'finalizado'} />
    </div>,
    <div key="actions" style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
      <Btn size="sm" variant="secondary" onClick={() => onHistorico(m)} aria-label={`Ver histórico de ${m.nome}`}>
        <History size={13} />
      </Btn>
      <Btn size="sm" variant="secondary" onClick={() => onEdit(m)} aria-label={`Editar ${m.nome}`}>
        <Pencil size={13} />
      </Btn>
      <Btn size="sm" variant="danger" onClick={() => onDelete(m)} aria-label={`Excluir ${m.nome}`}>
        <Trash2 size={13} />
      </Btn>
    </div>,
  ];
}

// ── Mobile Card Component ────────────────────────────────────────
function MotoristaCard({ m, onEdit, onHistorico, onDelete }) {
  const dias = m.proximo_vencimento ? dayjs(m.proximo_vencimento).diff(dayjs(), 'day') : null;
  const isAtrasado = dias !== null && dias < 0;
  const isVenceHoje = dias === 0;
  const isProximo = dias !== null && dias > 0 && dias <= 2;

  let vencStatus = 'var(--wf-muted)';
  if (isAtrasado) vencStatus = 'var(--wf-danger-strong)';
  else if (isVenceHoje || isProximo) vencStatus = 'var(--wf-warning-strong)';

  return (
    <Card style={{ padding: 'var(--wf-space-4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontWeight: 'var(--wf-font-weight-semibold)', fontSize: 'var(--wf-font-size-lg)', color: 'var(--wf-text)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {m.nome}
          </p>
          <a
            href={`https://wa.me/${(() => { const d = String(m.whatsapp || '').replace(/\D/g, ''); return d.length <= 11 ? `55${d}` : d; })()}`}
            target="_blank"
            rel="noreferrer"
            style={{ color: 'var(--wf-success-strong)', textDecoration: 'none', fontSize: 'var(--wf-font-size-sm)', display: 'inline-flex', alignItems: 'center', gap: 'var(--wf-space-1)' }}
          >
            {m.whatsapp} <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
        <Badge status={m.locacao_status || 'finalizado'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Veículo
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: m.placa ? 'var(--wf-text)' : 'var(--wf-muted)' }}>
            {m.placa ? `${m.veiculo_modelo} (${m.placa})` : 'Sem veículo'}
          </p>
        </div>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Vencimento
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: vencStatus, fontWeight: 'var(--wf-font-weight-medium)' }}>
            {m.proximo_vencimento ? fmtData(m.proximo_vencimento) : '—'}
            {isAtrasado && ` (${Math.abs(dias)}d atraso)`}
            {isVenceHoje && ' (hoje)'}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 'var(--wf-space-2)', justifyContent: 'flex-end' }}>
        <Btn size="sm" variant="secondary" onClick={() => onHistorico(m)}>
          <History size={13} /> Histórico
        </Btn>
        <Btn size="sm" variant="secondary" onClick={() => onEdit(m)}>
          <Pencil size={13} />
        </Btn>
        <Btn size="sm" variant="danger" onClick={() => onDelete(m)}>
          <Trash2 size={13} />
        </Btn>
      </div>
    </Card>
  );
}

export default function Motoristas() {
  const [motoristas, setMotoristas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [histMotorista, setHistMotorista] = useState(null);
  const [historico, setHistorico] = useState([]);

  const load = (s = '') => {
    setLoading(true);
    api
      .getMotoristas(s)
      .then((m) => setMotoristas(Array.isArray(m) ? m : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(() => load(''), []);

  const abrir = (m = null) => {
    setForm(m ? { ...m } : EMPTY);
    setErro('');
    setModal(m ? 'edit' : 'create');
  };
  const fechar = () => {
    setModal(null);
    setErro('');
  };

  const salvar = async () => {
    if (!form.nome || !form.whatsapp || !form.cpf || !form.cnh) {
      setErro('Preencha nome, WhatsApp, CPF e CNH.');
      return;
    }
    setSaving(true);
    try {
      if (modal === 'create') await api.criarMotorista(form);
      else await api.atualizarMotorista(form.id, form);
      fechar();
      load('');
    } catch (e) {
      setErro(e.message);
    } finally {
      setSaving(false);
    }
  };

  const verHistorico = async (m) => {
    setHistMotorista(m);
    try {
      const h = await api.getPagamentosMotorista(m.id);
      setHistorico(h);
    } catch {
      setHistorico([]);
    }
  };

  const excluir = async (m) => {
    if (!confirm(`Excluir motorista "${m.nome}"?`)) return;
    try {
      await api.deletarMotorista(m.id);
      load(busca);
    } catch (e) {
      alert(e.message);
    }
  };

  const exibidos = motoristas.filter(
    (m) => !busca || `${m.nome} ${m.whatsapp} ${m.cpf}`.toLowerCase().includes(busca.toLowerCase()),
  );

  // Stats
  const total = motoristas.length;
  const ativos = motoristas.filter(m => m.locacao_status === 'ativo').length;
  const inadimplentes = motoristas.filter(m => m.locacao_status === 'inadimplente').length;
  const proximoVenc = motoristas.filter(m => {
    const d = m.proximo_vencimento ? dayjs(m.proximo_vencimento).diff(dayjs(), 'day') : null;
    return d !== null && d >= 0 && d <= 2;
  }).length;

  // ── Desktop Table Columns ──────────────────────────────────────
  const cols = ['Motorista', 'Veículo', 'Próx. Vencimento', 'Status Locação', 'Ações'];

  return (
    <>
      <PageHeader
        title="Motoristas"
        sub={`${total} cadastrado(s) · ${ativos} em locação ativa`}
        action={
          <div style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
            <Btn variant="secondary" size="sm" onClick={() => load('')} aria-label="Atualizar lista">
              <RefreshCw size={14} />
            </Btn>
            <Btn size="sm" onClick={() => abrir()}>
              <Plus size={14} /> Novo
            </Btn>
          </div>
        }
      />

      {/* Stats row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-4)' }} className="motorista-stats">
        <StatCard label="Total" value={total} icon={Users} color="var(--wf-brand-primary)" />
        <StatCard label="Em locação" value={ativos} icon={Users} color="var(--wf-info)" sub="Ativos" />
        {inadimplentes > 0 && <StatCard label="Inadimplentes" value={inadimplentes} icon={AlertTriangle} color="var(--wf-danger)" sub="Ação necessária" />}
        {proximoVenc > 0 && <StatCard label="Venc. próximo (≤2d)" value={proximoVenc} icon={Calendar} color="var(--wf-warning)" sub="Acompanhar" />}
      </div>

      {/* Busca */}
      <div style={{ marginBottom: 'var(--wf-space-4)' }}>
        <input
          placeholder="Buscar nome, WhatsApp ou CPF..."
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            load(e.target.value);
          }}
          style={{
            background: 'var(--wf-surface-sunken)',
            border: '1px solid var(--wf-border-strong)',
            borderRadius: 'var(--wf-radius-lg)',
            padding: '10px 14px',
            color: 'var(--wf-text)',
            fontSize: 'var(--wf-font-size-base)',
            width: '100%',
            outline: 'none',
            fontFamily: 'var(--wf-font-body)',
            boxSizing: 'border-box',
          }}
          aria-label="Buscar motoristas"
        />
      </div>

      {loading ? (
        <Loading text="Carregando motoristas..." />
      ) : exibidos.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum motorista encontrado"
          description={busca ? 'Tente alterar os termos da busca.' : 'Cadastre o primeiro motorista para começar a operação.'}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div style={{ display: 'none' }} className="desktop-table">
            <Table
              cols={cols}
              rows={exibidos}
              renderRow={(m) => MotoristaRow({ m, onEdit: abrir, onHistorico: verHistorico, onDelete: excluir })}
              empty="Nenhum motorista encontrado."
            />
          </div>

          {/* Mobile Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-3)' }} className="mobile-cards">
            {exibidos.map((m) => (
              <MotoristaCard key={m.id} m={m} onEdit={abrir} onHistorico={verHistorico} onDelete={excluir} />
            ))}
          </div>
        </>
      )}

      {/* Modal criar/editar */}
      {modal && (
        <Modal title={modal === 'create' ? 'Novo Motorista' : 'Editar Motorista'} onClose={fechar}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-4)' }}>
            <Input
              label="Nome completo *"
              value={form.nome}
              onChange={(e) => setForm({ ...form, nome: e.target.value })}
            />
            <Input
              label="WhatsApp *"
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
              placeholder="(81) 99999-9999"
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--wf-space-3)' }}>
              <Input
                label="CPF *"
                value={form.cpf}
                onChange={(e) => setForm({ ...form, cpf: e.target.value })}
                placeholder="000.000.000-00"
              />
              <Input
                label="CNH *"
                value={form.cnh}
                onChange={(e) => setForm({ ...form, cnh: e.target.value })}
              />
            </div>
            <Input
              label="Endereço"
              value={form.endereco}
              onChange={(e) => setForm({ ...form, endereco: e.target.value })}
            />
            {erro && <Alert variant="danger" title="Erro ao salvar" style={{ margin: 0 }}>{erro}</Alert>}
            <div style={{ display: 'flex', gap: 'var(--wf-space-2)', justifyContent: 'flex-end' }}>
              <Btn variant="secondary" onClick={fechar}>
                Cancelar
              </Btn>
              <Btn onClick={salvar} disabled={saving}>
                {saving ? 'Salvando...' : 'Salvar'}
              </Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal histórico */}
      {histMotorista && (
        <Modal
          title={`Histórico — ${histMotorista.nome}`}
          onClose={() => {
            setHistMotorista(null);
            setHistorico([]);
          }}
        >
          {historico.length === 0 ? (
            <EmptyState icon={History} title="Nenhum pagamento encontrado" description="Este motorista ainda não possui pagamentos registrados." />
          ) : (
            <Table
              cols={['Data', 'Valor', 'Status']}
              rows={historico}
              renderRow={(p) => [
                fmtData(p.data_pagamento || p.data_criacao),
                <strong key="valor" style={{ color: p.status === 'aprovado' ? 'var(--wf-success-strong)' : 'var(--wf-text)' }}>
                  {fmtVal(p.valor)}
                </strong>,
                <Badge key="status" status={p.status} />,
              ]}
              empty="Nenhum pagamento encontrado."
            />
          )}
        </Modal>
      )}

      <style>{`
        @media (min-width: 769px) {
          .desktop-table { display: block !important; }
          .mobile-cards { display: none !important; }
          .motorista-stats { grid-template-columns: repeat(4, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .desktop-table { display: none !important; }
          .mobile-cards { display: flex !important; }
          .motorista-stats { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </>
  );
}