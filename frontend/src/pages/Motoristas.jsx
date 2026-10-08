import { useEffect, useState } from 'react';
import { Plus, Pencil, RefreshCw, History, ExternalLink, Users, Trash2 } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Table,
  Modal,
  Input,
  C_THEME as C,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const EMPTY = { nome: '', whatsapp: '', cpf: '', cnh: '', endereco: '' };
const fmtData = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '—');
const fmtVal = (v) =>
  'R$ ' +
  parseFloat(v || 0)
    .toFixed(2)
    .replace('.', ',');

function MotoristaCard({ m, onEdit, onHistorico, onDelete }) {
  const dias = m.proximo_vencimento ? dayjs(m.proximo_vencimento).diff(dayjs(), 'day') : null;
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
        <div style={{ flex: 1, minWidth: 0 }}>
          <p
            style={{
              margin: 0,
              fontWeight: 700,
              fontSize: 15,
              color: C.text,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {m.nome}
          </p>
          <a
            href={`https://wa.me/${(() => {
              const d = String(m.whatsapp || '').replace(/\D/g, '');
              return d.length <= 11 ? `55${d}` : d;
            })()}`}
            target="_blank"
            rel="noreferrer"
            style={{
              color: '#4ade80',
              textDecoration: 'none',
              fontSize: 13,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 4,
              marginTop: 2,
            }}
          >
            {m.whatsapp} <ExternalLink size={11} />
          </a>
        </div>
        <Badge status={m.locacao_status || 'finalizado'} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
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
            Veículo
          </p>
          <p style={{ margin: '2px 0 0', color: C.text }}>
            {m.placa ? (
              `${m.veiculo_modelo} (${m.placa})`
            ) : (
              <span style={{ color: C.muted }}>Sem veículo</span>
            )}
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
            Vencimento
          </p>
          <p style={{ margin: '2px 0 0', color: corVenc }}>
            {m.proximo_vencimento ? fmtData(m.proximo_vencimento) : '—'}
            {dias !== null && dias < 0 && ` (${Math.abs(dias)}d atraso)`}
            {dias === 0 && ' (hoje)'}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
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
    </div>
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

  return (
    <>
      <PageHeader
        title="Motoristas"
        sub={`${motoristas.length} cadastrado(s)`}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="secondary" size="sm" onClick={() => load('')}>
              <RefreshCw size={14} />
            </Btn>
            <Btn size="sm" onClick={() => abrir()}>
              <Plus size={14} /> Novo
            </Btn>
          </div>
        }
      />

      <div style={{ marginBottom: 16 }}>
        <input
          placeholder="Buscar nome, WhatsApp ou CPF..."
          value={busca}
          onChange={(e) => {
            setBusca(e.target.value);
            load(e.target.value);
          }}
          style={{
            background: '#1e293b',
            border: '1px solid #334155',
            borderRadius: 8,
            padding: '10px 14px',
            color: C.text,
            fontSize: 14,
            width: '100%',
            outline: 'none',
            fontFamily: 'DM Sans,sans-serif',
            boxSizing: 'border-box',
          }}
        />
      </div>

      {loading ? (
        <p style={{ textAlign: 'center', color: C.muted, padding: 40 }}>Carregando...</p>
      ) : exibidos.length === 0 ? (
        <Card style={{ textAlign: 'center', padding: '40px 24px' }}>
          <Users size={32} color={C.muted} style={{ marginBottom: 12 }} />
          <p style={{ margin: 0, color: C.muted }}>Nenhum motorista encontrado.</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {exibidos.map((m) => (
            <MotoristaCard
              key={m.id}
              m={m}
              onEdit={abrir}
              onHistorico={verHistorico}
              onDelete={excluir}
            />
          ))}
        </div>
      )}

      {/* Modal criar/editar */}
      {modal && (
        <Modal title={modal === 'create' ? 'Novo Motorista' : 'Editar Motorista'} onClose={fechar}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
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
            {erro && <p style={{ color: '#ef4444', fontSize: 13, margin: 0 }}>{erro}</p>}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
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
            <p style={{ color: C.muted, textAlign: 'center', padding: 20 }}>
              Nenhum pagamento encontrado.
            </p>
          ) : (
            <Table
              cols={['Data', 'Valor', 'Status']}
              rows={historico}
              renderRow={(p) => [
                fmtData(p.data_pagamento || p.data_criacao),
                <strong key="valor" style={{ color: p.status === 'aprovado' ? '#4ade80' : C.text }}>
                  {fmtVal(p.valor)}
                </strong>,
                <Badge key="status" status={p.status} />,
              ]}
            />
          )}
        </Modal>
      )}
    </>
  );
}
