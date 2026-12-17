const express = require('express');
const router = express.Router();
const { payment } = require('../config/mercadopago');
const PagamentoModel = require('../models/pagamentoModel');
const LocacaoModel = require('../models/locacaoModel');
const dayjs = require('dayjs');
const crypto = require('crypto');
const { notificarBot } = require('../services/botClient');

// Valida assinatura do webhook (segurança)
function validarAssinatura(req) {
  const secret = process.env.MP_WEBHOOK_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      console.error(
        '❌ MP_WEBHOOK_SECRET não configurado em PRODUÇÃO. Rejeitando webhook por segurança.',
      );
      return false;
    }
    console.warn(
      '⚠️ [Modo Dev/Demo] MP_WEBHOOK_SECRET não configurado. Permitindo notificação simulada para testes.',
    );
    return true; // No modo demo/dev, permite testar webhooks
  }

  const signature = req.headers['x-signature'];
  const requestId = req.headers['x-request-id'];
  if (!signature) return false;

  const parts = Object.fromEntries(signature.split(',').map((p) => p.trim().split('=')));
  const ts = parts.ts;
  const v1 = parts.v1;
  if (!ts || !v1 || !requestId || Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const manifest = `id:${req.query['data.id']};request-id:${requestId};ts:${ts};`;
  const hmac = crypto.createHmac('sha256', secret).update(manifest).digest('hex');
  const expected = Buffer.from(hmac, 'hex');
  const received = Buffer.from(v1, 'hex');
  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}

router.post('/mercadopago', async (req, res) => {
  try {
    if (!validarAssinatura(req)) {
      console.warn('⚠️ Webhook com assinatura inválida. Rejeitando requisição.');
      return res.status(403).send('Assinatura inválida');
    }

    const body = JSON.parse(req.body.toString('utf8'));
    const { type, data } = body;

    // Só processa notificações de pagamento
    if (type !== 'payment') return res.status(200).send('Ignorado');

    const paymentId = data?.id;
    if (!paymentId) return res.status(400).send('Pagamento ausente');

    // Busca detalhes do pagamento no MP
    const mpPayment = await payment.get({ id: paymentId });
    const { status, external_reference, payment_method_id } = mpPayment;

    // external_reference = "locacao_X"
    const id_locacao = parseInt(external_reference?.replace('locacao_', ''));
    if (isNaN(id_locacao)) return res.status(400).send('Referência inválida');

    const locacao = await LocacaoModel.findById(id_locacao);
    if (!locacao) return res.status(404).send('Locação não encontrada');

    // Busca o registro de pagamento pendente
    let pagamento = await PagamentoModel.findByMpPaymentId(String(paymentId));

    if (status === 'approved') {
      // 1. Atualiza status do pagamento
      let aprovadoAgora = false;
      if (pagamento) {
        aprovadoAgora = await PagamentoModel.aprovar(pagamento.id, {
          mp_payment_id: String(paymentId),
          metodo_pagamento: payment_method_id,
        });
      } else {
        // Pagamento aprovado sem preferência prévia (pode acontecer no Checkout Pro)
        const pagPendente = (await PagamentoModel.findAll({ id_locacao, status: 'pendente' }))[0];
        if (pagPendente) {
          aprovadoAgora = await PagamentoModel.aprovar(pagPendente.id, {
            mp_payment_id: String(paymentId),
            metodo_pagamento: payment_method_id,
          });
        }
      }

      // 2. Avança data de vencimento SOMENTE SE o pagamento ainda não foi processado para esta locação
      // Verifica se o pagamento já foi associado a esta locação e aprovado.
      // A verificação de `pagamento` aqui é crucial para idempotência no avanço do vencimento.
      let novoVencimento = locacao.proximo_vencimento;
      if (aprovadoAgora) {
        novoVencimento =
          locacao.tipo_plano === 'semanal'
            ? dayjs(locacao.proximo_vencimento).add(7, 'day').format('YYYY-MM-DD')
            : dayjs(locacao.proximo_vencimento).add(1, 'month').format('YYYY-MM-DD');

        await LocacaoModel.atualizarVencimento(id_locacao, novoVencimento);
        console.log(`✅ Vencimento da locação #${id_locacao} atualizado para ${novoVencimento}`);
      } else if (pagamento && pagamento.status === 'aprovado') {
        console.log(
          `⚠️ Pagamento ${pagamento.id} já processado e aprovado para locação #${id_locacao}. Vencimento não alterado.`,
        );
      }

      // 3. Notifica somente na primeira aprovação confirmada
      if (aprovadoAgora)
        await notificarBot('pagamento_aprovado', {
          whatsapp: locacao.motorista_whatsapp,
          motorista_nome: locacao.motorista_nome,
          placa: locacao.placa,
          valor: pagamento?.valor || mpPayment.transaction_amount,
          proximo_vencimento: novoVencimento,
          metodo: payment_method_id,
        });

      console.log(`✅ Pagamento aprovado — Locação #${id_locacao} | Novo venc: ${novoVencimento}`);
    } else if (status === 'rejected') {
      if (pagamento) await PagamentoModel.rejeitar(pagamento.id);
      console.log(`❌ Pagamento rejeitado — Locação #${id_locacao}`);
    } else if (status === 'cancelled') {
      if (pagamento) await PagamentoModel.expirar(pagamento.id);
    }
    // Responde com 200 OK após o processamento bem-sucedido
    if (!res.headersSent) {
      res.status(200).send('OK');
    }
  } catch (err) {
    console.error('❌ Erro no webhook:', err.message);
    if (!res.headersSent) {
      res.status(500).send('Erro interno do servidor');
    }
  }
});

module.exports = router;
