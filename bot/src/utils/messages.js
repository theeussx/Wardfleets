const dayjs = require('dayjs');

const fmt = {
  data: (d) => dayjs(d).format('DD/MM/YYYY'),
  valor: (v) => 'R$ ' + parseFloat(v).toFixed(2).replace('.', ','),
  metodo: (m) =>
    ({ pix: 'Pix', credit_card: 'Cartao de Credito', account_money: 'Saldo MP' })[m] || m,
};

module.exports = {
  fmt,

  menuPrincipal: (nome) =>
    `Ola, *${nome}*! Bem-vindo(a) ao painel Wardizitto Fleets\n\n` +
    `Escolha uma opcao:\n\n` +
    `1 - Pagar Aluguel\n` +
    `2 - Informar Problema Mecanico\n` +
    `3 - Minha Situacao\n` +
    `4 - Falar com Suporte\n\n` +
    `_Digite o numero da opcao._`,

  semCadastro: (telefone) =>
    `Numero nao cadastrado no sistema.\n` +
    (telefone ? `WhatsApp identificado: *${telefone}*\n` : '') +
    `Cadastre este numero no painel (com DDD) ou fale com o suporte.`,

  aguardandoDescricao: (placa) =>
    `Abertura de chamado - Veiculo *${placa}*\n\n` +
    `Descreva o problema com detalhes.\n` +
    `Voce tambem pode enviar fotos ou videos.\n\n` +
    `_Digite 0 para cancelar._`,

  chamadoAberto: (placa, id) =>
    `Chamado *#${id}* aberto!\n\n` +
    `Veiculo: ${placa}\n` +
    `Status: Em analise\n\n` +
    `O gestor sera notificado em breve.`,

  linkPagamento: (dados) =>
    `Link de Pagamento\n\n` +
    `Valor: *${fmt.valor(dados.valor)}*\n` +
    `Plano: *${dados.tipo_plano === 'semanal' ? 'Semanal' : 'Mensal'}*\n` +
    `Veiculo: *${dados.placa}*\n\n` +
    `Clique para pagar:\n${dados.checkout_url}\n\n` +
    `_Link valido por 3 dias._`,

  semLocacao: () =>
    `Voce nao possui locacao ativa no momento.\n` + `Entre em contato com o suporte.`,

  situacao: (motorista, locacao, historico) => {
    const dias = dayjs(locacao.proximo_vencimento).diff(dayjs(), 'day');
    const statusTxt =
      dias < 0
        ? `VENCIDO ha ${Math.abs(dias)} dia(s)`
        : dias === 0
          ? 'VENCE HOJE'
          : `Vence em ${dias} dia(s)`;

    const hist =
      historico
        .slice(0, 3)
        .map(
          (p) =>
            `  ${fmt.data(p.data_pagamento || p.data_criacao)} - ${fmt.valor(p.valor)} - ${
              p.status === 'aprovado' ? 'Pago' : p.status === 'pendente' ? 'Pendente' : 'Rejeitado'
            }`,
        )
        .join('\n') || '  Nenhum pagamento.';

    return (
      `Situacao: *${motorista.nome}*\n\n` +
      `Veiculo: ${locacao.marca} ${locacao.modelo} (${locacao.placa})\n` +
      `Plano: ${locacao.tipo_plano}\n` +
      `Vencimento: ${fmt.data(locacao.proximo_vencimento)} - *${statusTxt}*\n\n` +
      `Ultimos pagamentos:\n${hist}\n\n` +
      `_Digite 1 para pagar ou 0 para voltar._`
    );
  },

  pagamentoConfirmado: (dados) =>
    `Pagamento Confirmado!\n\n` +
    `Valor: *${fmt.valor(dados.valor)}*\n` +
    `Metodo: ${fmt.metodo(dados.metodo)}\n` +
    `Proximo vencimento: *${fmt.data(dados.proximo_vencimento)}*\n\n` +
    `Obrigado pela pontualidade!`,

  manutencaoConcluida: (placa, modelo) =>
    `Seu veiculo esta pronto!\n\n` +
    `*${modelo} (${placa})* disponivel para retirada.\n` +
    `Entre em contato com o suporte.`,

  lembrete24h: (l) =>
    `Lembrete: seu aluguel do *${l.modelo} (${l.placa})* vence *amanha*, ${fmt.data(l.proximo_vencimento)}.\n` +
    `Digite 1 para pagar agora.`,

  lembreteHoje: (l) =>
    `VENCE HOJE - Aluguel do *${l.modelo} (${l.placa})*\n\n` +
    `Valor: *${fmt.valor(l.tipo_plano === 'semanal' ? l.valor_semanal : l.valor_mensal)}*\n\n` +
    `Digite 1 para gerar o link de pagamento.`,

  avisoInadimplencia: (l) =>
    `Aviso de inadimplencia\n\n` +
    `O aluguel do veiculo *${l.modelo} (${l.placa})* esta vencido desde *${fmt.data(l.proximo_vencimento)}*.\n` +
    `Acesse o link de pagamento enviado ou fale com o suporte.`,

  suporte: (owner) =>
    `Falar com Suporte\n\nhttps://wa.me/${owner}\n\n` + `_Atendimento: seg-sab, 8h-18h._`,

  erroPadrao: () => `Ocorreu um erro. Tente novamente ou contate o suporte.`,
};
