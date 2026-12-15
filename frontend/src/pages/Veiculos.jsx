import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw, Car, AlertTriangle } from 'lucide-react';
import {
  PageHeader,
  Card,
  Badge,
  Btn,
  Table,
  Modal,
  Input,
  Select,
  Loading,
  EmptyState,
  Alert,
  StatCard,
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
const fmt = (v) => 'R$ ' + parseFloat(v || 0).toFixed(2).replace('.', ',');

// ── Desktop Row Component ────────────────────────────────────────
function VeiculoRow({ v, onEdit, onDelete }) {
  return [
    <div key="veiculo" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-1)' }}>
      <p style={{ margin: 0, fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-text)' }}>
        {v.marca} {v.modelo}
      </p>
      <p style={{ margin: 0, fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)', fontFamily: 'var(--wf-font-mono)' }}>
        {v.placa} · {v.ano}
      </p>
    </div>,
    <div key="cor" style={{ fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-text-secondary)' }}>
      {v.cor || '—'}
    </div>,
    <div key="km" style={{ fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-text-secondary)', fontFamily: 'var(--wf-font-mono)' }}>
      {parseInt(v.quilometragem || 0).toLocaleString('pt-BR')} km
    </div>,
    <div key="valores" style={{ display: 'flex', gap: 'var(--wf-space-3)', fontSize: 'var(--wf-font-size-sm)' }}>
      <span style={{ color: 'var(--wf-success-strong)' }}>Sem: {fmt(v.valor_semanal)}</span>
      <span style={{ color: 'var(--wf-info-strong)' }}>Men: {fmt(v.valor_mensal)}</span>
    </div>,
    <div key="status" style={{ display: 'flex', alignItems: 'center' }}>
      <Badge status={v.status} />
    </div>,
    <div key="actions" style={{ display: 'flex', gap: 'var(--wf-space-2)' }}>
      <Btn size="sm" variant="secondary" onClick={() => onEdit(v)} aria-label={`Editar ${v.marca} ${v.modelo}`}>
        <Pencil size={13} />
      </Btn>
      <Btn size="sm" variant="danger" onClick={() => onDelete(v)} aria-label={`Excluir ${v.marca} ${v.modelo}`}>
        <Trash2 size={13} />
      </Btn>
    </div>,
  ];
}

// ── Mobile Card Component ────────────────────────────────────────
function VeiculoCard({ v, onEdit, onDelete }) {
  return (
    <Card style={{ padding: 'var(--wf-space-4)' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontWeight: 'var(--wf-font-weight-semibold)', fontSize: 'var(--wf-font-size-lg)', color: 'var(--wf-text)' }}>
            {v.marca} {v.modelo}
          </p>
          <p style={{ margin: 0, fontFamily: 'var(--wf-font-mono)', fontSize: 'var(--wf-font-size-sm)', color: 'var(--wf-muted)' }}>
            {v.placa} · {v.ano}
          </p>
        </div>
        <Badge status={v.status} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-3)' }}>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Semanal
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-base)', fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-success-strong)' }}>
            {fmt(v.valor_semanal)}
          </p>
        </div>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            Mensal
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-base)', fontWeight: 'var(--wf-font-weight-semibold)', color: 'var(--wf-info-strong)' }}>
            {fmt(v.valor_mensal)}
          </p>
        </div>
        <div>
          <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)', letterSpacing: '0.04em' }}>
            KM
          </p>
          <p style={{ margin: 0, fontSize: 'var(--wf-font-size-base)', color: 'var(--wf-text)', fontFamily: 'var(--wf-font-mono)' }}>
            {parseInt(v.quilometragem || 0).toLocaleString('pt-BR')}
          </p>
        </div>
      </div>

      <div style={{ display: 'flex', gap: 'var(--wf-space-2)', justifyContent: 'flex-end' }}>
        <Btn size="sm" variant="secondary" onClick={() => onEdit(v)}>
          <Pencil size={13} /> Editar
        </Btn>
        <Btn size="sm" variant="danger" onClick={() => onDelete(v)}>
          <Trash2 size={13} />
        </Btn>
      </div>
    </Card>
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
    (v) => !filtro || `${v.marca} ${v.modelo} ${v.placa}`.toLowerCase().includes(filtro.toLowerCase()),
  );

  // Stats
  const total = veiculos.length;
  const disponiveis = veiculos.filter(v => v.status === 'disponivel').length;
  const alugados = veiculos.filter(v => v.status === 'alugado').length;
  const manutencao = veiculos.filter(v => v.status === 'manutencao').length;
  const reservados = veiculos.filter(v => v.status === 'reservado').length;

  // ── Desktop Table Columns ──────────────────────────────────────
  const cols = ['Veículo', 'Cor', 'Quilometragem', 'Valores (Sem/Men)', 'Status', 'Ações'];

  return (
    <>
      <PageHeader
        title="Veículos"
        sub={`${total} veículo(s) cadastrado(s)`}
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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--wf-space-3)', marginBottom: 'var(--wf-space-4)' }} className="veiculo-stats">
        <StatCard label="Total" value={total} icon={Car} color="var(--wf-brand-primary)" />
        <StatCard label="Disponíveis" value={disponiveis} icon={Car} color="var(--wf-success)" sub="Prontos para alugar" />
        <StatCard label="Alugados" value={alugados} icon={Car} color="var(--wf-info)" sub="Em locação ativa" />
        <StatCard label="Manutenção" value={manutencao} icon={AlertTriangle} color="var(--wf-warning)" sub="Aguardando reparo" />
      </div>

      {/* Busca */}
      <div style={{ marginBottom: 'var(--wf-space-4)' }}>
        <input
          placeholder="Buscar marca, modelo ou placa..."
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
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
          aria-label="Buscar veículos"
        />
      </div>

      {loading ? (
        <Loading text="Carregando veículos..." />
      ) : exibidos.length === 0 ? (
        <EmptyState
          icon={Car}
          title="Nenhum veículo encontrado"
          description={filtro ? 'Tente alterar os termos da busca.' : 'Cadastre o primeiro veículo para começar a operação.'}
        />
      ) : (
        <>
          {/* Desktop Table */}
          <div style={{ display: 'none' }} className="desktop-table">
            <Table
              cols={cols}
              rows={exibidos}
              renderRow={(v) => VeiculoRow({ v, onEdit: abrir, onDelete: excluir })}
              empty="Nenhum veículo encontrado."
            />
          </div>

          {/* Mobile Cards */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-3)' }} className="mobile-cards">
            {exibidos.map((v) => (
              <VeiculoCard key={v.id} v={v} onEdit={abrir} onDelete={excluir} />
            ))}
          </div>
        </>
      )}

      {modal && (
        <Modal title={modal === 'create' ? 'Novo Veículo' : 'Editar Veículo'} onClose={fechar}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-4)' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--wf-space-3)' }}>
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 'var(--wf-space-3)' }}>
              <Input
                label="Placa *"
                value={form.placa}
                onChange={(e) => setForm({
                  ...form,
                  placa: e.target.value
                    .replace(/[^a-z0-9]/gi, '')
                    .toUpperCase()
                    .slice(0, 7),
                })}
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
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--wf-space-3)' }}>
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

      <style>{`
        @media (min-width: 769px) {
          .desktop-table { display: block !important; }
          .mobile-cards { display: none !important; }
          .veiculo-stats { grid-template-columns: repeat(4, 1fr) !important; }
        }
        @media (max-width: 768px) {
          .desktop-table { display: none !important; }
          .mobile-cards { display: flex !important; }
          .veiculo-stats { grid-template-columns: repeat(2, 1fr) !important; }
        }
      `}</style>
    </>
  );
}