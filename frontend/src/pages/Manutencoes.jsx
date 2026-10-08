import { useEffect, useState } from 'react';
import { Plus, RefreshCw, CheckCircle, Wrench } from 'lucide-react';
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

const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—');
const fmtVal = (v) => (v ? 'R$ ' + parseFloat(v).toFixed(2).replace('.', ',') : '—');

function ManutencaoCard({ m, onAtualizar }) {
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
        <div style={{ flex: 1, minWidth: 0, paddingRight: 12 }}>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: C.text }}>
            {m.marca} {m.modelo}
            <span
              style={{
                fontFamily: 'JetBrains Mono,monospace',
                fontSize: 11,
                color: C.muted,
                fontWeight: 400,
                marginLeft: 6,
              }}
            >
              ({m.placa})
            </span>
          </p>
          {m.motorista_nome && (
            <p style={{ margin: '3px 0 0', fontSize: 12, color: C.muted }}>{m.motorista_nome}</p>
          )}
        </div>
        <Badge status={m.status} />
      </div>

      <p style={{ margin: 0, fontSize: 13, color: C.text, lineHeight: 1.5 }}>
        {m.descricao_problema}
      </p>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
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
            Abertura
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 12, color: C.text }}>
            {fmtData(m.data_criacao)}
          </p>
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
            Custo Est.
          </p>
          <p
            style={{
              margin: '2px 0 0',
              fontSize: 12,
              color: m.custo_estimado ? '#4ade80' : C.muted,
            }}
          >
            {fmtVal(m.custo_estimado)}
          </p>
        </div>
      </div>

      {m.status !== 'concluido' && m.status !== 'cancelado' && (
        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Btn size="sm" variant="secondary" onClick={() => onAtualizar(m)}>
            {m.status === 'pendente' ? (
              <>
                <Wrench size={13} /> Iniciar
              </>
            ) : (
              <>
                <CheckCircle size={13} /> Concluir
              </>
            )}
          </Btn>
        </div>
      )}
    </div>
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

  return (
    <>
      <PageHeader
        title="Manutenções"
        sub="Chamados e reparos"
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="secondary" size="sm" onClick={load}>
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
              <Plus size={14} /> Abrir
            </Btn>
          </div>
        }
      />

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
      ) : manutencoes.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '40px 24px' }}>
          <Wrench size={32} color={C.muted} style={{ marginBottom: 12 }} />
          <p style={{ margin: 0, color: C.muted }}>Nenhum chamado encontrado.</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {manutencoes.map((m) => (
            <ManutencaoCard key={m.id} m={m} onAtualizar={abrirModalStatus} />
          ))}
        </div>
      )}

      {/* Modal abrir chamado */}
      {modal && (
        <Modal title="Abrir Chamado" onClose={() => setModal(false)}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <Select
              label="Veículo *"
              value={form.id_veiculo}
              onChange={(e) => setForm({ ...form, id_veiculo: e.target.value })}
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
              <p style={{ color: '#f59e0b', fontSize: 12, margin: 0 }}>
                ⚠️ Todos os veículos já estão em manutenção.
              </p>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>
                Descrição do Problema *
              </label>
              <textarea
                value={form.descricao_problema}
                onChange={(e) => setForm({ ...form, descricao_problema: e.target.value })}
                placeholder="Descreva o problema em detalhes..."
                rows={4}
                style={{
                  background: '#0f172a',
                  border: '1px solid #334155',
                  borderRadius: 8,
                  padding: '9px 12px',
                  color: C.text,
                  fontSize: 13,
                  outline: 'none',
                  resize: 'vertical',
                  fontFamily: 'DM Sans,sans-serif',
                  width: '100%',
                  boxSizing: 'border-box',
                }}
              />
            </div>
            <Input
              label="Custo Estimado (R$)"
              type="number"
              step="0.01"
              value={form.custo_estimado}
              onChange={(e) => setForm({ ...form, custo_estimado: e.target.value })}
              placeholder="Opcional"
            />
            {erro && <p style={{ color: '#ef4444', fontSize: 13, margin: 0 }}>{erro}</p>}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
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
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ background: 'rgba(255,255,255,.04)', borderRadius: 8, padding: 12 }}>
              <p style={{ margin: '0 0 4px', fontSize: 12, color: C.muted }}>Problema:</p>
              <p style={{ margin: 0, fontSize: 13, color: C.text }}>
                {modalStatus.descricao_problema}
              </p>
            </div>
            <Select
              label="Novo Status"
              value={formStatus.status}
              onChange={(e) => setFormStatus({ ...formStatus, status: e.target.value })}
            >
              {modalStatus.status === 'pendente' && (
                <option value="em_andamento">Em Andamento</option>
              )}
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
              <div
                style={{
                  background: 'rgba(34,197,94,.08)',
                  border: '1px solid rgba(34,197,94,.2)',
                  borderRadius: 8,
                  padding: 12,
                }}
              >
                <p style={{ margin: 0, fontSize: 12, color: '#4ade80' }}>
                  ✅ Motorista será notificado via WhatsApp.
                </p>
              </div>
            )}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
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
    </>
  );
}
