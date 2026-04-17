const PagamentoModel = require('../models/pagamentoModel');
const LocacaoModel = require('../models/locacaoModel');
const { preference } = require('../config/mercadopago');
const dayjs = require('dayjs');

const PagamentoController = {
  async listar(req, res) {
    try {
      const pagamentos = await PagamentoModel.findAll(req.query);
      res.json(pagamentos);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err.message });
    }
  },

  // Gera link de pagamento Mercado Pago para uma locação
  async gerarLink(req, res) {
    try {
      const { id_locacao } = req.body;
      const locacao = await LocacaoModel.findById(id_locacao);

      if (!locacao) {
        return res.status(404).json({ error: 'Locação não encontrada.' });
      }
      if (locacao.status === 'finalizado') {
        return res.status(400).json({ error: 'Locação finalizada.' });
      }

      const valor = locacao.tipo_plano === 'semanal'
        ? parseFloat(locacao.valor_semanal)
        : parseFloat(locacao.valor_mensal);

      const titulo = `${locacao.tipo_plano === 'semanal' ? 'Aluguel Semanal' : 'Aluguel Mensal'} - ${locacao.marca} ${locacao.modelo} (${locacao.placa})`;

      // Cria preferência no Mercado Pago
      const prefResponse = await preference.create({
        body: {
          items: [{
            title: titulo,
            quantity: 1,
            currency_id: 'BRL',
            unit_price: valor,
          }],
          payer: {
            name: locacao.motorista_nome,
          },
          payment_methods: {
            excluded_payment_types: [],
            installments: 1,
          },
          notification_url: `${process.env.BASE_URL}/webhook/mercadopago`,
          external_reference: `locacao_${id_locacao}`,
          expiration_date_to: dayjs().add(3, 'day').toISOString(),
          auto_return: 'approved',
        },
      });

      // Salva no banco
      const pagamento = await PagamentoModel.create({
        id_locacao,
        mp_preference_id: prefResponse.id,
        valor,
      });

      res.json({
        pagamento_id: pagamento.id,
        preference_id: prefResponse.id,
        checkout_url: prefResponse.init_point,  // Link completo
        pix_url: prefResponse.point_of_interaction?.transaction_data?.qr_code_base64 || null,
      });
    } catch (err) {
      console.error('❌ Erro ao gerar link MP:', err);
      res.status(500).json({ error: err.message });
    }
  },

  async resumoFinanceiro(req, res) {
    try {
      const resumo = await PagamentoModel.getResumoFinanceiro();
      const faturamento = await PagamentoModel.getFaturamentoMensal();
      res.json({ resumo, faturamento });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  },
};

module.exports = PagamentoController;
