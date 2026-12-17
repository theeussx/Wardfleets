import axios from 'axios';

const TOKEN_KEY = 'wf_access_token';

function getAccessToken() {
  return sessionStorage.getItem(TOKEN_KEY);
}

function setAccessToken(token) {
  if (token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(TOKEN_KEY);
  }
}

function clearAuth() {
  sessionStorage.removeItem(TOKEN_KEY);
  sessionStorage.removeItem('user');
}

let refreshPromise;

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 15000,
  withCredentials: true,
});

const sessionActions = ['/auth/login', '/auth/logout', '/auth/refresh'];

api.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token && config.url !== '/auth/login' && config.url !== '/auth/refresh') {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

function refreshSession() {
  if (!refreshPromise) {
    refreshPromise = api
      .post('/auth/refresh')
      .then(({ accessToken }) => setAccessToken(accessToken))
      .finally(() => {
        refreshPromise = undefined;
      });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const request = error.config;
    const status = error.response?.status;
    if (status === 401 && request && !sessionActions.includes(request.url)) {
      try {
        if (request._retry) throw Object.assign(new Error('Sessão expirada.'), { status });
        request._retry = true;
        await refreshSession();
      } catch (refreshError) {
        if (refreshError.status === 401) {
          clearAuth();
          if (request.url !== '/auth/me') window.dispatchEvent(new Event('auth-expired'));
        }
        throw refreshError;
      }
      return api(request);
    }
    const message = error.response?.data?.error || error.message;
    throw Object.assign(new Error(message), { status });
  },
);
export default {
  // ── Autenticação ──────────────────────────────────────────
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    if (response.accessToken) {
      setAccessToken(response.accessToken);
    }
    return response;
  },

  me: () => api.get('/auth/me'),

  logout: async () => {
    await api.post('/auth/logout');
    clearAuth();
  },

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
