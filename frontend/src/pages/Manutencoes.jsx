import { useEffect, useState } from 'react';
import { Plus, RefreshCw, CheckCircle, Wrench, AlertTriangle } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Table,
  Modal,
  Select,
  Input,
  Textarea,
  Loading,
  EmptyState,
  Alert,
  C_THEME as C,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—');
const fmtVal = (v) => (v ? 'R$ ' + parseFloat(v).toFixed(2).replace('.', ',') : '—');

// ── Desktop Row Component ────────────────────────────────────────
function ManutencaoRow({ m, onAtualizar }) {
  const isPendente = m.status === 'pendente';
  const isEmAndamento = m.status === 'em_andamento';

  return [
    <div key="veiculo" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}>
      <p style={{ margin: 0, fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-text)' }}>
        {m.marca} {m.modelo}
      </p>
      <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)', fontFamily: 'var(--wf-font-mono)' }}>
        {m.placa}
      </p>
    </div>,
    <div key="motorista" style={{ fontSize: 'var(--wf-font-size-sm)', color: m.motorista_nome ? 'var(--wf-text-secondary)' : 'var(--wf-muted)' }}>
      {m.motorista_nome || '—'}
    </div>,
    <div key="problema" style={{ maxWidth: 320 }}>
      <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-text)', lineHeight: 'var(--wf-line-height-normal)' }}>
        {m.descricao_problema}
      </p>
    </div>,
    <div key="status" style={{ display: 'flex', alignItems: 'center' }}>
      <Badge status={m.status} />
    </div>,
    <div key="abertura" style={{ fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-text-secondary)', fontFamily: 'var(--wf-font-mono)' }}>
      {fmtData(m.data_criacao)}
    </div>,
    <div key="custo" style={{ display: 'flex', alignItems: 'center' }}>
      <strong style={{ color: m.custo_estimado ? 'var(--wf-success-strong)' : 'var(--wf-muted)' }}>
        {fmtVal(m.custo_estimado)}
      </strong>
    </div>,
    <div key="actions" style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
      {(isPendente || isEmAndamento) && (
        <Btn
          size="sm"
          variant={isPendente ? 'secondary' : 'success'}
          onClick={() => onAtualizar(m)}
        >
          {isPendente ? (
            <> <Wrench size={13} /> Iniciar </>
          ) : (
            <> <CheckCircle size={13} /> Concluir </>
          )}
        </Btn>
      )}
    </div>,
  ];
}

// ── Mobile Card Component ────────────────────────────────────────
function ManutencaoCard({ m, onAtualizar }) {
  const isPendente = m.status === 'pendente';
  const isEmAndamento = m.status === 'em_andamento';

  return (
    <Card style={{ padding: 'var(--wf-space-4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div style={{ flex: 1, minWidth: 0, paddingRight: 'var(--wf-space-3)' }}>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontWeight: 'var(--wf-font-weight-semibold)', fontSize: 'var(--wf-font-size-lg)', color: 'var(--wf-text)' }}>
            {m.marca} {m.modelo}
            <span style={{ fontFamily: 'var(--wf-font-mono)', fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)', fontWeight: 'var(--wf-font-weight-normal)', marginLeft: 'var(--wf-space-2)' }}>
              ({m.placa})
            </span>
          </p>
          {m.motorista_nome && <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)' }}>{m.motorista_nome}</p>}
        </div>
        <Badge status={m.status} />
      </div>

      <p style={{ margin: '0 0 var(--wf-space-3)', fontSize: 'var(--wf-font-size-base)', color: 'var(--wf-text)', lineHeight: 'var(--wf-line-height-normal)' }}>
        {m.descricao_problema}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Abertura
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-text)' }}>
            {fmtData(m.data_criacao)}
          </p>
        </div>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Custo Est.
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: m.custo_estimado ? 'var(--wf-success-strong)' : 'var(--wf-muted)' }}>
            {fmtVal(m.custo_estimado)}
          </p>
        </div>
      </div>

      {(isPendente || isEmAndamento) && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Btn
            size="sm"
            variant={isPendente ? 'secondary' : 'success'}
            onClick={() => onAtualizar(m)}
          >
            {isPendente ? (
              <> <Wrench size={13} /> Iniciar </>
            ) : (
              <> <CheckCircle size={13} /> Concluir </>
            )}
          </Btn>
        </div>
      )}
    </Card>
  );
}

export default function Manutencoes() {
  const [manutencoes, setManutencoes] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);
  const [form, setForm] = useState({ id_veiculo: '', descricao_problema: '', custo_estimado: '' });
  const [formStatus, setFormStatus] = useState({ status: 'em_andamento', custo_estimado: '' });
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');

  const load = () => {
    setLoading(true);
    Promise.all([
      api.getManutencoes(filtro ? { status: filtro } : {}),
      api.getVeiculosParaManutencao(),
    ])
      .then(([m, v]) => {
        setManutencoes(Array.isArray(m) ? m : []);
        setVeiculos(Array.isArray(v) ? v : []);
      })
      .catch((err) => {
        console.error('Erro ao carregar:', err);
        setManutencoes([]);
        setVeiculos([]);
      })
      .finally(() => setLoading(false));
  };
  useEffect(load, [filtro]);

  const salvar = async () => {
    if (!form.id_veiculo || !form.descricao_problema) {
      setErro('Selecione o veículo e descreva o problema.');
      return;
    }
    setSaving(true);
    try {
      await api.criarManutencao(form);
      setModal(false);
      load();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSaving(false);
    }
  };

  const atualizarStatus = async () => {
    setSaving(true);
    try {
      await api.atualizarStatusManutencao(
        modalStatus.id,
        formStatus.status,
        formStatus.custo_estimado || null,
      );
      setModalStatus(null);
      load();
    } catch (e) {
      alert(e.message);
    } finally {
      setSaving(false);
    }
  };

  const abrirModalStatus = (m) => {
    setModalStatus(m);
    setFormStatus({
      status: m.status === 'pendente' ? 'em_andamento' : 'concluido',
      custo_estimado: m.custo_estimado || '',
    });
  };

  const FILTROS = [
    { val: '', label: 'Todos' },
    { val: 'pendente', label: 'Pendentes' },
    { val: 'em_andamento', label: 'Em Andamento' },
    { val: 'concluido', label: 'Concluídos' },
    { val: 'cancelado', label: 'Cancelados' },
  ];

  // ── Desktop Table Columns ──────────────────────────────────────
  const cols = ['Veículo', 'Motorista', 'Problema', 'Status', 'Abertura', 'Custo Est.', 'Ações'];

  return (
    <>
      <PageHeader
        title="Manutenções"
        sub="Chamados e reparos da frota"
        action={
          <div style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
            <Btn variant="secondary" size="sm" onClick={load} aria-label="Atualizar lista">
              <RefreshCw size={14} />
            </Btn>
            <Btn size="sm" onClick={() => {
              setForm({ id_veiculo: '', descricao_problema: '', custo_estimado: '' });
              setErro('');
              setModal(true);
            }}>
              <Plus size={14} /> Abrir chamado
            </Btn>
          </div>
        }
      />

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
        <Loading text="Carregando manutenções..." />
      ) : manutencoes.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="Nenhum chamado encontrado"
          description={filtro ? `Tente remover o filtro "${FILTROS.find(f => f.val === filtro)?.label}"` : 'Abra o primeiro chamado quando um veículo precisar de reparo.'}
        />
      ) : (
        <>
          {/* Alert if there are pending maintenance */}
          {manutencoes.some(m => m.status === 'pendente') && (
            <Alert variant="warning" title={`${manutencoes.filter(m => m.status === 'pendente').length} chamado(s) pendente(s) aguardando início`} style={{ marginBottom: 'var(--wf-space-4)' }}>
              Veículos parados não geram receita. Inicie os reparos o quanto antes.
            </Alert>
          )}

          {/* Desktop Table */}
          <div style={{ display: 'none' }} className="desktop-table">
            <Table
              cols={cols}
              rows={manutencoes}
              renderRow={(m) => ManutencaoRow({ m, onAtualizar: abrirModalStatus })}
              empty="Nenhum chamado encontrado."
            />
          </div>

          {/* Mobile Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-3)' }} className="mobile-cards">
            {manutencoes.map((m) => (
              <ManutencaoCard key={m.id} m={m} onAtualizar={abrirModalStatus} />
            ))}
          </div>
        </>
      )}

      {/* Modal abrir chamado */}
      {modal && (
        <Modal title="Abrir Chamado" onClose={() => setModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-4)' }}>
            <Select
              label="Veículo *"
              id="veiculo-select"
              value={form.id_veiculo}
              onChange={(e) => setForm({ ...form, id_veiculo: e.target.value })}
              error={erro && !form.id_veiculo ? 'Selecione um veículo' : undefined}
            >
              <option value="">
                {veiculos.length === 0 ? 'Nenhum veículo disponível' : 'Selecione...'}
              </option>
              {veiculos.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.marca} {v.modelo} ({v.placa}) — {v.status}
                </option>
              ))}
            </Select>
            {veiculos.length === 0 && (
              <Alert variant="warning" title="Todos os veículos já estão em manutenção" style={{ margin: 0 }}>
                Não é possível abrir novo chamado até que um veículo seja liberado.
              </Alert>
            )}

            <Textarea
              label="Descrição do Problema *"
              id="problema-textarea"
              value={form.descricao_problema}
              onChange={(e) => setForm({ ...form, descricao_problema: e.target.value })}
              placeholder="Descreva o problema em detalhes..."
              rows={4}
              error={erro && !form.descricao_problema ? 'Descreva o problema' : undefined}
            />

            <Input
              label="Custo Estimado (R$)"
              type="number"
              step="0.01"
              value={form.custo_estimado}
              onChange={(e) => setForm({ ...form, custo_estimado: e.target.value })}
              placeholder="Opcional"
            />

            {erro && <Alert variant="danger" title="Erro ao salvar" style={{ margin: 0 }}>{erro}</Alert>}

            <div style={{ display: 'flex', gap: 'var(--wf-space-2)', justifyContent: 'flex-end' }}>
              <Btn variant="secondary" onClick={() => setModal(false)}>
                Cancelar
              </Btn>
              <Btn onClick={salvar} disabled={saving || veiculos.length === 0}>
                {saving ? 'Salvando...' : 'Abrir Chamado'}
              </Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal atualizar status */}
      {modalStatus && (
        <Modal
          title={`${modalStatus.marca} ${modalStatus.modelo}`}
          onClose={() => setModalStatus(null)}
        >
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-4)' }}>
            <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 'var(--wf-radius-lg)', padding: 'var(--wf-space-3)' }}>
              <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)' }}>
                Problema:
              </p>
              <p style={{ margin: 0, fontSize: 'var(--wf-font-size-base)', color: 'var(--wf-text)' }}>
                {modalStatus.descricao_problema}
              </p>
            </div>

            <Select
              label="Novo Status"
              value={formStatus.status}
              onChange={(e) => setFormStatus({ ...formStatus, status: e.target.value })}
            >
              {modalStatus.status === 'pendente' && <option value="em_andamento">Em Andamento</option>}
              {modalStatus.status !== 'concluido' && <option value="concluido">Concluído</option>}
              {modalStatus.status !== 'cancelado' && <option value="cancelado">Cancelado</option>}
            </Select>

            <Input
              label="Custo Real (R$)"
              type="number"
              step="0.01"
              value={formStatus.custo_estimado}
              onChange={(e) => setFormStatus({ ...formStatus, custo_estimado: e.target.value })}
            />

            {formStatus.status === 'concluido' && (
              <Alert variant="success" title="Motorista será notificado via WhatsApp" style={{ margin: 0 }}>
                Ao concluir, o motorista receberá aviso automático para retirar o veículo.
              </Alert>
            )}

            <div style={{ display: 'flex', gap: 'var(--wf-space-2)', justifyContent: 'flex-end' }}>
              <Btn variant="secondary" onClick={() => setModalStatus(null)}>
                Cancelar
              </Btn>
              <Btn onClick={atualizarStatus} disabled={saving}>
                {saving ? 'Salvando...' : 'Atualizar'}
              </Btn>
            </div>
          </div>
        </Modal>
      )}

      <style>{`
        @media (min-width: 769px) {
          .desktop-table { display: block !important; }
          .mobile-cards { display: none !important; }
        }
        @media (max-width: 768px) {
          .desktop-table { display: none !important; }
          .mobile-cards { display: flex !important; }
        }
      `}</style>
    </>
  );
}