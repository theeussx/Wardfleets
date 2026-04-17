const axios = require('axios');
require('dotenv').config();

const api = axios.create({
  baseURL: process.env.BACKEND_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'x-api-secret': process.env.BOT_API_SECRET,
  },
});

api.interceptors.response.use(
  res => res,
  err => {
    console.error(`[API] ${err.config?.method?.toUpperCase()} ${err.config?.url} =>`, err.response?.data || err.message);
    throw err;
  }
);

module.exports = {
  async buscarMotoristaPorWhatsapp(whatsapp) {
    const numero = whatsapp.replace('@s.whatsapp.net', '').replace(/\D/g, '');
    const { data } = await api.get('/api/motoristas');
    return data.find(m => m.whatsapp.replace(/\D/g, '').includes(numero.slice(-9))) || null;
  },

  async buscarLocacaoAtiva(id_motorista) {
    const { data } = await api.get('/api/locacoes?status=ativo');
    return data.find(l => l.id_motorista == id_motorista) || null;
  },

  async gerarLinkPagamento(id_locacao) {
    const { data } = await api.post('/api/pagamentos/gerar-link', { id_locacao });
    return data;
  },

  async abrirChamadoManutencao(id_veiculo, descricao) {
    const { data } = await api.post('/api/manutencoes', { id_veiculo, descricao_problema: descricao });
    return data;
  },

  async buscarHistoricoPagamentos(id_motorista) {
    const { data } = await api.get('/api/motoristas/' + id_motorista + '/pagamentos');
    return data;
  },

  async listarVencendoEm(dias) {
    const { data } = await api.get('/api/locacoes/vencendo?dias=' + dias);
    return data;
  },

  async listarInadimplentes() {
    const { data } = await api.get('/api/locacoes/inadimplentes');
    return data;
  },
};
