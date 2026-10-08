const axios = require('axios');
const { soDigitosUsuario } = require('../utils/telefone');
require('dotenv').config();

const api = axios.create({
  baseURL: process.env.BACKEND_URL || 'http://localhost:3001',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
    'x-api-secret': process.env.BOT_API_SECRET || 'secret-bot-uber99',
  },
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    console.error(
      `[API] ${err.config?.method?.toUpperCase()} ${err.config?.url} =>`,
      err.response?.data || err.message,
    );
    throw err;
  },
);

module.exports = {
  async buscarMotoristaPorWhatsapp(whatsapp) {
    const numero = soDigitosUsuario(whatsapp);
    if (numero.length < 10) return null;
    const { data } = await api.get(`/api/motoristas/buscar?whatsapp=${encodeURIComponent(numero)}`);
    return data || null;
  },

  async buscarLocacaoAtiva(id_motorista) {
    const { data } = await api.get('/api/locacoes?status=ativo');
    return data.find((l) => l.id_motorista == id_motorista) || null;
  },

  async gerarLinkPagamento(id_locacao) {
    const { data } = await api.post('/api/pagamentos/gerar-link', { id_locacao });
    return data;
  },

  async abrirChamadoManutencao(id_veiculo, descricao) {
    const { data } = await api.post('/api/manutencoes', {
      id_veiculo,
      descricao_problema: descricao,
    });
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
