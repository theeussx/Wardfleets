const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const CPF_RE = /^\d{11}$/;
const CNH_RE = /^\d{9}$/;
const PLATE_RE = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;

function text(value, field, { min = 1, max = 255 } = {}) {
  if (typeof value !== 'string') throw new Error(`${field} deve ser texto.`);
  const valueTrimmed = value.trim();
  if (valueTrimmed.length < min || valueTrimmed.length > max) {
    throw new Error(`${field} deve ter entre ${min} e ${max} caracteres.`);
  }
  return valueTrimmed;
}

function optionalText(value, field, max = 255) {
  if (value === undefined || value === null || value === '') return null;
  return text(value, field, { max });
}

function positiveMoney(value, field) {
  const number = Number(value);
  if (!Number.isFinite(number) || number <= 0 || number > 99999999.99) {
    throw new Error(`${field} deve ser um valor positivo válido.`);
  }
  return Math.round(number * 100) / 100;
}

function nonNegativeNumber(value, field, max = 999999999) {
  const number = Number(value);
  if (!Number.isInteger(number) || number < 0 || number > max) {
    throw new Error(`${field} deve ser um número inteiro não negativo.`);
  }
  return number;
}

function id(value, field = 'ID') {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) throw new Error(`${field} inválido.`);
  return number;
}

function date(value, field) {
  if (typeof value !== 'string' || !DATE_RE.test(value)) throw new Error(`${field} inválida.`);
  const parsed = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0, 10) !== value) {
    throw new Error(`${field} inválida.`);
  }
  return value;
}

function cpf(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!CPF_RE.test(digits) || /^([0-9])\1+$/.test(digits)) throw new Error('CPF inválido.');
  let sum = 0;
  for (let i = 0; i < 9; i += 1) sum += Number(digits[i]) * (10 - i);
  let digit = (sum * 10) % 11;
  if (digit === 10) digit = 0;
  if (digit !== Number(digits[9])) throw new Error('CPF inválido.');
  sum = 0;
  for (let i = 0; i < 10; i += 1) sum += Number(digits[i]) * (11 - i);
  digit = (sum * 10) % 11;
  if (digit === 10) digit = 0;
  if (digit !== Number(digits[10])) throw new Error('CPF inválido.');
  return digits;
}

function cnh(value) {
  const digits = String(value || '').replace(/\D/g, '');
  if (!CNH_RE.test(digits)) throw new Error('CNH inválida.');
  return digits;
}

function plate(value) {
  const normalized = String(value || '')
    .replace(/[^A-Za-z0-9]/g, '')
    .toUpperCase();
  if (!PLATE_RE.test(normalized)) throw new Error('Placa inválida.');
  return normalized;
}

function enumValue(value, field, allowed) {
  if (!allowed.includes(value)) throw new Error(`${field} inválido.`);
  return value;
}

function rejectUnknown(body, allowed) {
  const unknown = Object.keys(body || {}).filter((key) => !allowed.includes(key));
  if (unknown.length) throw new Error(`Campos não permitidos: ${unknown.join(', ')}.`);
}

module.exports = {
  text,
  optionalText,
  positiveMoney,
  nonNegativeNumber,
  id,
  date,
  cpf,
  cnh,
  plate,
  enumValue,
  rejectUnknown,
  EMAIL_RE,
};
