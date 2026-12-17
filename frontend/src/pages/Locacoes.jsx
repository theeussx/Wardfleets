import { FormModal, ConfirmDialog } from '../components/ui/FormModal.jsx';
import { formatCurrency as fmtVal } from '../formatters.js';
import RecordList from '../components/ui/RecordList.jsx';
import { useRecordAction } from '../components/ui/useRecordAction.js';
import { useEffect, useState } from 'react';
import {
  Plus,
  RefreshCw,
  StopCircle,
  Link2,
  FileText,
  AlertTriangle,
  Calendar,
  DollarSign,
  ExternalLink,
} from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Modal,
  Select,
  Input,
  Loading,
  EmptyState,
  Alert,
  StatCard,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '—');

// ── Desktop Row Component ────────────────────────────────────────
function LocacaoRow({ l, onFinalizar, onGerarLink }) {
  const dias = l.proximo_vencimento ? dayjs(l.proximo_vencimento).diff(dayjs(), 'day') : null;
  const isAtrasado = dias !== null && dias < 0;
  const isVenceHoje = dias === 0;
  const isProximo = dias !== null && dias > 0 && dias <= 2;

  let vencColor = 'var(--wf-muted)';
  if (isAtrasado) vencColor = 'var(--wf-danger-strong)';
  else if (isVenceHoje || isProximo) vencColor = 'var(--wf-warning-strong)';

  return [
    <div
      key="motorista"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}
    >
      <p
        style={{ margin: 0, fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-text)' }}
      >
        {l.motorista_nome}
      </p>
      <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)' }}>
        {l.marca} {l.modelo} · {l.placa}
      </p>
    </div>,
    <div key="plano" style={{ display: 'flex', alignItems: 'center' }}>
      <Badge status={l.tipo_plano} />
    </div>,
    <div
      key="inicio"
      style={{
        fontSize: 'var(--wf-font-size-sm)',
        color: 'var(--wf-text-secondary)',
        fontFamily: 'var(--wf-font-mono)',
      }}
    >
      {fmtData(l.data_inicio)}
    </div>,
    <div
      key="vencimento"
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}
    >
      <span
        style={{
          color: vencColor,
          fontSize: 'var(--wf-font-size-sm)',
          fontWeight: 'var(--wf-font-weight-medium)',
        }}
      >
        {fmtData(l.proximo_vencimento)}
      </span>
      {(isAtrasado || isVenceHoje) && (
        <span style={{ fontSize: 'var(--wf-font-size-xs)', color: vencColor }}>
          {isAtrasado ? `${Math.abs(dias)}d atraso` : 'Vence hoje'}
        </span>
      )}
    </div>,
    <div key="status" style={{ display: 'flex', alignItems: 'center' }}>
      <Badge status={l.status} />
    </div>,
    <div key="actions" style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
      {l.status === 'ativo' && (
        <>
          <Btn
            size="sm"
            variant="secondary"
            onClick={() => onGerarLink(l)}
            aria-label={`Gerar link de pagamento para ${l.motorista_nome}`}
          >
            <Link2 size={13} /> Link
          </Btn>
          <Btn
            size="sm"
            variant="danger"
            onClick={() => onFinalizar(l)}
            aria-label={`Finalizar locação de ${l.motorista_nome}`}
          >
            <StopCircle size={13} /> Finalizar
          </Btn>
        </>
      )}
    </div>,
  ];
}

// ── Mobile Card Component ────────────────────────────────────────
function LocacaoCard({ l, onFinalizar, onGerarLink }) {
  const dias = l.proximo_vencimento ? dayjs(l.proximo_vencimento).diff(dayjs(), 'day') : null;
  const isAtrasado = dias !== null && dias < 0;
  const isVenceHoje = dias === 0;
  const isProximo = dias !== null && dias > 0 && dias <= 2;

  let vencColor = 'var(--wf-muted)';
  if (isAtrasado) vencColor = 'var(--wf-danger-strong)';
  else if (isVenceHoje || isProximo) vencColor = 'var(--wf-warning-strong)';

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
        <div>
          <p
            style={{
              margin: '0 0 var(--wf-space-1)',
              fontWeight: 'var(--wf-font-weight-semibold)',
              fontSize: 'var(--wf-font-size-lg)',
              color: 'var(--wf-text)',
            }}
          >
            {l.motorista_nome}
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)' }}>
            {l.marca} {l.modelo} · {l.placa}
          </p>
        </div>
        <Badge status={l.status} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr 1fr',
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
            Plano
          </p>
          <Badge
            status={l.tipo_plano}
            style={{
              fontSize: 'var(--wf-font-size-sm)',
              padding: 'var(--wf-space-1) var(--wf-space-2)',
            }}
          />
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
            Início
          </p>
          <p
            style={{
              margin: 0,
              fontSize: 'var(--wf-font-size-sm)',
              color: 'var(--wf-text)',
              fontFamily: 'var(--wf-font-mono)',
            }}
          >
            {fmtData(l.data_inicio)}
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
              color: vencColor,
              fontWeight: 'var(--wf-font-weight-medium)',
            }}
          >
            {fmtData(l.proximo_vencimento)}
            {isAtrasado && ` (${Math.abs(dias)}d atraso)`}
            {isVenceHoje && ' (hoje)'}
          </p>
        </div>
      </div>

      {l.status === 'ativo' && (
        <div style={{ display: 'flex', gap: 'var(--wf-space-2)', justifyContent: 'flex-end' }}>
          <Btn size="sm" variant="secondary" onClick={() => onGerarLink(l)}>
            <Link2 size={13} /> Link
          </Btn>
          <Btn size="sm" variant="danger" onClick={() => onFinalizar(l)}>
            <StopCircle size={13} /> Finalizar
          </Btn>
        </div>
      )}
    </Card>
  );
}

export default function Locacoes() {
  const [locacoes, setLocacoes] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [motoristas, setMotoristas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [confirmation, setConfirmation] = useState(null);
  const [loadError, setLoadError] = useState(false);
  const [modal, setModal] = useState(false);
  useRecordAction({
    onCreate: () => {
      setErro('');
      setModal(true);
    },
  });
  const [paymentLink, setPaymentLink] = useState(null);
  const [form, setForm] = useState({
    id_motorista: '',
    id_veiculo: '',
    tipo_plano: 'semanal',
    data_inicio: dayjs().format('YYYY-MM-DD'),
  });
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');

  const load = () => {
    setLoadError(false);
    setLoading(true);
    Promise.all([
      api.getLocacoes(filtroStatus ? { status: filtroStatus } : {}),
      api.getVeiculos({ status: 'disponivel' }),
      api.getMotoristas(),
    ])
      .then(([l, v, m]) => {
        setLocacoes(Array.isArray(l) ? l : []);
        setVeiculos(Array.isArray(v) ? v : []);
        setMotoristas(Array.isArray(m) ? m : []);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  };
  useEffect(load, [filtroStatus]);

  const salvar = async () => {
    if (!form.id_motorista || !form.id_veiculo) {
      setErro('Selecione motorista e veículo.');
      return;
    }
    setSaving(true);
    try {
      await api.criarLocacao(form);
      setModal(false);
      load();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSaving(false);
    }
  };

  const finalizar = (l) =>
    setConfirmation({
      title: 'Finalizar locação?',
      details: `A locação de ${l.motorista_nome} para o veículo ${l.placa} será encerrada.`,
      label: 'Finalizar locação',
      variant: 'danger',
      onConfirm: async () => {
        await api.finalizarLocacao(l.id);
        load();
      },
    });

  const gerarLink = async (l) => {
    setPaymentLink({ record: l, pending: true });
    try {
      const { checkout_url: url } = await api.gerarLink(l.id);
      setPaymentLink({ record: l, url });
    } catch (e) {
      setPaymentLink({ record: l, error: e.message });
    }
  };

  const copyPaymentLink = async (url) => {
    let message;
    try {
      await navigator.clipboard.writeText(url);
      message = 'Link copiado.';
    } catch {
      message = 'Selecione o endereço no campo para copiá-lo.';
    }
    setPaymentLink((current) => (current?.url === url ? { ...current, message } : current));
  };

  const veiculo = veiculos.find((v) => v.id == form.id_veiculo);
  const valor = veiculo
    ? form.tipo_plano === 'semanal'
      ? veiculo.valor_semanal
      : veiculo.valor_mensal
    : null;

  const FILTROS = [
    { val: '', label: 'Todos' },
    { val: 'ativo', label: 'Ativos' },
    { val: 'inadimplente', label: 'Inadimplentes' },
    { val: 'finalizado', label: 'Finalizados' },
  ];

  // Stats
  const total = locacoes.length;
  const ativas = locacoes.filter((l) => l.status === 'ativo').length;
  const inadimplentes = locacoes.filter((l) => l.status === 'inadimplente').length;
  const vencendo = locacoes.filter((l) => {
    const d = l.proximo_vencimento ? dayjs(l.proximo_vencimento).diff(dayjs(), 'day') : null;
    return d !== null && d >= 0 && d <= 2 && l.status === 'ativo';
  }).length;

  // ── Desktop Table Columns ──────────────────────────────────────
  const cols = ['Motorista / Veículo', 'Plano', 'Início', 'Vencimento', 'Status', 'Ações'];

  return (
    <>
      <PageHeader
        title="Locações"
        sub="Contratos ativos e histórico"
        action={
          <div style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
            <Btn variant="secondary" size="sm" onClick={load} aria-label="Atualizar lista">
              <RefreshCw size={14} />
            </Btn>
            <Btn
              size="sm"
              onClick={() => {
                setForm({
                  id_motorista: '',
                  id_veiculo: '',
                  tipo_plano: 'semanal',
                  data_inicio: dayjs().format('YYYY-MM-DD'),
                });
                setErro('');
                setModal(true);
              }}
            >
              <Plus size={14} /> Nova
            </Btn>
          </div>
        }
      />

      {/* Stats row */}
      {!loading && !loadError && (
        <div className="stat-strip">
          <StatCard label="Total" value={total} icon={FileText} color="var(--wf-brand-primary)" />
          <StatCard
            label="Ativas"
            value={ativas}
            icon={FileText}
            color="var(--wf-info)"
            sub="Em andamento"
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
          {vencendo > 0 && (
            <StatCard
              label="Venc. ≤2 dias"
              value={vencendo}
              icon={Calendar}
              color="var(--wf-warning)"
              sub="Acompanhar"
            />
          )}
        </div>
      )}

      {/* Filtros */}
      <div className="filters" role="group" aria-label="Filtrar por status">
        {FILTROS.map((f) => (
          <Btn
            key={f.val}
            size="sm"
            variant="ghost"
            className="filter-button"
            aria-pressed={filtroStatus === f.val}
            onClick={() => setFiltroStatus(f.val)}
            style={{ flexShrink: 0 }}
          >
            {f.label}
          </Btn>
        ))}
      </div>

      {loading ? (
        <Loading text="Carregando locações..." />
      ) : loadError ? (
        <Alert
          variant="danger"
          title="Não foi possível carregar as locações"
          action={
            <Btn variant="secondary" onClick={load}>
              Tentar novamente
            </Btn>
          }
        />
      ) : locacoes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Nenhuma locação encontrada"
          description={
            filtroStatus
              ? `Tente remover o filtro "${FILTROS.find((f) => f.val === filtroStatus)?.label}"`
              : 'Crie a primeira locação para iniciar a operação.'
          }
        />
      ) : (
        <RecordList
          key={filtroStatus}
          label="Locações"
          cols={cols}
          rows={locacoes}
          sortValues={[
            (l) => l.motorista_nome,
            (l) => l.tipo_plano,
            (l) => l.data_inicio,
            (l) => l.proximo_vencimento,
            (l) => l.status,
          ]}
          renderRow={(l) => LocacaoRow({ l, onFinalizar: finalizar, onGerarLink: gerarLink })}
          renderCard={(l) => (
            <LocacaoCard key={l.id} l={l} onFinalizar={finalizar} onGerarLink={gerarLink} />
          )}
        />
      )}

      {/* Modal nova locação */}
      {modal && (
        <FormModal
          title="Nova locação"
          onClose={() => setModal(false)}
          onSubmit={salvar}
          submitLabel="Criar locação"
          pending={saving}
        >
          <div className="modal-fields">
            <Select
              label="Motorista *"
              id="motorista-select"
              value={form.id_motorista}
              onChange={(e) => setForm({ ...form, id_motorista: e.target.value })}
              error={erro && !form.id_motorista ? 'Selecione um motorista' : undefined}
            >
              <option value="">Selecione...</option>
              {motoristas
                .filter((m) => m.locacao_status !== 'ativo')
                .map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.nome}
                  </option>
                ))}
            </Select>

            <Select
              label="Veículo *"
              id="veiculo-select"
              value={form.id_veiculo}
              onChange={(e) => setForm({ ...form, id_veiculo: e.target.value })}
              error={erro && !form.id_veiculo ? 'Selecione um veículo' : undefined}
            >
              <option value="">Selecione...</option>
              {veiculos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.marca} {v.modelo} ({v.placa})
                </option>
              ))}
            </Select>

            <Select
              label="Plano *"
              value={form.tipo_plano}
              onChange={(e) => setForm({ ...form, tipo_plano: e.target.value })}
            >
              <option value="semanal">Semanal</option>
              <option value="mensal">Mensal</option>
            </Select>

            <Input
              label="Data de Início *"
              type="date"
              value={form.data_inicio}
              onChange={(e) => setForm({ ...form, data_inicio: e.target.value })}
            />

            {valor && (
              <Alert
                variant="success"
                title={`Valor: ${fmtVal(valor)} / ${form.tipo_plano === 'semanal' ? 'semana' : 'mês'}`}
                style={{ margin: 0, padding: 'var(--wf-space-3) var(--wf-space-4)' }}
              />
            )}

            {erro && (
              <Alert variant="danger" title="Erro ao criar" style={{ margin: 0 }}>
                {erro}
              </Alert>
            )}
          </div>
        </FormModal>
      )}

      {/* Modal link de pagamento */}
      {paymentLink && (
        <Modal
          title="Link de pagamento"
          description={`${paymentLink.record.motorista_nome} · ${paymentLink.record.placa}`}
          onClose={() => setPaymentLink(null)}
          dismissible={!paymentLink.pending}
          footer={
            paymentLink.url && (
              <>
                <Btn variant="secondary" onClick={() => copyPaymentLink(paymentLink.url)}>
                  Copiar link
                </Btn>
                <a
                  className="btn btn-primary btn-md"
                  href={paymentLink.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink size={15} aria-hidden="true" /> Abrir no Mercado Pago
                </a>
              </>
            )
          }
        >
          {paymentLink.pending ? (
            <Loading text="Gerando link…" />
          ) : paymentLink.error ? (
            <Alert variant="danger" title="Não foi possível gerar o link">
              {paymentLink.error}
            </Alert>
          ) : (
            <div className="modal-fields">
              <Input label="Endereço do link" readOnly value={paymentLink.url} />
              {paymentLink.message && (
                <p className="muted" role="status">
                  {paymentLink.message}
                </p>
              )}
            </div>
          )}
        </Modal>
      )}
      {confirmation && (
        <ConfirmDialog confirmation={confirmation} onClose={() => setConfirmation(null)} />
      )}
    </>
  );
}
