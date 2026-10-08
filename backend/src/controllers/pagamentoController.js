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
      const pendente = await PagamentoModel.findPendingByLocacao(id_locacao);
      if (pendente) {
        return res.json({
          pagamento_id: pendente.id,
          preference_id: pendente.mp_preference_id,
          checkout_url: `https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=${encodeURIComponent(pendente.mp_preference_id)}`,
          pix_url: null,
          demo: String(pendente.mp_preference_id || '').startsWith('pref_demo_'),
          reused: true,
        });
      }

      const valor =
        locacao.tipo_plano === 'semanal'
          ? parseFloat(locacao.valor_semanal)
          : parseFloat(locacao.valor_mensal);

      const titulo = `${locacao.tipo_plano === 'semanal' ? 'Aluguel Semanal' : 'Aluguel Mensal'} - ${locacao.marca} ${locacao.modelo} (${locacao.placa})`;

      let prefId,
        checkoutUrl,
        pixUrl = null;

      if (
        process.env.MP_ACCESS_TOKEN &&
        process.env.MP_ACCESS_TOKEN !== 'seu_token_de_acesso_do_mercado_pago'
      ) {
        const prefResponse = await preference.create({
          body: {
            items: [
              {
                title: titulo,
                quantity: 1,
                currency_id: 'BRL',
                unit_price: valor,
              },
            ],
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
        prefId = prefResponse.id;
        checkoutUrl = prefResponse.init_point;
        pixUrl = prefResponse.point_of_interaction?.transaction_data?.qr_code_base64 || null;
      } else {
        // Modo Demonstração / Sandbox (sem MP_ACCESS_TOKEN real configurado)
        prefId = `pref_demo_${Date.now()}`;
        checkoutUrl = `https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=${prefId}`;
        console.log(`ℹ️ [Modo Demo] Link simulado gerado para locação #${id_locacao}`);
      }

      // Salva no banco
      const pagamento = await PagamentoModel.create({
        id_locacao,
        mp_preference_id: prefId,
        valor,
      });

      res.json({
        pagamento_id: pagamento.id,
        preference_id: prefId,
        checkout_url: checkoutUrl,
        pix_url: pixUrl,
        demo:
          !process.env.MP_ACCESS_TOKEN ||
          process.env.MP_ACCESS_TOKEN === 'seu_token_de_acesso_do_mercado_pago',
      });
    } catch (err) {
      console.error('❌ Erro ao gerar link MP:', err);
      res.status(500).json({ error: err.message });
    }
  },

  // Aprova pagamento em modo demonstração / teste manual
  async aprovarDemo(req, res) {
    try {
      const { id } = req.params;
      const pagamentos = await PagamentoModel.findAll({});
      const pag = pagamentos.find((p) => p.id == id);
      if (!pag) {
        return res.status(404).json({ error: 'Pagamento não encontrado.' });
      }
      if (pag.status === 'aprovado') {
        return res.status(400).json({ error: 'Pagamento já está aprovado.' });
      }

      const aprovadoAgora = await PagamentoModel.aprovar(id, {
        mp_payment_id: `demo_${Date.now()}`,
        metodo_pagamento: 'pix_demo',
      });
      if (!aprovadoAgora) {
        return res.status(409).json({ error: 'Pagamento já foi processado.' });
      }

      // Atualiza data de vencimento da locação
      const locacao = await LocacaoModel.findById(pag.id_locacao);
      if (locacao) {
        const novoVencimento =
          locacao.tipo_plano === 'semanal'
            ? dayjs(locacao.proximo_vencimento).add(7, 'day').format('YYYY-MM-DD')
            : dayjs(locacao.proximo_vencimento).add(1, 'month').format('YYYY-MM-DD');
        await LocacaoModel.atualizarVencimento(locacao.id, novoVencimento);
      }

      res.json({ success: true, message: 'Pagamento aprovado em modo demonstração.' });
    } catch (err) {
      console.error('❌ Erro ao aprovar pagamento demo:', err);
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
