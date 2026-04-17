import axios from 'axios';

const api = axios.create({ baseURL: '/api', timeout: 10000 });

api.interceptors.response.use(
  res => res.data,
  err => { throw new Error(err.response?.data?.error || err.message); }
);

export default {
  getDashboard: () => api.get('/dashboard/resumo'),
  getFaturamento: () => api.get('/dashboard/faturamento'),
  getRanking: () => api.get('/dashboard/ranking-motoristas'),

  getVeiculos: (params) => api.get('/veiculos', { params }),
  getVeiculo: (id) => api.get('/veiculos/' + id),
  criarVeiculo: (data) => api.post('/veiculos', data),
  atualizarVeiculo: (id, data) => api.put('/veiculos/' + id, data),
  deletarVeiculo: (id) => api.delete('/veiculos/' + id),

  getMotoristas: (search) => api.get('/motoristas', { params: { search } }),
  getMotorista: (id) => api.get('/motoristas/' + id),
  criarMotorista: (data) => api.post('/motoristas', data),
  atualizarMotorista: (id, data) => api.put('/motoristas/' + id, data),
  getPagamentosMotorista: (id) => api.get('/motoristas/' + id + '/pagamentos'),

  getLocacoes: (params) => api.get('/locacoes', { params }),
  criarLocacao: (data) => api.post('/locacoes', data),
  finalizarLocacao: (id) => api.patch('/locacoes/' + id + '/finalizar'),
  getInadimplentes: () => api.get('/locacoes/inadimplentes'),

  getPagamentos: (params) => api.get('/pagamentos', { params }),
  gerarLink: (id_locacao) => api.post('/pagamentos/gerar-link', { id_locacao }),
  getFinanceiro: () => api.get('/pagamentos/financeiro'),

  getManutencoes: (params) => api.get('/manutencoes', { params }),
  criarManutencao: (data) => api.post('/manutencoes', data),
  atualizarStatusManutencao: (id, status, custo) =>
    api.patch('/manutencoes/' + id + '/status', { status, custo_estimado: custo }),
};
