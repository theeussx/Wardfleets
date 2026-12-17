import { FormModal, ConfirmDialog } from '../components/ui/FormModal.jsx';
import { formatCurrency as fmtVal } from '../formatters.js';
import RecordList from '../components/ui/RecordList.jsx';
import { Link } from 'react-router-dom';
import { useRecordAction } from '../components/ui/useRecordAction.js';
import { useEffect, useState } from 'react';
import { normalizeSearch } from '../search.js';
import {
  Plus,
  Pencil,
  RefreshCw,
  History,
  ExternalLink,
  Users,
  Trash2,
  AlertTriangle,
  Calendar,
} from 'lucide-react';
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
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const EMPTY = { nome: '', whatsapp: '', cpf: '', cnh: '', endereco: '' };
const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '—');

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
      <p
        style={{ margin: 0, fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-text)' }}
      >
        <Link to={'/motoristas/' + m.id}>{m.nome}</Link>
      </p>
      <a
        href={`https://wa.me/${(() => {
          const d = String(m.whatsapp || '').replace(/\D/g, '');
          return d.length <= 11 ? `55${d}` : d;
        })()}`}
        target="_blank"
        rel="noreferrer"
        style={{
          color: 'var(--wf-success-strong)',
          textDecoration: 'none',
          fontSize: 'var(--wf-font-size-sm)',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 'var(--wf-space-1)',
        }}
        aria-label={`Abrir WhatsApp de ${m.nome}`}
      >
        {m.whatsapp} <ExternalLink size={12} aria-hidden="true" />
      </a>
    </div>,
    <div
      key="veiculo"
      style={{
        fontSize: 'var(--wf-font-size-sm)',
        color: m.placa ? 'var(--wf-text-secondary)' : 'var(--wf-muted)',
      }}
    >
      {m.placa ? `${m.veiculo_modelo} (${m.placa})` : 'Sem veículo'}
    </div>,
    <div
      key="vencimento"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}
    >
      <span
        style={{
          color: vencStatus,
          fontSize: 'var(--wf-font-size-sm)',
          fontWeight: 'var(--wf-font-weight-medium)',
        }}
      >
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
      <Btn
        size="sm"
        variant="secondary"
        onClick={() => onHistorico(m)}
        aria-label={`Ver histórico de ${m.nome}`}
      >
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
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          gap: 'var(--wf-space-3)',
          marginBottom: 'var(--wf-space-3)',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              margin: '0 0 var(--wf-space-1)',
              fontWeight: 'var(--wf-font-weight-semibold)',
              fontSize: 'var(--wf-font-size-lg)',
              color: 'var(--wf-text)',
            }}
          >
            <Link to={'/motoristas/' + m.id}>{m.nome}</Link>
          </p>
          <a
            href={`https://wa.me/${(() => {
              const d = String(m.whatsapp || '').replace(/\D/g, '');
              return d.length <= 11 ? `55${d}` : d;
            })()}`}
            target="_blank"
            rel="noreferrer"
            style={{
              color: 'var(--wf-success-strong)',
              textDecoration: 'none',
              fontSize: 'var(--wf-font-size-sm)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--wf-space-1)',
            }}
          >
            {m.whatsapp} <ExternalLink size={12} aria-hidden="true" />
          </a>
        </div>
        <Badge status={m.locacao_status || 'finalizado'} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: 'var(--wf-space-3)',
          marginBottom: 'var(--wf-space-3)',
        }}
      >
        <div>
          <p
            style={{
              margin: '0 0 var(--wf-space-1)',
              fontSize: 'var(--wf-font-size-xs)',
              color: 'var(--wf-muted-strong)',
              fontWeight: 'var(--wf-font-weight-semibold)',
              letterSpacing: '0.04em',
            }}
          >
            Veículo
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 'var(--wf-font-size-sm)',
              color: m.placa ? 'var(--wf-text)' : 'var(--wf-muted)',
            }}
          >
            {m.placa ? `${m.veiculo_modelo} (${m.placa})` : 'Sem veículo'}
          </p>
        </div>
        <div>
          <p
            style={{
              margin: '0 0 var(--wf-space-1)',
              fontSize: 'var(--wf-font-size-xs)',
              color: 'var(--wf-muted-strong)',
              fontWeight: 'var(--wf-font-weight-semibold)',
              letterSpacing: '0.04em',
            }}
          >
            Vencimento
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 'var(--wf-font-size-sm)',
              color: vencStatus,
              fontWeight: 'var(--wf-font-weight-medium)',
            }}
          >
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
  const [confirmation, setConfirmation] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [busca, setBusca] = useState('');
  const [histMotorista, setHistMotorista] = useState(null);
  const [historico, setHistorico] = useState(null);
  const [historyAttempt, setHistoryAttempt] = useState(0);

  const load = () => {
    setLoadError(false);
    setLoading(true);
    api
      .getMotoristas()
      .then((m) => setMotoristas(Array.isArray(m) ? m : []))
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  useEffect(() => {
    if (!histMotorista) return;
    let active = true;
    api.getPagamentosMotorista(histMotorista.id).then(
      (payments) => {
        if (active) setHistorico({ payments });
      },
      () => {
        if (active) setHistorico({ error: true });
      },
    );
    return () => {
      active = false;
    };
  }, [histMotorista, historyAttempt]);

  const abrir = (m = null) => {
    setForm(m ? { ...m } : EMPTY);
    setErro('');
    setModal(m ? 'edit' : 'create');
  };
  useRecordAction({ records: motoristas, loading, onCreate: abrir, onEdit: abrir });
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
      load();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSaving(false);
    }
  };

  const verHistorico = (m) => {
    setHistorico(null);
    setHistMotorista(m);
  };

  const excluir = (m) =>
    setConfirmation({
      title: 'Excluir motorista?',
      details: `O cadastro de ${m.nome} será removido da operação.`,
      label: 'Excluir motorista',
      variant: 'danger',
      onConfirm: async () => {
        await api.deletarMotorista(m.id);
        load();
      },
    });

  const exibidos = motoristas.filter(
    (m) =>
      !busca ||
      normalizeSearch(`${m.nome} ${m.whatsapp} ${m.cpf}`).includes(normalizeSearch(busca.trim())),
  );

  // Stats
  const total = motoristas.length;
  const ativos = motoristas.filter((m) => m.locacao_status === 'ativo').length;
  const inadimplentes = motoristas.filter((m) => m.locacao_status === 'inadimplente').length;
  const proximoVenc = motoristas.filter((m) => {
    const d = m.proximo_vencimento ? dayjs(m.proximo_vencimento).diff(dayjs(), 'day') : null;
    return d !== null && d >= 0 && d <= 2;
  }).length;

  // ── Desktop Table Columns ──────────────────────────────────────
  const cols = ['Motorista', 'Veículo', 'Próx. Vencimento', 'Status Locação', 'Ações'];

  return (
    <>
      <PageHeader
        title="Motoristas"
        sub={
          loading || loadError ? undefined : `${total} cadastrado(s) · ${ativos} em locação ativa`
        }
        action={
          <div style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
            <Btn variant="secondary" size="sm" onClick={load} aria-label="Atualizar lista">
              <RefreshCw size={14} />
            </Btn>
            <Btn size="sm" onClick={() => abrir()}>
              <Plus size={14} /> Novo
            </Btn>
          </div>
        }
      />

      {/* Stats row */}
      {!loading && !loadError && (
        <div className="stat-strip">
          <StatCard label="Total" value={total} icon={Users} color="var(--wf-brand-primary)" />
          <StatCard
            label="Em locação"
            value={ativos}
            icon={Users}
            color="var(--wf-info)"
            sub="Ativos"
          />
          {inadimplentes > 0 && (
            <StatCard
              label="Inadimplentes"
              value={inadimplentes}
              icon={AlertTriangle}
              color="var(--wf-danger)"
              sub="Ação necessária"
            />
          )}
          {proximoVenc > 0 && (
            <StatCard
              label="Venc. próximo (≤2d)"
              value={proximoVenc}
              icon={Calendar}
              color="var(--wf-warning)"
              sub="Acompanhar"
            />
          )}
        </div>
      )}

      {/* Busca */}
      <div style={{ marginBottom: 'var(--wf-space-4)' }}>
        <input
          placeholder="Buscar nome, WhatsApp ou CPF..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          className="field-control"
          aria-label="Buscar motoristas"
        />
      </div>

      {loading ? (
        <Loading text="Carregando motoristas..." />
      ) : loadError ? (
        <Alert
          variant="danger"
          title="Não foi possível carregar os motoristas"
          action={
            <Btn variant="secondary" onClick={load}>
              Tentar novamente
            </Btn>
          }
        />
      ) : exibidos.length === 0 ? (
        <EmptyState
          icon={Users}
          title="Nenhum motorista encontrado"
          description={
            busca
              ? 'Tente alterar os termos da busca.'
              : 'Cadastre o primeiro motorista para começar a operação.'
          }
        />
      ) : (
        <RecordList
          key={busca}
          label="Motoristas"
          cols={cols}
          rows={exibidos}
          sortValues={[
            (m) => m.nome,
            (m) => m.veiculo_modelo,
            (m) => m.proximo_vencimento,
            (m) => m.locacao_status,
          ]}
          renderRow={(m) =>
            MotoristaRow({ m, onEdit: abrir, onHistorico: verHistorico, onDelete: excluir })
          }
          renderCard={(m) => (
            <MotoristaCard
              key={m.id}
              m={m}
              onEdit={abrir}
              onHistorico={verHistorico}
              onDelete={excluir}
            />
          )}
        />
      )}

      {/* Modal criar/editar */}
      {modal && (
        <FormModal
          title={modal === 'create' ? 'Novo motorista' : 'Editar motorista'}
          onClose={fechar}
          onSubmit={salvar}
          submitLabel="Salvar cadastro"
          pending={saving}
          placement="form"
        >
          <div className="modal-fields">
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
            <div className="modal-field-row">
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
            {erro && (
              <Alert variant="danger" title="Erro ao salvar" style={{ margin: 0 }}>
                {erro}
              </Alert>
            )}
          </div>
        </FormModal>
      )}

      {/* Modal histórico */}
      {histMotorista && (
        <Modal
          title="Histórico de pagamentos"
          description={histMotorista.nome}
          onClose={() => {
            setHistMotorista(null);
            setHistorico(null);
          }}
        >
          {!historico ? (
            <Loading text="Carregando histórico…" />
          ) : historico.error ? (
            <Alert
              variant="danger"
              title="Não foi possível carregar o histórico"
              action={
                <Btn
                  variant="secondary"
                  onClick={() => {
                    setHistorico(null);
                    setHistoryAttempt((value) => value + 1);
                  }}
                >
                  Tentar novamente
                </Btn>
              }
            />
          ) : historico.payments.length === 0 ? (
            <EmptyState
              icon={History}
              title="Nenhum pagamento encontrado"
              description="Este motorista ainda não possui pagamentos registrados."
            />
          ) : (
            <Table
              cols={['Data', 'Valor', 'Status']}
              rows={historico.payments}
              renderRow={(p) => [
                fmtData(p.data_pagamento || p.data_criacao),
                <strong
                  key="valor"
                  style={{
                    color: p.status === 'aprovado' ? 'var(--wf-success-strong)' : 'var(--wf-text)',
                  }}
                >
                  {fmtVal(p.valor)}
                </strong>,
                <Badge key="status" status={p.status} />,
              ]}
              empty="Nenhum pagamento encontrado."
            />
          )}
        </Modal>
      )}
      {confirmation && (
        <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
      )}
    </>
  );
}
