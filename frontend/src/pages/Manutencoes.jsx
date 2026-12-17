import { FormModal } from '../components/ui/FormModal.jsx';
import { formatCurrency as fmtVal } from '../formatters.js';
import RecordList from '../components/ui/RecordList.jsx';
import { useSearchParams } from 'react-router-dom';
import { useRecordAction } from '../components/ui/useRecordAction.js';
import { useEffect, useState } from 'react';
import { Plus, RefreshCw, CheckCircle, Wrench } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Select,
  Input,
  Textarea,
  Loading,
  EmptyState,
  Alert,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—');

function MaintenanceAction({ record, onUpdate }) {
  if (record.status === 'pendente') {
    return (
      <Btn size="sm" variant="secondary" onClick={onUpdate}>
        <Wrench size={15} aria-hidden="true" /> Iniciar
      </Btn>
    );
  }
  if (record.status === 'em_andamento') {
    return (
      <Btn size="sm" variant="success" onClick={onUpdate}>
        <CheckCircle size={15} aria-hidden="true" /> Concluir
      </Btn>
    );
  }
  return null;
}

export default function Manutencoes() {
  const [manutencoes, setManutencoes] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [modal, setModal] = useState(false);
  useRecordAction({
    onCreate: () => {
      setErro('');
      setModal(true);
    },
  });
  const [modalStatus, setModalStatus] = useState(null);
  const [form, setForm] = useState({ id_veiculo: '', descricao_problema: '', custo_estimado: '' });
  const [formStatus, setFormStatus] = useState({ status: 'em_andamento', custo_estimado: '' });
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');
  const [params, setParams] = useSearchParams();
  const recordId = params.get('registro');
  const displayed = recordId
    ? manutencoes.filter(({ id }) => String(id) === recordId)
    : manutencoes;

  const load = () => {
    setLoadError(false);
    setLoading(true);
    Promise.all([
      api.getManutencoes(filtro ? { status: filtro } : {}),
      api.getVeiculosParaManutencao(),
    ])
      .then(([m, v]) => {
        setManutencoes(Array.isArray(m) ? m : []);
        setVeiculos(Array.isArray(v) ? v : []);
      })
      .catch(() => {
        setLoadError(true);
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
    setErro('');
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
      setErro(e.message);
    } finally {
      setSaving(false);
    }
  };

  const abrirModalStatus = (m) => {
    setErro('');
    setModalStatus(m);
    setFormStatus({
      status: m.status === 'pendente' ? 'em_andamento' : 'concluido',
      custo_estimado: m.custo_estimado || '',
    });
  };

  const FILTROS = [
    { val: '', label: 'Todos' },
    { val: 'pendente', label: 'Pendentes' },
    { val: 'em_andamento', label: 'Em andamento' },
    { val: 'concluido', label: 'Concluídos' },
    { val: 'cancelado', label: 'Cancelados' },
  ];

  // ── Desktop Table Columns ──────────────────────────────────────
  const cols = [
    'Veículo',
    'Problema',
    'Status',
    'Motorista',
    'Abertura',
    'Custo estimado',
    'Ações',
  ];
  const action = (m) => <MaintenanceAction record={m} onUpdate={() => abrirModalStatus(m)} />;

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
            <Btn
              size="sm"
              onClick={() => {
                setForm({ id_veiculo: '', descricao_problema: '', custo_estimado: '' });
                setErro('');
                setModal(true);
              }}
            >
              <Plus size={14} /> Abrir chamado
            </Btn>
          </div>
        }
      />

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
        <Loading text="Carregando manutenções..." />
      ) : loadError ? (
        <Alert
          variant="danger"
          title="Não foi possível carregar as manutenções"
          action={
            <Btn variant="secondary" onClick={load}>
              Tentar novamente
            </Btn>
          }
        />
      ) : displayed.length === 0 ? (
        <EmptyState
          icon={Wrench}
          title="Nenhum chamado encontrado"
          description={
            filtro
              ? `Tente remover o filtro "${FILTROS.find((f) => f.val === filtro)?.label}"`
              : 'Abra o primeiro chamado quando um veículo precisar de reparo.'
          }
        />
      ) : (
        <RecordList
          key={filtro + ':' + recordId}
          label="Chamados de manutenção"
          cols={cols}
          rows={displayed}
          sortValues={[
            (m) => m.marca + ' ' + m.modelo,
            (m) => m.descricao_problema,
            (m) => m.status,
            (m) => m.motorista_nome,
            (m) => m.data_criacao,
            (m) => (m.custo_estimado == null ? null : Number(m.custo_estimado)),
          ]}
          renderRow={(m) => [
            <div key="veiculo" className="record-id">
              <strong>
                {m.marca} {m.modelo}
              </strong>
              <span className="plate">{m.placa}</span>
            </div>,
            m.descricao_problema,
            <Badge key="status" status={m.status} />,
            m.motorista_nome || '—',
            <span key="abertura" className="muted numeric">
              {fmtData(m.data_criacao)}
            </span>,
            <strong key="custo" className="numeric">
              {fmtVal(m.custo_estimado)}
            </strong>,
            action(m),
          ]}
          renderCard={(m) => (
            <Card key={m.id} className="record-card">
              <div className="record-top">
                <div className="record-id">
                  <strong>
                    {m.marca} {m.modelo}
                  </strong>
                  <span className="plate">{m.placa}</span>
                </div>
                <Badge status={m.status} />
              </div>
              <p>{m.descricao_problema}</p>
              <dl className="record-detail">
                <div>
                  <dt className="record-label">Custo estimado</dt>
                  <dd className="numeric">{fmtVal(m.custo_estimado)}</dd>
                </div>
                <div>
                  <dt className="record-label">Abertura</dt>
                  <dd className="numeric">{fmtData(m.data_criacao)}</dd>
                </div>
                {m.motorista_nome && (
                  <div>
                    <dt className="record-label">Motorista</dt>
                    <dd>{m.motorista_nome}</dd>
                  </div>
                )}
              </dl>
              {action(m)}
            </Card>
          )}
        />
      )}

      {/* Modal abrir chamado */}
      {modal && (
        <FormModal
          title="Abrir chamado"
          onClose={() => setModal(false)}
          onSubmit={salvar}
          submitLabel="Abrir chamado"
          pending={saving}
          disabled={veiculos.length === 0}
        >
          <div className="modal-fields">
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
              <Alert
                variant="warning"
                title="Todos os veículos já estão em manutenção"
                style={{ margin: 0 }}
              >
                Não é possível abrir novo chamado até que um veículo seja liberado.
              </Alert>
            )}

            <Textarea
              label="Descrição do problema *"
              id="problema-textarea"
              value={form.descricao_problema}
              onChange={(e) => setForm({ ...form, descricao_problema: e.target.value })}
              placeholder="Descreva o problema em detalhes..."
              rows={4}
              error={erro && !form.descricao_problema ? 'Descreva o problema' : undefined}
            />

            <Input
              label="Custo estimado (R$)"
              type="number"
              step="0.01"
              value={form.custo_estimado}
              onChange={(e) => setForm({ ...form, custo_estimado: e.target.value })}
              placeholder="Opcional"
            />

            {erro && (
              <Alert variant="danger" title="Erro ao salvar" style={{ margin: 0 }}>
                {erro}
              </Alert>
            )}
          </div>
        </FormModal>
      )}

      {/* Modal atualizar status */}
      {modalStatus && (
        <FormModal
          title="Atualizar manutenção"
          description={`${modalStatus.marca} ${modalStatus.modelo}`}
          onClose={() => setModalStatus(null)}
          onSubmit={atualizarStatus}
          submitLabel="Atualizar chamado"
          pending={saving}
        >
          <div className="modal-fields">
            <dl className="modal-context">
              <dt>Problema relatado</dt>
              <dd>{modalStatus.descricao_problema}</dd>
            </dl>

            <Select
              label="Novo status"
              value={formStatus.status}
              onChange={(e) => setFormStatus({ ...formStatus, status: e.target.value })}
            >
              {modalStatus.status === 'pendente' && (
                <option value="em_andamento">Em andamento</option>
              )}
              {modalStatus.status !== 'concluido' && <option value="concluido">Concluído</option>}
              {modalStatus.status !== 'cancelado' && <option value="cancelado">Cancelado</option>}
            </Select>

            <Input
              label="Custo real (R$)"
              type="number"
              step="0.01"
              value={formStatus.custo_estimado}
              onChange={(e) => setFormStatus({ ...formStatus, custo_estimado: e.target.value })}
            />

            {formStatus.status === 'concluido' && (
              <Alert
                variant="success"
                title="Motorista será notificado via WhatsApp"
                style={{ margin: 0 }}
              >
                Ao concluir, o motorista receberá aviso automático para retirar o veículo.
              </Alert>
            )}
            {erro && (
              <Alert variant="danger" title="Não foi possível atualizar o chamado">
                {erro}
              </Alert>
            )}
          </div>
        </FormModal>
      )}
    </>
  );
}
