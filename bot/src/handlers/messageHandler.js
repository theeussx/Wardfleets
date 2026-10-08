const {
  getSession,
  setEstado,
  setMotorista,
  resetSession,
  ESTADOS,
} = require('../services/sessionManager');
const ApiService = require('../services/apiService');
const MSG = require('../utils/messages');
require('dotenv').config();

const OWNER_NUMBER = process.env.OWNER_WHATSAPP || process.env.OWNER_NUMBER;

// Extrai texto puro da mensagem independente do tipo
function extrairTexto(msg) {
  const m = msg.message;
  return (
    m?.conversation ||
    m?.extendedTextMessage?.text ||
    m?.imageMessage?.caption ||
    m?.videoMessage?.caption ||
    ''
  ).trim();
}

const { identificarRemetente } = require('../utils/jid');

async function handleMessage(sock, msg) {
  const { jid, telefone, ignorar } = identificarRemetente(msg, sock);
  if (ignorar || !telefone) return;
  const numero = telefone;
  const texto = extrairTexto(msg);
  const session = getSession(jid);

  const reply = async (t) => {
    await sock.sendMessage(jid, { text: t }, { quoted: msg });
  };

  // ── 1. Identificar motorista (uma vez por sessão) ────────────────
  if (!session.motorista) {
    const motorista = await ApiService.buscarMotoristaPorWhatsapp(numero);
    if (!motorista) {
      await reply(MSG.motoristaNaoEncontrado());
      return;
    }
    setMotorista(jid, motorista);
  }

  const { motorista } = session;

  // ── 2. Roteamento por estado ─────────────────────────────────────
  switch (session.estado) {
    // ── MENU PRINCIPAL ────────────────────────────────────────────
    case ESTADOS.MENU_PRINCIPAL: {
      const opcao = texto.replace(/[^0-9]/g, '');

      switch (opcao) {
        case '1': // Pagar aluguel
          await handlePagarAluguel(jid, motorista, reply, msg, sock);
          break;

        case '2': // Informar problema
          await handleIniciarProblema(jid, motorista, reply);
          break;

        case '3': // Minha situação
          await handleSituacao(jid, motorista, reply);
          break;

        case '4': // Falar com suporte
          await handleSuporte(jid, motorista, reply, sock);
          break;

        default:
          // Primeira interação ou texto desconhecido → mostra menu
          await reply(MSG.menuPrincipal(motorista.nome));
      }
      break;
    }

    // ── AGUARDANDO DESCRIÇÃO DO PROBLEMA ─────────────────────────
    case ESTADOS.AGUARD_PROBLEMA: {
      if (!texto && !msg.message?.imageMessage && !msg.message?.videoMessage) {
        await reply('Por favor, descreva o problema ou envie uma foto/vídeo do veículo.');
        return;
      }

      // Abre chamado de manutenção
      const descricao = texto || '[Mídia enviada — verificar no painel]';
      try {
        await ApiService.abrirChamadoManutencao({
          id_veiculo: motorista.id_veiculo || session.dadosTemp.id_veiculo,
          descricao_problema: descricao,
        });

        await reply(MSG.chamadoAberto(motorista.placa || 'seu veículo'));

        // Notifica dono da frota
        const owner = `${OWNER_NUMBER}@s.whatsapp.net`;
        await sock.sendMessage(owner, {
          text: `🔧 *Novo Chamado de Manutenção*\n\n👤 Motorista: *${motorista.nome}*\n🚘 Veículo: *${motorista.placa}*\n📝 Problema: ${descricao}`,
        });
      } catch (err) {
        await reply('❌ Erro ao abrir chamado. Tente novamente ou ligue para o suporte.');
      }

      resetSession(jid);
      setMotorista(jid, motorista);
      break;
    }

    // ── MODO SUPORTE HUMANO ───────────────────────────────────────
    case ESTADOS.SUPORTE: {
      // Encaminha mensagem para o dono
      const owner = `${OWNER_NUMBER}@s.whatsapp.net`;
      await sock.sendMessage(owner, {
        text: `💬 *Mensagem de suporte*\n👤 ${motorista.nome} (${numero}):\n\n${texto}`,
      });
      // Não responde nada — o dono responde diretamente
      break;
    }
  }
}

// ── Sub-handlers ──────────────────────────────────────────────────────────────

async function handlePagarAluguel(jid, motorista, reply, msg, sock) {
  // Recarrega dados atualizados
  const atualizado = await ApiService.buscarLocacaoAtiva(motorista.id);
  setMotorista(jid, atualizado);

  if (!atualizado.locacao_id) {
    await reply(MSG.semLocacaoAtiva());
    return;
  }

  try {
    const linkData = await ApiService.gerarLinkPagamento(atualizado.locacao_id);
    await reply(
      MSG.linkPagamento({
        plano: atualizado.tipo_plano,
        valor: linkData.pagamento_id
          ? atualizado.tipo_plano === 'semanal'
            ? atualizado.valor_semanal
            : atualizado.valor_mensal
          : 0,
        checkout_url: linkData.checkout_url,
        placa: atualizado.placa,
        proximo_vencimento: atualizado.proximo_vencimento,
      }),
    );
  } catch (err) {
    await reply('❌ Erro ao gerar link de pagamento. Tente novamente em instantes.');
  }
}

async function handleIniciarProblema(jid, motorista, reply) {
  if (!motorista.placa) {
    await reply(MSG.semLocacaoAtiva());
    return;
  }
  setEstado(jid, ESTADOS.AGUARD_PROBLEMA);
  await reply(MSG.pedirDescricaoProblema(motorista.placa));
}

async function handleSituacao(jid, motorista, reply) {
  try {
    const historico = await ApiService.buscarHistoricoPagamentos(motorista.id);
    await reply(
      MSG.situacao({
        nome: motorista.nome,
        placa: motorista.placa,
        modelo: motorista.veiculo_modelo || '',
        plano: motorista.tipo_plano,
        proximo_vencimento: motorista.proximo_vencimento,
        status: motorista.locacao_status,
        historico,
      }),
    );
  } catch {
    await reply('❌ Erro ao buscar sua situação. Tente novamente.');
  }
}

async function handleSuporte(jid, motorista, reply, sock) {
  setEstado(jid, ESTADOS.SUPORTE);
  await reply(MSG.redirecionandoSuporte());

  // Avisa dono que motorista entrou em suporte
  const owner = `${OWNER_NUMBER}@s.whatsapp.net`;
  await sock.sendMessage(owner, {
    text: `👨‍💼 *Solicitação de Suporte*\n\n${motorista.nome} (${motorista.whatsapp}) solicitou atendimento humano.\n\nAs próximas mensagens dele serão encaminhadas aqui.`,
  });
}

module.exports = { handleMessage };
