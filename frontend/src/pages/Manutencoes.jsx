import { useEffect, useState } from 'react';
import { Plus, RefreshCw, CheckCircle, Wrench } from 'lucide-react';
import { PageHeader, Card, Badge, Btn, Table, Modal, Select, Input, C_THEME as C } from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmtData = d => d ? dayjs(d).format('DD/MM/YYYY HH:mm') : '—';
const fmtVal = v => v ? 'R$ ' + parseFloat(v).toFixed(2).replace('.',',') : '—';

export default function Manutencoes() {
  const [manutencoes, setManutencoes] = useState([]);
  const [veiculos, setVeiculos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [modalStatus, setModalStatus] = useState(null);
  const [form, setForm] = useState({ id_veiculo:'', descricao_problema:'', custo_estimado:'' });
  // FIX: status inicial era 'em_reparo' → correto é 'em_andamento' (conforme banco)
  const [formStatus, setFormStatus] = useState({ status:'em_andamento', custo_estimado:'' });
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
      .catch(err => {
        console.error('Erro ao carregar:', err);
        setManutencoes([]);
        setVeiculos([]);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [filtro]);

  const salvar = async () => {
    if (!form.id_veiculo || !form.descricao_problema) { setErro('Selecione o veículo e descreva o problema.'); return; }
    setSaving(true);
    try { await api.criarManutencao(form); setModal(false); load(); }
    catch (e) { setErro(e.message); }
    finally { setSaving(false); }
  };

  const atualizarStatus = async () => {
    setSaving(true);
    try {
      await api.atualizarStatusManutencao(modalStatus.id, formStatus.status, formStatus.custo_estimado || null);
      setModalStatus(null);
      load();
    } catch (e) { alert(e.message); }
    finally { setSaving(false); }
  };

  return (
    <>
      <PageHeader
        title="Manutenções"
        sub="Chamados e histórico de reparos"
        action={
          <div style={{ display:'flex', gap:8 }}>
            <Btn variant="secondary" size="sm" onClick={load}><RefreshCw size={14} /></Btn>
            <Btn size="sm" onClick={() => { setForm({ id_veiculo:'', descricao_problema:'', custo_estimado:'' }); setErro(''); setModal(true); }}>
              <Plus size={14} /> Abrir Chamado
            </Btn>
          </div>
        }
      />

      {/* Filtros — FIX: valores batem com o ENUM real do banco */}
      <div style={{ display:'flex', gap:8, marginBottom:16 }}>
        {[
          { val:'',            label:'Todos' },
          { val:'pendente',    label:'Pendentes' },
          { val:'em_andamento',label:'Em Andamento' },
          { val:'concluido',   label:'Concluídos' },
          { val:'cancelado',   label:'Cancelados' },
        ].map(s => (
          <Btn key={s.val} size="sm" variant={filtro===s.val?'primary':'secondary'} onClick={() => setFiltro(s.val)}>
            {s.label}
          </Btn>
        ))}
      </div>

      <Card style={{ padding:0 }}>
        {loading
          ? <p style={{ padding:40, textAlign:'center', color:C.muted }}>Carregando...</p>
          : <Table
              cols={['Veículo','Motorista','Problema','Custo Est.','Abertura','Conclusão','Status','Ações']}
              rows={manutencoes}
              renderRow={m => [
                <span style={{ fontWeight:600 }}>{m.marca} {m.modelo} <span style={{ color:C.muted, fontSize:11 }}>({m.placa})</span></span>,
                m.motorista_nome || <span style={{ color:C.muted }}>—</span>,
                <span style={{ fontSize:12, maxWidth:200, display:'block', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }} title={m.descricao_problema}>
                  {m.descricao_problema}
                </span>,
                fmtVal(m.custo_estimado),
                // FIX: campo era data_abertura → correto é data_criacao
                <span style={{ fontSize:11, color:C.muted }}>{fmtData(m.data_criacao)}</span>,
                <span style={{ fontSize:11, color:C.muted }}>{fmtData(m.data_conclusao)}</span>,
                <Badge status={m.status} />,
                m.status !== 'concluido' && m.status !== 'cancelado' && (
                  <Btn size="sm" variant="secondary" onClick={() => {
                    setModalStatus(m);
                    // FIX: próximo status correto conforme ENUM do banco
                    setFormStatus({
                      status: m.status === 'pendente' ? 'em_andamento' : 'concluido',
                      custo_estimado: m.custo_estimado || ''
                    });
                  }}>
                    {m.status === 'pendente'
                      ? <><Wrench size={13} /> Iniciar</>
                      : <><CheckCircle size={13} /> Concluir</>}
                  </Btn>
                ),
              ]}
            />
        }
      </Card>

      {/* Modal abrir chamado */}
      {modal && (
        <Modal title="Abrir Chamado de Manutenção" onClose={() => setModal(false)}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <Select label="Veículo *" value={form.id_veiculo} onChange={e => setForm({...form, id_veiculo:e.target.value})}>
              <option value="">
                {veiculos.length === 0 ? 'Nenhum veículo disponível' : 'Selecione...'}
              </option>
              {veiculos.map(v => (
                <option key={v.id} value={v.id}>
                  {v.marca} {v.modelo} ({v.placa}) — {v.status}
                </option>
              ))}
            </Select>
            {veiculos.length === 0 && (
              <p style={{ color:'#f59e0b', fontSize:12, margin:0 }}>
                ⚠️ Todos os veículos já estão em manutenção ou não há veículos cadastrados.
              </p>
            )}
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              <label style={{ fontSize:12, fontWeight:500, color:C.muted }}>Descrição do Problema *</label>
              <textarea
                value={form.descricao_problema}
                onChange={e => setForm({...form, descricao_problema:e.target.value})}
                placeholder="Descreva o problema em detalhes..."
                rows={4}
                style={{ background:'#0f172a', border:`1px solid ${C.border}`, borderRadius:8, padding:'9px 12px',
                  color:C.text, fontSize:13, outline:'none', resize:'vertical', fontFamily:'DM Sans,sans-serif' }}
              />
            </div>
            <Input label="Custo Estimado (R$)" type="number" step="0.01" value={form.custo_estimado}
              onChange={e => setForm({...form, custo_estimado:e.target.value})} placeholder="Opcional" />
            {erro && <p style={{ color:'#ef4444', fontSize:13, margin:0 }}>{erro}</p>}
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
              <Btn variant="secondary" onClick={() => setModal(false)}>Cancelar</Btn>
              <Btn onClick={salvar} disabled={saving || veiculos.length === 0}>{saving?'Salvando...':'Abrir Chamado'}</Btn>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal atualizar status */}
      {modalStatus && (
        <Modal title={`Atualizar — ${modalStatus.marca} ${modalStatus.modelo}`} onClose={() => setModalStatus(null)}>
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={{ background:'rgba(255,255,255,.04)', borderRadius:8, padding:12 }}>
              <p style={{ margin:'0 0 4px', fontSize:12, color:C.muted }}>Problema:</p>
              <p style={{ margin:0, fontSize:13, color:C.text }}>{modalStatus.descricao_problema}</p>
            </div>
            {/* FIX: opções de status batem com o ENUM real do banco */}
            <Select label="Novo Status" value={formStatus.status} onChange={e => setFormStatus({...formStatus, status:e.target.value})}>
              {modalStatus.status === 'pendente' && <option value="em_andamento">Em Andamento</option>}
              {modalStatus.status !== 'concluido' && <option value="concluido">Concluído</option>}
              {modalStatus.status !== 'cancelado' && <option value="cancelado">Cancelado</option>}
            </Select>
            <Input label="Custo Real (R$)" type="number" step="0.01" value={formStatus.custo_estimado}
              onChange={e => setFormStatus({...formStatus, custo_estimado:e.target.value})} />
            {formStatus.status === 'concluido' && (
              <div style={{ background:'rgba(34,197,94,.08)', border:'1px solid rgba(34,197,94,.2)', borderRadius:8, padding:12 }}>
                <p style={{ margin:0, fontSize:12, color:'#4ade80' }}>
                  ✅ O motorista será notificado automaticamente via WhatsApp.
                </p>
              </div>
            )}
            <div style={{ display:'flex', gap:8, justifyContent:'flex-end' }}>
              <Btn variant="secondary" onClick={() => setModalStatus(null)}>Cancelar</Btn>
              <Btn onClick={atualizarStatus} disabled={saving}>{saving?'Salvando...':'Atualizar'}</Btn>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

