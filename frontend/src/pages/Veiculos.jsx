import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, RefreshCw } from 'lucide-react';
import { PageHeader, Card, Badge, Btn, Table, Modal, Input, Select, C_THEME as C } from '../components/ui/index.jsx';
import api from '../services/api.js';

const EMPTY = { marca:'', modelo:'', placa:'', ano: new Date().getFullYear(), cor:'', quilometragem:0, valor_semanal:'', valor_mensal:'', status:'disponivel' };
const fmt = v => 'R$ ' + parseFloat(v||0).toFixed(2).replace('.',',');

export default function Veiculos() {
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // null | 'create' | 'edit'
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState('');
  const [filtro, setFiltro] = useState('');

  const load = () => {
    setLoading(true);
    api.getVeiculos().then(setVeiculos).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(load, []);

  const abrir = (v = null) => {
    setForm(v ? { ...v } : EMPTY);
    setErro('');
    setModal(v ? 'edit' : 'create');
  };
  const fechar = () => { setModal(null); setErro(''); };

  const salvar = async () => {
    if (!form.marca || !form.modelo || !form.placa || !form.valor_semanal || !form.valor_mensal) {
      setErro('Preencha todos os campos obrigatórios.'); return;
    }
    setSaving(true);
    try {
      if (modal === 'create') await api.criarVeiculo(form);
      else await api.atualizarVeiculo(form.id, form);
      fechar(); load();
    } catch (e) { setErro(e.message); }
    finally { setSaving(false); }
  };

  const excluir = async (v) => {
    if (!confirm(`Excluir ${v.marca} ${v.modelo} (${v.placa})?`)) return;
    try { await api.deletarVeiculo(v.id); load(); }
    catch (e) { alert(e.message); }
  };

  const exibidos = veiculos.filter(v =>
    !filtro || `${v.marca} ${v.modelo} ${v.placa}`.toLowerCase().includes(filtro.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Veículos"
        sub={`${veiculos.length} veículo(s) cadastrado(s)`}
        action={
          <div style={{ display:'flex', gap:8 }}>
            <Btn variant="secondary" size="sm" onClick={load}><RefreshCw size={14} /></Btn>
            <Btn size="sm" onClick={() => abrir()}><Plus size={14} /> Novo Veículo</Btn>
          </div>
        }
      />

      <Card style={{ marginBottom: 16 }}>
        <input
          placeholder="Buscar por marca, modelo ou placa..."
          value={filtro}
          onChange={e => setFiltro(e.target.value)}
          style={{ background:'#0f172a', border:`1px solid ${C.border}`, borderRadius:8,
            padding:'8px 14px', color:C.text, fontSize:13, width:'100%', outline:'none',
            fontFamily:'DM Sans,sans-serif', boxSizing:'border-box' }}
        />
      </Card>

      <Card style={{ padding: 0 }}>
        {loading
          ? <p style={{ padding:40, textAlign:'center', color:C.muted }}>Carregando...</p>
          : <Table
              cols={['Veículo', 'Placa', 'Ano', 'Quilometragem', 'Semanal', 'Mensal', 'Status', 'Ações']}
              rows={exibidos}
              renderRow={v => [
                <span style={{ fontWeight:600, color:C.text }}>{v.marca} {v.modelo}</span>,
                <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:12, color:'#94a3b8' }}>{v.placa}</span>,
                v.ano,
                `${parseInt(v.quilometragem||0).toLocaleString('pt-BR')} km`,
                fmt(v.valor_semanal),
                fmt(v.valor_mensal),
                <Badge status={v.status} />,
                <div style={{ display:'flex', gap:6 }}>
                  <Btn size="sm" variant="secondary" onClick={() => abrir(v)}><Pencil size={13} /></Btn>
                  <Btn size="sm" variant="danger" onClick={() => excluir(v)}><Trash2 size={13} /></Btn>
                </div>,
              ]}
            />
        }
      </Card>

      {modal && (
        <Modal title={modal === 'create' ? 'Novo Veículo' : 'Editar Veículo'} onClose={fechar}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <Input label="Marca *" value={form.marca} onChange={e => setForm({...form, marca:e.target.value})} placeholder="Ex: Toyota" />
              <Input label="Modelo *" value={form.modelo} onChange={e => setForm({...form, modelo:e.target.value})} placeholder="Ex: Corolla" />
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:12 }}>
              <Input label="Placa *" value={form.placa} onChange={e => setForm({...form, placa:e.target.value.toUpperCase()})} placeholder="ABC1D23" />
              <Input label="Ano *" type="number" value={form.ano} onChange={e => setForm({...form, ano:e.target.value})} />
              <Input label="Cor" value={form.cor} onChange={e => setForm({...form, cor:e.target.value})} placeholder="Prata" />
            </div>
            <Input label="Quilometragem" type="number" value={form.quilometragem} onChange={e => setForm({...form, quilometragem:e.target.value})} />
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <Input label="Valor Semanal (R$) *" type="number" step="0.01" value={form.valor_semanal} onChange={e => setForm({...form, valor_semanal:e.target.value})} />
              <Input label="Valor Mensal (R$) *" type="number" step="0.01" value={form.valor_mensal} onChange={e => setForm({...form, valor_mensal:e.target.value})} />
            </div>
            {modal === 'edit' && (
              <Select label="Status" value={form.status} onChange={e => setForm({...form, status:e.target.value})}>
                <option value="disponivel">Disponível</option>
                <option value="alugado">Alugado</option>
                <option value="manutencao">Manutenção</option>
                <option value="reservado">Reservado</option>
              </Select>
            )}
            {erro && <p style={{ color:'#ef4444', fontSize:13, margin:0 }}>{erro}</p>}
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:4 }}>
              <Btn variant="secondary" onClick={fechar}>Cancelar</Btn>
              <Btn onClick={salvar} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
