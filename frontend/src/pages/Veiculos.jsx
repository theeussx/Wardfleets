import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw, Car } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Modal,
  Input,
  Select,
  C_THEME as C,
} from '../components/ui/index.jsx';
import api from '../services/api.js';

const EMPTY = {
  marca: '',
  modelo: '',
  placa: '',
  ano: new Date().getFullYear(),
  cor: '',
  quilometragem: 0,
  valor_semanal: '',
  valor_mensal: '',
  status: 'disponivel',
};
const fmt = (v) =>
  'R$ ' +
  parseFloat(v || 0)
    .toFixed(2)
    .replace('.', ',');

// Card de veículo para mobile
function VeiculoCard({ v, onEdit, onDelete }) {
  return (
    <div
      style={{
        background: '#0f172a',
        border: '1px solid #334155',
        borderRadius: 10,
        padding: '14px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ margin: 0, fontWeight: 700, fontSize: 15, color: C.text }}>
            {v.marca} {v.modelo}
          </p>
          <p
            style={{
              margin: '3px 0 0',
              fontFamily: 'JetBrains Mono,monospace',
              fontSize: 12,
              color: C.muted,
            }}
          >
            {v.placa} · {v.ano}
          </p>
        </div>
        <Badge status={v.status} />
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
        <div>
          <p
            style={{
              margin: 0,
              fontSize: 10,
              color: C.muted,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            Semanal
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 13, fontWeight: 600, color: '#4ade80' }}>
            {fmt(v.valor_semanal)}
          </p>
        </div>
        <div>
          <p
            style={{
              margin: 0,
              fontSize: 10,
              color: C.muted,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            Mensal
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 13, fontWeight: 600, color: '#4ade80' }}>
            {fmt(v.valor_mensal)}
          </p>
        </div>
        <div>
          <p
            style={{
              margin: 0,
              fontSize: 10,
              color: C.muted,
              textTransform: 'uppercase',
              letterSpacing: 0.5,
            }}
          >
            KM
          </p>
          <p style={{ margin: '2px 0 0', fontSize: 13, color: C.text }}>
            {parseInt(v.quilometragem || 0).toLocaleString('pt-BR')}
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <Btn size="sm" variant="secondary" onClick={() => onEdit(v)}>
          <Pencil size={13} /> Editar
        </Btn>
        <Btn size="sm" variant="danger" onClick={() => onDelete(v)}>
          <Trash2 size={13} />
        </Btn>
      </div>
    </div>
  );
}

export default function Veiculos() {
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');

  const load = () => {
    setLoading(true);
    api
      .getVeiculos()
      .then((v) => setVeiculos(Array.isArray(v) ? v : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  };
  useEffect(load, []);

  const abrir = (v = null) => {
    setForm(v ? { ...v } : EMPTY);
    setErro('');
    setModal(v ? 'edit' : 'create');
  };
  const fechar = () => {
    setModal(null);
    setErro('');
  };

  const salvar = async () => {
    if (!form.marca || !form.modelo || !form.placa || !form.valor_semanal || !form.valor_mensal) {
      setErro('Preencha todos os campos obrigatórios.');
      return;
    }
    if (form.marca.length > 100 || form.modelo.length > 100) {
      setErro('Marca e modelo devem ter no máximo 100 caracteres.');
      return;
    }
    if (form.cor && form.cor.length > 50) {
      setErro('A cor deve ter no máximo 50 caracteres.');
      return;
    }
    if (!/^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/.test(form.placa)) {
      setErro('Informe uma placa válida no formato ABC1D23.');
      return;
    }
    const ano = Number(form.ano);
    const quilometragem = Number(form.quilometragem);
    const semanal = Number(form.valor_semanal);
    const mensal = Number(form.valor_mensal);
    if (!Number.isInteger(ano) || ano < 1980 || ano > 2100) {
      setErro('Informe um ano entre 1980 e 2100.');
      return;
    }
    if (!Number.isInteger(quilometragem) || quilometragem < 0 || quilometragem > 999999999) {
      setErro('A quilometragem deve ser um número inteiro entre 0 e 999.999.999.');
      return;
    }
    if (
      !Number.isFinite(semanal) ||
      semanal <= 0 ||
      semanal > 99999999.99 ||
      !Number.isFinite(mensal) ||
      mensal <= 0 ||
      mensal > 99999999.99
    ) {
      setErro('Os valores devem estar entre R$ 0,01 e R$ 99.999.999,99.');
      return;
    }
    setSaving(true);
    try {
      if (modal === 'create') await api.criarVeiculo(form);
      else await api.atualizarVeiculo(form.id, form);
      fechar();
      load();
    } catch (e) {
      setErro(e.message);
    } finally {
      setSaving(false);
    }
  };

  const excluir = async (v) => {
    if (!confirm(`Excluir ${v.marca} ${v.modelo}?`)) return;
    try {
      await api.deletarVeiculo(v.id);
      load();
    } catch (e) {
      alert(e.message);
    }
  };

  const exibidos = veiculos.filter(
    (v) =>
      !filtro || `${v.marca} ${v.modelo} ${v.placa}`.toLowerCase().includes(filtro.toLowerCase()),
  );

  return (
    <>
      <PageHeader
        title="Veículos"
        sub={`${veiculos.length} veículo(s)`}
        action={
          <div style={{ display: 'flex', gap: 8 }}>
            <Btn variant="secondary" size="sm" onClick={load}>
              <RefreshCw size={14} />
            </Btn>
            <Btn size="sm" onClick={() => abrir()}>
              <Plus size={14} /> Novo
            </Btn>
          </div>
        }
      />

      {/* Busca */}
      <div style={{ marginBottom: 16 }}>
        <input
          placeholder="Buscar marca, modelo ou placa..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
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
          <Car size={32} color={C.muted} style={{ marginBottom: 12 }} />
          <p style={{ margin: 0, color: C.muted }}>Nenhum veículo encontrado.</p>
        </Card>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {exibidos.map((v) => (
            <VeiculoCard key={v.id} v={v} onEdit={abrir} onDelete={excluir} />
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'Novo Veículo' : 'Editar Veículo'} onClose={fechar}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input
                label="Marca *"
                value={form.marca}
                onChange={(e) => setForm({ ...form, marca: e.target.value })}
                placeholder="Toyota"
                maxLength={100}
              />
              <Input
                label="Modelo *"
                value={form.modelo}
                onChange={(e) => setForm({ ...form, modelo: e.target.value })}
                placeholder="Corolla"
                maxLength={100}
              />
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
              <Input
                label="Placa *"
                value={form.placa}
                onChange={(e) =>
                  setForm({
                    ...form,
                    placa: e.target.value
                      .replace(/[^a-z0-9]/gi, '')
                      .toUpperCase()
                      .slice(0, 7),
                  })
                }
                placeholder="ABC1D23"
                maxLength={7}
                pattern="[A-Z]{3}[0-9][A-Z0-9][0-9]{2}"
                title="Informe uma placa válida, por exemplo ABC1D23"
              />
              <Input
                label="Ano"
                type="number"
                value={form.ano}
                onChange={(e) => setForm({ ...form, ano: e.target.value })}
                min={1980}
                max={2100}
                step={1}
              />
              <Input
                label="Cor"
                value={form.cor}
                onChange={(e) => setForm({ ...form, cor: e.target.value })}
                placeholder="Prata"
                maxLength={50}
              />
            </div>
            <Input
              label="Quilometragem"
              type="number"
              value={form.quilometragem}
              onChange={(e) => setForm({ ...form, quilometragem: e.target.value })}
              min={0}
              max={999999999}
              step={1}
            />
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Input
                label="Valor Semanal *"
                type="number"
                step="0.01"
                value={form.valor_semanal}
                onChange={(e) => setForm({ ...form, valor_semanal: e.target.value })}
                min={0.01}
                max={99999999.99}
              />
              <Input
                label="Valor Mensal *"
                type="number"
                step="0.01"
                value={form.valor_mensal}
                onChange={(e) => setForm({ ...form, valor_mensal: e.target.value })}
                min={0.01}
                max={99999999.99}
              />
            </div>
            {modal === 'edit' && (
              <Select
                label="Status"
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value })}
              >
                <option value="disponivel">Disponível</option>
                <option value="alugado">Alugado</option>
                <option value="manutencao">Manutenção</option>
                <option value="reservado">Reservado</option>
              </Select>
            )}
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
    </>
  );
}
