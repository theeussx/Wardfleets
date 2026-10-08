const api = require('../services/apiService');
const msg = require('../utils/messages');

// Sessões em memória: { jid: { step, data } }
const sessoes = new Map();

// Limpa sessão após 10 minutos de inatividade
function criarSessao(jid) {
  if (sessoes.has(jid)) clearTimeout(sessoes.get(jid)?._timeout);
  const timeout = setTimeout(() => sessoes.delete(jid), 10 * 60 * 1000);
  return { step: 'menu', data: {}, _timeout: timeout };
}

function atualizarSessao(jid, update) {
  const atual = sessoes.get(jid) || criarSessao(jid);
  clearTimeout(atual._timeout);
  const timeout = setTimeout(() => sessoes.delete(jid), 10 * 60 * 1000);
  const nova = { ...atual, ...update, _timeout: timeout };
  sessoes.set(jid, nova);
  return nova;
}

async function handleMessage(sock, jid, texto, telefone) {
  const input = texto.trim().toLowerCase();
  const numeroBusca = telefone || jid;

  // ── Busca motorista cadastrado ────────────────────────────
  let motorista;
  try {
    motorista = await api.buscarMotoristaPorWhatsapp(numeroBusca);
  } catch (err) {
    await sock.sendMessage(jid, { text: msg.erroPadrao() });
    return;
  }

  if (!motorista) {
    console.log(`[Bot] Motorista nao encontrado para ${numeroBusca}`);
    await sock.sendMessage(jid, { text: msg.semCadastro(numeroBusca) });
    return;
  }

  const sessao = sessoes.get(jid) || criarSessao(jid);

  // ── Comando "0" volta ao menu em qualquer step ────────────
  if (input === '0' || input === 'menu' || input === 'oi' || input === 'olá') {
    atualizarSessao(jid, { step: 'menu', data: {} });
    await sock.sendMessage(jid, { text: msg.menuPrincipal(motorista.nome) });
    return;
  }

  // ── Máquina de estados ────────────────────────────────────
  switch (sessao.step) {
    // ── MENU PRINCIPAL ──────────────────────────────────────
    case 'menu': {
      switch (input) {
        case '1':
          await handlePagarAluguel(sock, jid, motorista);
          break;
        case '2':
          await handleInformarProblema(sock, jid, motorista);
          break;
        case '3':
          await handleMinhaSituacao(sock, jid, motorista);
          break;
        case '4':
          await sock.sendMessage(jid, {
            text: msg.suporte(process.env.OWNER_WHATSAPP || process.env.OWNER_NUMBER),
          });
          break;
        default:
          await sock.sendMessage(jid, { text: msg.menuPrincipal(motorista.nome) });
      }
      break;
    }

    // ── PAGAR — sub-menu após ver situação ──────────────────
    case 'aguardando_pagamento': {
      if (input === '1') {
        await handlePagarAluguel(sock, jid, motorista);
      } else {
        atualizarSessao(jid, { step: 'menu' });
        await sock.sendMessage(jid, { text: msg.menuPrincipal(motorista.nome) });
      }
      break;
    }

    // ── MANUTENÇÃO — aguardando descrição ───────────────────
    case 'aguardando_descricao_problema': {
      if (input.length < 10) {
        await sock.sendMessage(jid, {
          text: 'Por favor, descreva o problema com mais detalhes (mínimo 10 caracteres).',
        });
        return;
      }
      try {
        const { id_veiculo } = sessao.data;
        const chamado = await api.abrirChamadoManutencao(id_veiculo, texto);
        atualizarSessao(jid, { step: 'menu', data: {} });
        await sock.sendMessage(jid, {
          text: msg.chamadoAberto(sessao.data.placa, chamado.id),
        });
      } catch (err) {
        await sock.sendMessage(jid, { text: msg.erroPadrao() });
      }
      break;
    }

    default:
      atualizarSessao(jid, { step: 'menu', data: {} });
      await sock.sendMessage(jid, { text: msg.menuPrincipal(motorista.nome) });
  }
}

// ── Handlers de cada opção ────────────────────────────────────

async function handlePagarAluguel(sock, jid, motorista) {
  try {
    const locacao = await api.buscarLocacaoAtiva(motorista.id);
    if (!locacao) {
      await sock.sendMessage(jid, { text: msg.semLocacao() });
      return;
    }

    await sock.sendMessage(jid, { text: '⏳ Gerando link, aguarde...' });
    const linkData = await api.gerarLinkPagamento(locacao.id);

    await sock.sendMessage(jid, {
      text: msg.linkPagamento({
        valor: locacao.tipo_plano === 'semanal' ? locacao.valor_semanal : locacao.valor_mensal,
        tipo_plano: locacao.tipo_plano,
        placa: locacao.placa,
        checkout_url: linkData.checkout_url,
      }),
    });

    atualizarSessao(jid, { step: 'menu', data: {} });
  } catch (err) {
    await sock.sendMessage(jid, { text: msg.erroPadrao() });
  }
}

async function handleInformarProblema(sock, jid, motorista) {
  try {
    const locacao = await api.buscarLocacaoAtiva(motorista.id);
    if (!locacao) {
      await sock.sendMessage(jid, { text: msg.semLocacao() });
      return;
    }

    atualizarSessao(jid, {
      step: 'aguardando_descricao_problema',
      data: { id_veiculo: locacao.id_veiculo, placa: locacao.placa },
    });

    await sock.sendMessage(jid, {
      text: msg.aguardandoDescricao(locacao.placa),
    });
  } catch (err) {
    await sock.sendMessage(jid, { text: msg.erroPadrao() });
  }
}

async function handleMinhaSituacao(sock, jid, motorista) {
  try {
    const [locacao, historico] = await Promise.all([
      api.buscarLocacaoAtiva(motorista.id),
      api.buscarHistoricoPagamentos(motorista.id),
    ]);

    if (!locacao) {
      await sock.sendMessage(jid, { text: msg.semLocacao() });
      return;
    }

    atualizarSessao(jid, { step: 'aguardando_pagamento', data: { id_locacao: locacao.id } });
    await sock.sendMessage(jid, { text: msg.situacao(motorista, locacao, historico) });
  } catch (err) {
    await sock.sendMessage(jid, { text: msg.erroPadrao() });
  }
}

module.exports = { handleMessage };
