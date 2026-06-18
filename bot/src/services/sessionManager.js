/**
 * Gerenciador de estado de conversa por usuário.
 * Armazena em memória (reinicia com o processo).
 * Para produção, pode ser migrado para Redis facilmente.
 */

const sessions = new Map();

// Estados possíveis do fluxo
const ESTADOS = {
  MENU_PRINCIPAL:    'menu_principal',
  AGUARD_PROBLEMA:   'aguardando_descricao_problema',
  AGUARD_FOTO:       'aguardando_foto_problema',
  SUPORTE:           'suporte_humano',
};

function getSession(jid) {
  if (!sessions.has(jid)) {
    sessions.set(jid, {
      estado: ESTADOS.MENU_PRINCIPAL,
      motorista: null,    // dados do motorista identificado
      dadosTemp: {},      // dados temporários do fluxo em curso
      ultimaAtividade: Date.now(),
    });
  }
  return sessions.get(jid);
}

function setEstado(jid, estado, dadosTemp = {}) {
  const session = getSession(jid);
  session.estado = estado;
  session.dadosTemp = { ...session.dadosTemp, ...dadosTemp };
  session.ultimaAtividade = Date.now();
}

function setMotorista(jid, motorista) {
  const session = getSession(jid);
  session.motorista = motorista;
}

function resetSession(jid) {
  sessions.set(jid, {
    estado: ESTADOS.MENU_PRINCIPAL,
    motorista: null,
    dadosTemp: {},
    ultimaAtividade: Date.now(),
  });
}

// Limpa sessões inativas há mais de 30 minutos
setInterval(() => {
  const TIMEOUT = 30 * 60 * 1000;
  const agora = Date.now();
  for (const [jid, session] of sessions.entries()) {
    if (agora - session.ultimaAtividade > TIMEOUT) {
      sessions.delete(jid);
    }
  }
}, 10 * 60 * 1000);

module.exports = { getSession, setEstado, setMotorista, resetSession, ESTADOS };
