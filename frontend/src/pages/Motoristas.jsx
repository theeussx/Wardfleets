import { useEffect, useState } from 'react';
import { Plus, Pencil, RefreshCw, History, ExternalLink } from 'lucide-react';
import { PageHeader, Card, Badge, Btn, Table, Modal, Input, C_THEME as C } from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const EMPTY = { nome:'', whatsapp:'', cpf:'', cnh:'', endereco:'' };
const fmtData = d => d ? dayjs(d).format('DD/MM/YYYY') : '—';
const fmtVal = v => 'R$ ' + parseFloat(v||0).toFixed(2).replace('.',',');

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

  const load = (s = busca) => {
    setLoading(true);
    api.getMotoristas(s).then(setMotoristas).catch(console.error).finally(() => setLoading(false));
  };
  useEffect(() => { load(''); }, []);

  const abrir = (m = null) => { setForm(m ? {...m} : EMPTY); setErro(''); setModal(m ? 'edit' : 'create'); };
  const fechar = () => { setModal(null); setErro(''); };

  const salvar = async () => {
    if (!form.nome || !form.whatsapp || !form.cpf || !form.cnh) { setErro('Preencha nome, WhatsApp, CPF e CNH.'); return; }
    setSaving(true);
    try {
      if (modal === 'create') await api.criarMotorista(form);
      else await api.atualizarMotorista(form.id, form);
      fechar(); load('');
    } catch (e) { setErro(e.message); }
    finally { setSaving(false); }
  };

  const verHistorico = async (m) => {
    setHistMotorista(m);
    const h = await api.getPagamentosMotorista(m.id);
    setHistorico(h);
  };

  const diasParaVencer = (data) => {
    if (!data) return null;
    return dayjs(data).diff(dayjs(), 'day');
  };

  const exibidos = motoristas.filter(m =>
    !busca || `${m.nome} ${m.whatsapp} ${m.cpf}`.toLowerCase().includes(busca.toLowerCase())
  );

  return (
    <>
      <PageHeader
        title="Motoristas"
        sub={`${motoristas.length} motorista(s) cadastrado(s)`}
        action={
          <div style={{ display:'flex', gap:8 }}>
            <Btn variant="secondary" size="sm" onClick={() => load('')}><RefreshCw size={14} /></Btn>
            <Btn size="sm" onClick={() => abrir()}><Plus size={14} /> Novo Motorista</Btn>
          </div>
        }
      />

      <Card style={{ marginBottom:16 }}>
        <input
          placeholder="Buscar por nome, WhatsApp ou CPF..."
          value={busca}
          onChange={e => { setBusca(e.target.value); load(e.target.value); }}
          style={{ background:'#0f172a', border:`1px solid ${C.border}`, borderRadius:8,
            padding:'8px 14px', color:C.text, fontSize:13, width:'100%', outline:'none',
            fontFamily:'DM Sans,sans-serif', boxSizing:'border-box' }}
        />
      </Card>

      <Card style={{ padding:0 }}>
        {loading
          ? <p style={{ padding:40, textAlign:'center', color:C.muted }}>Carregando...</p>
          : <Table
              cols={['Motorista', 'WhatsApp', 'CPF', 'Veículo', 'Vencimento', 'Status', 'Ações']}
              rows={exibidos}
              renderRow={m => {
                const dias = diasParaVencer(m.proximo_vencimento);
                return [
                  <span style={{ fontWeight:600, color:C.text }}>{m.nome}</span>,
                  <a href={`https://wa.me/55${m.whatsapp.replace(/\D/g,'')}`} target="_blank"
                    style={{ color:'#4ade80', textDecoration:'none', fontSize:12, display:'flex', alignItems:'center', gap:4 }}>
                    {m.whatsapp} <ExternalLink size={11} />
                  </a>,
                  <span style={{ fontFamily:'JetBrains Mono,monospace', fontSize:11, color:'#94a3b8' }}>{m.cpf}</span>,
                  m.placa ? `${m.veiculo_modelo} (${m.placa})` : <span style={{ color:C.muted }}>Sem veículo</span>,
                  m.proximo_vencimento
                    ? <span style={{ color: dias < 0 ? '#ef4444' : dias <= 2 ? '#eab308' : C.muted, fontSize:12 }}>
                        {fmtData(m.proximo_vencimento)} {dias < 0 ? `(${Math.abs(dias)}d atraso)` : dias === 0 ? '(hoje)' : ''}
                      </span>
                    : <span style={{ color:C.muted }}>—</span>,
                  <Badge status={m.locacao_status || 'finalizado'} />,
                  <div style={{ display:'flex', gap:6 }}>
                    <Btn size="sm" variant="secondary" onClick={() => verHistorico(m)}><History size={13} /></Btn>
                    <Btn size="sm" variant="secondary" onClick={() => abrir(m)}><Pencil size={13} /></Btn>
                  </div>,
                ];
              }}
            />
        }
      </Card>

      {/* Modal criar/editar */}
      {modal && (
        <Modal title={modal === 'create' ? 'Novo Motorista' : 'Editar Motorista'} onClose={fechar}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <Input label="Nome completo *" value={form.nome} onChange={e => setForm({...form, nome:e.target.value})} />
            <Input label="WhatsApp *" value={form.whatsapp} onChange={e => setForm({...form, whatsapp:e.target.value})} placeholder="(81) 99999-9999" />
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
              <Input label="CPF *" value={form.cpf} onChange={e => setForm({...form, cpf:e.target.value})} placeholder="000.000.000-00" />
              <Input label="CNH *" value={form.cnh} onChange={e => setForm({...form, cnh:e.target.value})} />
            </div>
            <Input label="Endereço" value={form.endereco} onChange={e => setForm({...form, endereco:e.target.value})} />
            {erro && <p style={{ color:'#ef4444', fontSize:13, margin:0 }}>{erro}</p>}
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end', marginTop:4 }}>
              <Btn variant="secondary" onClick={fechar}>Cancelar</Btn>
              <Btn onClick={salvar} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal histórico de pagamentos */}
      {histMotorista && (
        <Modal title={`Histórico — ${histMotorista.nome}`} onClose={() => { setHistMotorista(null); setHistorico([]); }} width={560}>
          {historico.length === 0
            ? <p style={{ color:C.muted, textAlign:'center', padding:20 }}>Nenhum pagamento encontrado.</p>
            : <Table
                cols={['Data', 'Valor', 'Plano', 'Método', 'Status']}
                rows={historico}
                renderRow={p => [
                  fmtData(p.data_pagamento || p.data_criacao),
                  fmtVal(p.valor),
                  <Badge status={p.tipo_plano} />,
                  p.metodo_pagamento || '—',
                  <Badge status={p.status} />,
                ]}
              />
          }
        </Modal>
      )}
    </>
  );
}
