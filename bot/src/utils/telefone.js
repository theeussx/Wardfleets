/**
 * Extração do número real a partir de JID/LID do WhatsApp (Baileys).
 */

function soDigitosUsuario(valor) {
  if (valor === undefined || valor === null) return '';
  const user = String(valor).trim().split('@')[0].split(':')[0];
  return user.replace(/\D/g, '');
}

function ehJidIgnorado(jid) {
  if (!jid || typeof jid !== 'string') return true;
  if (jid === 'status@broadcast') return true;
  return jid.endsWith('@newsletter') || jid.endsWith('@g.us') || jid.endsWith('@broadcast');
}

function ehJidTelefone(valor) {
  return (
    typeof valor === 'string' && (valor.endsWith('@s.whatsapp.net') || valor.endsWith('@c.us'))
  );
}

function ehJidLid(valor) {
  return typeof valor === 'string' && valor.endsWith('@lid');
}

function extrairDigitosTelefone(valor) {
  if (!valor) return null;
  const str = String(valor);
  if (ehJidIgnorado(str) || ehJidLid(str)) return null;

  const digits = soDigitosUsuario(str);
  if (digits.length < 10 || digits.length > 13) return null;
  if (digits.startsWith('120363') && digits.length >= 15) return null;
  return digits;
}

function valorMapeamento(mapping, lidJid) {
  if (!mapping || !lidJid) return null;
  const chave = lidJid.split('@')[0];
  const tentativas = [
    () => mapping.getPNForLID?.(lidJid),
    () => mapping.getPNForLID?.(chave),
    () => mapping.getPNForLID?.(`${chave}@lid`),
    () => mapping.lidToPn?.get?.(lidJid),
    () => mapping.lidToPn?.get?.(chave),
    () =>
      mapping.pnToLid &&
      [...(mapping.pnToLid.entries?.() || [])].find(([, lid]) => String(lid).includes(chave))?.[0],
  ];

  for (const fn of tentativas) {
    try {
      const pn = fn();
      const digits = extrairDigitosTelefone(pn);
      if (digits) return digits;
    } catch (_) {
      // best-effort
    }
  }
  return null;
}

function identificarRemetente(msg, sock) {
  const remoteJid = msg?.key?.remoteJid || '';
  if (ehJidIgnorado(remoteJid)) {
    return { jid: remoteJid, telefone: null, ignorar: true };
  }

  const candidatos = [
    msg.key?.remoteJidAlt,
    msg.key?.senderPn,
    msg.key?.sender_pn,
    msg.key?.participantAlt,
    msg.key?.participantPn,
    msg.key?.participant_pn,
    ehJidTelefone(remoteJid) ? remoteJid : null,
  ];

  for (const candidato of candidatos) {
    const telefone = extrairDigitosTelefone(candidato);
    if (telefone) {
      return { jid: remoteJid, telefone, ignorar: false };
    }
  }

  if (ehJidLid(remoteJid) && sock) {
    const mapping = sock.signalRepository?.lidMapping;
    const telefone = valorMapeamento(mapping, remoteJid);
    if (telefone) {
      return { jid: remoteJid, telefone, ignorar: false };
    }
  }

  return { jid: remoteJid, telefone: null, ignorar: false };
}

module.exports = {
  soDigitosUsuario,
  extrairDigitosTelefone,
  identificarRemetente,
  ehJidIgnorado,
};
