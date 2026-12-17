const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

export function numericValue(value) {
  if (typeof value !== 'number' && (typeof value !== 'string' || !value.trim())) return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function formatCurrency(value) {
  const amount = numericValue(value);
  return amount === null ? 'Indisponível' : currency.format(amount);
}
