import axios from 'axios';
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  withCredentials: true,
});

api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => Promise.reject(error),
);

// Interceptor para lidar com erros de autenticação
api.interceptors.response.use(
  (res) => res.data,
  (err) => {
    // Só redireciona para login se o erro 401 não for na própria rota de login ou página de login
    const isLoginRequest = err.config?.url?.includes('/auth/login');
    const isLoginPage = window.location.pathname.startsWith('/login');
    if (err.response?.status === 401 && !isLoginRequest && !isLoginPage) {
      window.location.href = '/login';
    }
    throw new Error(err.response?.data?.error || err.message);
  },
);

export default {
  // ── Autenticação ──────────────────────────────────────────
  login: (username, password) => api.post('/auth/login', { username, password }),
  me: () => api.get('/auth/me'),
  logout: () => api.post('/auth/logout'),

  // ── Dashboard ─────────────────────────────────────────────
  getDashboard: () => api.get('/dashboard/resumo'),
  getFaturamento: () => api.get('/dashboard/faturamento'),
  getRanking: () => api.get('/dashboard/ranking-motoristas'),

  // ── Veículos ──────────────────────────────────────────────
  getVeiculos: (params) => api.get('/veiculos', { params }),
  getVeiculo: (id) => api.get('/veiculos/' + id),
  criarVeiculo: (data) => api.post('/veiculos', data),
  atualizarVeiculo: (id, data) =>
    api.put(
      '/veiculos/' + id,
      Object.fromEntries(
        [
          'marca',
          'modelo',
          'placa',
          'ano',
          'cor',
          'quilometragem',
          'status',
          'valor_semanal',
          'valor_mensal',
        ].map((key) => [key, data[key]]),
      ),
    ),
  deletarVeiculo: (id) => api.delete('/veiculos/' + id),
  // FIX: nova função que busca apenas veículos disponíveis para abrir chamado
  getVeiculosParaManutencao: () =>
    api.get('/veiculos', { params: { excluir_status: 'manutencao' } }),

  // ── Motoristas ────────────────────────────────────────────
  getMotoristas: (search) => api.get('/motoristas', { params: { search } }),
  getMotorista: (id) => api.get('/motoristas/' + id),
  criarMotorista: (data) => api.post('/motoristas', data),
  atualizarMotorista: (id, data) =>
    api.put(
      '/motoristas/' + id,
      Object.fromEntries(
        ['nome', 'whatsapp', 'cpf', 'cnh', 'endereco'].map((key) => [key, data[key]]),
      ),
    ),
  deletarMotorista: (id) => api.delete('/motoristas/' + id),
  getPagamentosMotorista: (id) => api.get('/motoristas/' + id + '/pagamentos'),

  // ── Locações ──────────────────────────────────────────────
  getLocacoes: (params) => api.get('/locacoes', { params }),
  criarLocacao: (data) => api.post('/locacoes', data),
  finalizarLocacao: (id) => api.patch('/locacoes/' + id + '/finalizar'),
  getInadimplentes: () => api.get('/locacoes/inadimplentes'),

  // ── Pagamentos ────────────────────────────────────────────
  getPagamentos: (params) => api.get('/pagamentos', { params }),
  gerarLink: (id_locacao) => api.post('/pagamentos/gerar-link', { id_locacao }),
  aprovarPagamentoDemo: (id) => api.post('/pagamentos/' + id + '/aprovar-demo'),
  getFinanceiro: () => api.get('/pagamentos/financeiro'),

  // ── Manutenções ───────────────────────────────────────────
  getManutencoes: (params) => api.get('/manutencoes', { params }),
  criarManutencao: (data) => api.post('/manutencoes', data),
  atualizarStatusManutencao: (id, status, custo) =>
    api.patch('/manutencoes/' + id + '/status', { status, custo_estimado: custo }),
};
