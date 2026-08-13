/**
 * Identifica e normaliza JIDs do WhatsApp (Baileys).
 * Ignora canais, grupos e status; resolve LID para o número real quando possível.
 */

const SUFIXOS_IGNORAR = ['@newsletter', '@g.us', '@broadcast'];

function deveIgnorarJid(jid) {
  if (!jid || typeof jid !== 'string') return true;
  if (jid === 'status@broadcast') return true;
  return SUFIXOS_IGNORAR.some((sufixo) => jid.endsWith(sufixo));
}

function ehJidTelefone(valor) {
  if (!valor || typeof valor !== 'string') return false;
  return valor.endsWith('@s.whatsapp.net') || valor.endsWith('@c.us');
}

function ehJidLid(valor) {
  return typeof valor === 'string' && valor.endsWith('@lid');
}

/**
 * Extrai dígitos de um telefone/JID. Recusa newsletter, grupo e LID.
 * Aceita 10–15 dígitos (com ou sem DDI 55).
 */
function extrairDigitosTelefone(valor) {
  if (!valor) return null;
  const str = String(valor);
  if (deveIgnorarJid(str) || ehJidLid(str)) return null;

  const digits = str.replace(/\D/g, '');
  if (digits.length < 10 || digits.length > 15) return null;
  // IDs de canal costumam começar com 120363 e ter 15+ dígitos
  if (digits.startsWith('120363') && digits.length >= 15) return null;
  return digits;
}

function resolverLidParaPn(sock, lidJid) {
  if (!sock || !lidJid) return null;

  try {
    const mapping = sock.signalRepository?.lidMapping;
    if (!mapping) return null;

    const tentativas = [
      () => mapping.getPNForLID?.(lidJid),
      () => mapping.getPNForLID?.(lidJid.split('@')[0]),
      () => mapping.lidToPn?.get?.(lidJid),
      () => mapping.lidToPn?.get?.(lidJid.split('@')[0]),
    ];

    for (const fn of tentativas) {
      const pn = fn();
      const digits = extrairDigitosTelefone(pn);
      if (digits) return digits;
    }
  } catch (_) {
    // mapeamento LID é best-effort
  }

  return null;
}

/**
 * Devolve o JID para responder e o telefone cadastrável do motorista.
 */
function identificarRemetente(msg, sock) {
  const remoteJid = msg?.key?.remoteJid || '';
  if (deveIgnorarJid(remoteJid)) {
    return { jid: remoteJid, telefone: null, ignorar: true };
  }

  const candidatos = [
    msg.key?.remoteJidAlt,
    msg.key?.senderPn,
    msg.key?.participantAlt,
    msg.key?.participantPn,
    ehJidTelefone(remoteJid) ? remoteJid : null,
  ];

  for (const candidato of candidatos) {
    const telefone = extrairDigitosTelefone(candidato);
    if (telefone) {
      return { jid: remoteJid, telefone, ignorar: false };
    }
  }

  if (ehJidLid(remoteJid)) {
    const telefone = resolverLidParaPn(sock, remoteJid);
    if (telefone) {
      return { jid: remoteJid, telefone, ignorar: false };
    }
  }

  return { jid: remoteJid, telefone: null, ignorar: false };
}

module.exports = {
  deveIgnorarJid,
  extrairDigitosTelefone,
  identificarRemetente,
};
