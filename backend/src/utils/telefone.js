/**
 * Normalização de WhatsApp brasileiro.
 * Cobre DDI 55, 9º dígito e sufixo de aparelho do Baileys (numero:device@s.whatsapp.net).
 */

function soDigitosUsuario(valor) {
  if (valor === undefined || valor === null) return '';
  const user = String(valor).trim().split('@')[0].split(':')[0];
  return user.replace(/\D/g, '');
}

function ehIdentificadorInvalido(valor) {
  const raw = String(valor || '');
  if (
    raw.includes('@newsletter') ||
    raw.includes('@g.us') ||
    raw.includes('@broadcast') ||
    raw.includes('@lid')
  ) {
    return true;
  }
  const digits = soDigitosUsuario(raw);
  return digits.startsWith('120363') && digits.length >= 15;
}

function variantesNumeroWhatsapp(valor) {
  if (ehIdentificadorInvalido(valor)) return [];

  const digits = soDigitosUsuario(valor);
  if (digits.length < 10 || digits.length > 15) return [];

  const set = new Set();
  const add = (n) => {
    if (n && n.length >= 10 && n.length <= 15) set.add(n);
  };

  add(digits);

  let local = digits;
  if (local.startsWith('55') && local.length >= 12) {
    local = local.slice(2);
  }
  add(local);
  add(`55${local}`);

  // Celular com 9º dígito (DDD + 9 + 8) ↔ formato antigo (DDD + 8)
  if (local.length === 11 && local[2] === '9') {
    const semNove = local.slice(0, 2) + local.slice(3);
    add(semNove);
    add(`55${semNove}`);
  } else if (local.length === 10) {
    const comNove = local.slice(0, 2) + '9' + local.slice(2);
    add(comNove);
    add(`55${comNove}`);
  }

  return [...set];
}

function numerosCompativeis(a, b) {
  const esquerda = variantesNumeroWhatsapp(a);
  if (!esquerda.length) return false;
  const direita = new Set(variantesNumeroWhatsapp(b));
  return esquerda.some((n) => direita.has(n));
}

function normalizarParaCadastro(valor) {
  const variantes = variantesNumeroWhatsapp(valor);
  if (!variantes.length) return soDigitosUsuario(valor);

  const comDdiENove = variantes.find((n) => n.length === 13 && n.startsWith('55') && n[4] === '9');
  if (comDdiENove) return comDdiENove;

  const comDdi = variantes.find((n) => n.startsWith('55') && n.length >= 12);
  return comDdi || variantes[0];
}

module.exports = {
  soDigitosUsuario,
  variantesNumeroWhatsapp,
  numerosCompativeis,
  normalizarParaCadastro,
};
