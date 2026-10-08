import { useEffect, useState } from 'react';
import { Plus, RefreshCw, StopCircle, Link2, FileText } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Modal,
  Select,
  Input,
  C_THEME as C,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '—');
const fmtVal = (v) =>
  'R$ ' +
  parseFloat(v || 0)
    .toFixed(2)
    .replace('.', ',');

function LocacaoCard({ l, onFinalizar, onGerarLink }) {
  const dias = l.proximo_vencimento ? dayjs(l.proximo_vencimento).diff(dayjs(), 'day') : null;
  const corVenc = dias === null ? C.muted : dias < 0 ? '#ef4444' : dias <= 2 ? '#eab308' : C.muted;

  return (
    <div
      style={{
        background: '#0f172a',
        border: '1px solid #334155',
        borderRadius: 10,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: C.text }}>
            {l.motorista_nome}
          </p>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: C.muted }}>
            {l.marca} {l.modelo} · {l.placa}
          </p>
        </div>
        <Badge status={l.status} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <div>
          <p
            style={{
              margin: 0,
              fontSize: 10,
              color: C.muted,
              textTransform: 'uppercase',
              letterSpacing: 0.4,
            }}
          >
            Plano
          </p>
          <Badge status={l.tipo_plano} />
        </div>
        <div>
          <p
            style={{
              margin: 0,
              fontSize: 10,
              color: C.muted,
              textTransform: 'uppercase',
              letterSpacing: 0.4,
            }}
          >
            Início
          </p>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: C.text }}>{fmtData(l.data_inicio)}</p>
        </div>
        <div>
          <p
            style={{
              margin: 0,
              fontSize: 10,
              color: C.muted,
              textTransform: 'uppercase',
              letterSpacing: 0.4,
            }}
          >
            Vencimento
          </p>
          <p style={{ margin: '3px 0 0', fontSize: 12, color: corVenc }}>
            {fmtData(l.proximo_vencimento)}
            {dias !== null && dias < 0 && ` (${Math.abs(dias)}d)`}
            {dias === 0 && ' (hoje)'}
          </p>
        </div>
      </div>

      {l.status === 'ativo' && (
        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <Btn size="sm" variant="secondary" onClick={() => onGerarLink(l)}>
            <Link2 size={13} /> Link
          </Btn>
          <Btn size="sm" variant="danger" onClick={() => onFinalizar(l)}>
            <StopCircle size={13} /> Finalizar
          </Btn>
        </div>
      )}
    </div>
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

  return (
    <>
      <PageHeader
        title="Locações"
        sub="Contratos e histórico"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="secondary" size="sm" onClick={load}>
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

      {/* Filtros — scroll horizontal no mobile */}
      <div
        style={{ display: 'flex', gap: 8, marginBottom: 16, overflowX: 'auto', paddingBottom: 4 }}
      >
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
        <p style={{ textAlign: 'center', color: C.muted, padding: 40 }}>Carregando...</p>
      ) : locacoes.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '40px 24px' }}>
          <FileText size={32} color={C.muted} style={{ marginBottom: 12 }} />
          <p style={{ margin: 0, color: C.muted }}>Nenhuma locação encontrada.</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {locacoes.map((l) => (
            <LocacaoCard key={l.id} l={l} onFinalizar={finalizar} onGerarLink={gerarLink} />
          ))}
        </div>
      )}

      {/* Modal nova locação */}
      {modal && (
        <Modal title="Nova Locação" onClose={() => setModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Select
              label="Motorista *"
              value={form.id_motorista}
              onChange={(e) => setForm({ ...form, id_motorista: e.target.value })}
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
              value={form.id_veiculo}
              onChange={(e) => setForm({ ...form, id_veiculo: e.target.value })}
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
              <div
                style={{
                  background: 'rgba(34,197,94,.08)',
                  border: '1px solid rgba(34,197,94,.2)',
                  borderRadius: 8,
                  padding: '10px 14px',
                }}
              >
                <p style={{ margin: 0, fontSize: 13, color: '#4ade80' }}>
                  Valor: <strong>{fmtVal(valor)}</strong> /{' '}
                  {form.tipo_plano === 'semanal' ? 'semana' : 'mês'}
                </p>
              </div>
            )}
            {erro && <p style={{ color: '#ef4444', fontSize: 13, margin: 0 }}>{erro}</p>}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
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
            <p style={{ color: C.muted, textAlign: 'center', padding: 20 }}>Gerando link...</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div
                style={{
                  background: 'rgba(34,197,94,.08)',
                  border: '1px solid rgba(34,197,94,.2)',
                  borderRadius: 8,
                  padding: 16,
                }}
              >
                <p style={{ margin: '0 0 4px', fontSize: 12, color: C.muted }}>Motorista</p>
                <p style={{ margin: 0, fontWeight: 600, color: C.text }}>
                  {linkModal.motorista_nome}
                </p>
                <p style={{ margin: '3px 0 0', fontSize: 12, color: C.muted }}>
                  {linkModal.placa} · {linkModal.tipo_plano}
                </p>
              </div>
              <div>
                <p style={{ margin: '0 0 8px', fontSize: 12, color: C.muted }}>Link gerado</p>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    readOnly
                    value={linkGerado.checkout_url}
                    style={{
                      flex: 1,
                      background: '#0f172a',
                      border: '1px solid #334155',
                      borderRadius: 8,
                      padding: '8px 12px',
                      color: C.muted,
                      fontSize: 12,
                      outline: 'none',
                      minWidth: 0,
                    }}
                  />
                  <Btn
                    size="sm"
                    onClick={() => navigator.clipboard.writeText(linkGerado.checkout_url)}
                  >
                    Copiar
                  </Btn>
                </div>
              </div>
              <a
                href={linkGerado.checkout_url}
                target="_blank"
                rel="noreferrer"
                style={{ display: 'block' }}
              >
                <Btn style={{ width: '100%', justifyContent: 'center' }}>Abrir no Mercado Pago</Btn>
              </a>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
