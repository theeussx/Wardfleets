/**
 * Agendador de tarefas automáticas
 * Roda a cada hora e dispara lembretes via bot
 *
 * Para usar: importe este arquivo no index.js
 *   require('./scheduler');
 */

const LocacaoModel = require('./models/locacaoModel');
const axios = require('axios');

const BOT_URL  = `http://localhost:${process.env.BOT_PORT || 3002}`;
const SECRET   = process.env.BOT_API_SECRET || 'secret-bot-uber99';

async function notificarBot(tipo, dados) {
  try {
    await axios.post(`${BOT_URL}/notify`, { tipo, dados }, {
      headers: { 'x-api-secret': SECRET },
      timeout: 4000,
    });
  } catch (e) {
    console.warn(`⚠️  Bot indisponível para notificação "${tipo}":`, e.message);
  }
}

async function rodarLembretes() {
  console.log('🕐 Agendador: verificando lembretes...');
  try {
    // 1. Vencendo HOJE
    const hoje = await LocacaoModel.findVencendoEm(0);
    for (const l of hoje) {
      await notificarBot('lembrete_vencimento_hoje', {
        whatsapp: l.motorista_whatsapp,
        motorista_nome: l.motorista_nome,
        placa: l.placa,
        modelo: l.modelo,
        proximo_vencimento: l.proximo_vencimento,
      });
    }

    // 2. Vencendo em 1 dia (aviso antecipado)
    const amanha = await LocacaoModel.findVencendoEm(1);
    for (const l of amanha) {
      await notificarBot('lembrete_vencimento_amanha', {
        whatsapp: l.motorista_whatsapp,
        motorista_nome: l.motorista_nome,
        placa: l.placa,
        modelo: l.modelo,
        proximo_vencimento: l.proximo_vencimento,
      });
    }

    // 3. Inadimplentes (vencidos há mais de 1 dia)
    const inadimplentes = await LocacaoModel.findInadimplentes(1);
    for (const l of inadimplentes) {
      await notificarBot('aviso_inadimplencia', {
        whatsapp: l.motorista_whatsapp,
        motorista_nome: l.motorista_nome,
        placa: l.placa,
        modelo: l.modelo,
        proximo_vencimento: l.proximo_vencimento,
      });
    }

    console.log(`✅ Lembretes: ${hoje.length} hoje, ${amanha.length} amanhã, ${inadimplentes.length} inadimplentes`);
  } catch (err) {
    console.error('❌ Erro no agendador:', err.message);
  }
}

// Executa na inicialização e depois a cada hora
rodarLembretes();
setInterval(rodarLembretes, 60 * 60 * 1000);

module.exports = { rodarLembretes };
