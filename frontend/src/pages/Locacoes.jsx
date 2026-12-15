import { useEffect, useState } from 'react';
import { Plus, RefreshCw, StopCircle, Link2, FileText, AlertTriangle, Calendar, DollarSign } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Table,
  Modal,
  Select,
  Input,
  Loading,
  EmptyState,
  Alert,
  StatCard,
  C_THEME as C,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '—');
const fmtVal = (v) => 'R$ ' + parseFloat(v || 0).toFixed(2).replace('.', ',');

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
    <div key="motorista" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}>
      <p style={{ margin: 0, fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-text)' }}>
        {l.motorista_nome}
      </p>
      <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)' }}>
        {l.marca} {l.modelo} · {l.placa}
      </p>
    </div>,
    <div key="plano" style={{ display: 'flex', alignItems: 'center' }}>
      <Badge status={l.tipo_plano} />
    </div>,
    <div key="inicio" style={{ fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-text-secondary)', fontFamily: 'var(--wf-font-mono)' }}>
      {fmtData(l.data_inicio)}
    </div>,
    <div key="vencimento" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}>
      <span style={{ color: vencColor, fontSize: 'var(--wf-font-size-sm)', fontWeight: 'var(--wf-font-weight-medium)' }}>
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
          <Btn size="sm" variant="secondary" onClick={() => onGerarLink(l)} aria-label={`Gerar link de pagamento para ${l.motorista_nome}`}>
            <Link2 size={13} /> Link
          </Btn>
          <Btn size="sm" variant="danger" onClick={() => onFinalizar(l)} aria-label={`Finalizar locação de ${l.motorista_nome}`}>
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
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontWeight: 'var(--wf-font-weight-semibold)', fontSize: 'var(--wf-font-size-lg)', color: 'var(--wf-text)' }}>
            {l.motorista_nome}
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)' }}>
            {l.marca} {l.modelo} · {l.placa}
          </p>
        </div>
        <Badge status={l.status} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Plano
          </p>
          <Badge status={l.tipo_plano} style={{ fontSize: 'var(--wf-font-size-sm)', padding: 'var(--wf-space-1) var(--wf-space-2)' }} />
        </div>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Início
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-text)', fontFamily: 'var(--wf-font-mono)' }}>
            {fmtData(l.data_inicio)}
          </p>
        </div>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Vencimento
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: vencColor, fontWeight: 'var(--wf-font-weight-medium)' }}>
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
  const [modal, setModal] = useState(false);
  const [linkModal, setLinkModal] = useState(null);
  const [form, setForm] = useState({
    id_motorista: '',
    id_veiculo: '',
    tipo_plano: 'semanal',
    data_inicio: dayjs().format('YYYY-MM-DD'),
  });
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [filtroStatus, setFiltroStatus] = useState('');
  const [linkGerado, setLinkGerado] = useState(null);

  const load = () => {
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
      .catch(console.error)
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

  const finalizar = async (l) => {
    if (!confirm(`Finalizar locação de ${l.motorista_nome}?`)) return;
    try {
      await api.finalizarLocacao(l.id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const gerarLink = async (l) => {
    setLinkModal(l);
    setLinkGerado(null);
    try {
      const d = await api.gerarLink(l.id);
      setLinkGerado(d);
    } catch (e) {
      alert(e.message);
      setLinkModal(null);
    }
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
  const ativas = locacoes.filter(l => l.status === 'ativo').length;
  const inadimplentes = locacoes.filter(l => l.status === 'inadimplente').length;
  const finalizadas = locacoes.filter(l => l.status === 'finalizado').length;
  const vencendo = locacoes.filter(l => {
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-4)' }} className="locacao-stats">
        <StatCard label="Total" value={total} icon={FileText} color="var(--wf-brand-primary)" />
        <StatCard label="Ativas" value={ativas} icon={FileText} color="var(--wf-info)" sub="Em andamento" />
        {inadimplentes > 0 && <StatCard label="Inadimplentes" value={inadimplentes} icon={AlertTriangle} color="var(--wf-danger)" sub="Ação necessária" />}
        {vencendo > 0 && <StatCard label="Venc. ≤2 dias" value={vencendo} icon={Calendar} color="var(--wf-warning)" sub="Acompanhar" />}
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 'var(--wf-space-2)', marginBottom: 'var(--wf-space-4)', overflowX: 'auto', paddingBottom: 'var(--wf-space-1)', flexWrap: 'wrap' }}>
        {FILTROS.map((f) => (
          <Btn
            key={f.val}
            size="sm"
            variant={filtroStatus === f.val ? 'primary' : 'secondary'}
            onClick={() => setFiltroStatus(f.val)}
            style={{ flexShrink: 0 }}
          >
            {f.label}
          </Btn>
        ))}
      </div>

      {loading ? (
        <Loading text="Carregando locações..." />
      ) : locacoes.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="Nenhuma locação encontrada"
          description={filtroStatus ? `Tente remover o filtro "${FILTROS.find(f => f.val === filtroStatus)?.label}"` : 'Crie a primeira locação para iniciar a operação.'}
        />
      ) : (
        <>
          {/* Alert for active contracts needing attention */}
          {(inadimplentes > 0 || vencendo > 0) && (
            <Alert variant={inadimplentes > 0 ? 'danger' : 'warning'} title={`${inadimplentes > 0 ? inadimplentes + ' inadimplente(s)' : ''} ${inadimplentes > 0 && vencendo > 0 ? '·' : ''} ${vencendo > 0 ? vencendo + ' vencendo em ≤2 dias' : ''}`} style={{ marginBottom: 'var(--wf-space-4)' }}>
              {inadimplentes > 0 && <span>Gere links de pagamento ou negocie os valores em atraso.</span>}
              {vencendo > 0 && <span>Entre em contato com os motoristas para renovação ou pagamento.</span>}
            </Alert>
          )}

          {/* Desktop Table */}
          <div style={{ display: 'none' }} className="desktop-table">
            <Table
              cols={cols}
              rows={locacoes}
              renderRow={(l) => LocacaoRow({ l, onFinalizar: finalizar, onGerarLink: gerarLink })}
              empty="Nenhuma locação encontrada."
            />
          </div>

          {/* Mobile Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-3)' }} className="mobile-cards">
            {locacoes.map((l) => (
              <LocacaoCard key={l.id} l={l} onFinalizar={finalizar} onGerarLink={gerarLink} />
            ))}
          </div>
        </>
      )}

      {/* Modal nova locação */}
      {modal && (
        <Modal title="Nova Locação" onClose={() => setModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-4)' }}>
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
              <Alert variant="success" title={`Valor: ${fmtVal(valor)} / ${form.tipo_plano === 'semanal' ? 'semana' : 'mês'}`} style={{ margin: 0, padding: 'var(--wf-space-3) var(--wf-space-4)' }} />
            )}

            {erro && <Alert variant="danger" title="Erro ao criar" style={{ margin: 0 }}>{erro}</Alert>}

            <div style={{ display: 'flex', gap: 'var(--wf-space-2)', justifyContent: 'flex-end' }}>
              <Btn variant="secondary" onClick={() => setModal(false)}>
                Cancelar
              </Btn>
              <Btn onClick={salvar} disabled={saving}>
                {saving ? 'Criando...' : 'Criar Locação'}
              </Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal link de pagamento */}
      {linkModal && (
        <Modal
          title="Link de Pagamento"
          onClose={() => {
            setLinkModal(null);
            setLinkGerado(null);
          }}
        >
          {!linkGerado ? (
            <Loading text="Gerando link..." centered />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-4)' }}>
              <Alert variant="success" title={`${linkModal.motorista_nome} · ${linkModal.placa} · ${linkModal.tipo_plano}`} style={{ margin: 0, padding: 'var(--wf-space-3) var(--wf-space-4)' }} />

              <div>
                <p style={{ margin: '0 0 var(--wf-space-2)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)' }}>
                  Link gerado
                </p>
                <div style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
                  <input
                    readOnly
                    value={linkGerado.checkout_url}
                    style={{
                      flex: 1,
                      background: 'var(--wf-surface-sunken)',
                      border: '1px solid var(--wf-border-strong)',
                      borderRadius: 'var(--wf-radius-lg)',
                      padding: '8px 12px',
                      color: 'var(--wf-muted)',
                      fontSize: 'var(--wf-font-size-sm)',
                      outline: 'none',
                      minWidth: 0,
                      fontFamily: 'var(--wf-font-mono)',
                    }}
                  />
                  <Btn size="sm" onClick={() => navigator.clipboard.writeText(linkGerado.checkout_url)}>
                    Copiar
                  </Btn>
                </div>
              </div>

              <a href={linkGerado.checkout_url} target="_blank" rel="noreferrer" style={{ display: 'block' }}>
                <Btn style={{ width: '100%', justifyContent: 'center' }}>
                  <ExternalLink size={14} style={{ marginRight: 'var(--wf-space-2)' }} /> Abrir no Mercado Pago
                </Btn>
              </a>
            </div>
          )}
        </Modal>
      )}

      <style>{`
        @media (min-width: 769px) {
          .desktop-table { display: block !important; }
          .mobile-cards { display: none !important; }
          .locacao-stats { grid-template-columns: repeat(4, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .desktop-table { display: none !important; }
          .mobile-cards { display: flex !important; }
          .locacao-stats { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </>
  );
}