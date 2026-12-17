import { numericValue } from '../formatters.js';

export const revenuePeriods = [3, 6, 12];

export function revenueWindow(history, months, now = new Date()) {
  if (history === null) return null;
  const totals = new Map(history.map(({ mes, total }) => [mes, numericValue(total)]));
  return Array.from({ length: months }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - months + index + 1, 1);
    const mes = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    return { mes, total: totals.get(mes) ?? null };
  });
}

export function revenueChange(series) {
  if (!series || series.length < 3) return null;
  // The last month is still in progress. Compare the two preceding calendar months.
  const [prior, recent] = series.slice(-3, -1);
  if (recent.total === null || prior.total === null || prior.total === 0) {
    return null;
  }
  return { month: recent.mes, change: (recent.total - prior.total) / prior.total };
}

export function fleetMetrics(data) {
  const total = numericValue(data?.total);
  // SQL SUM returns null for an empty fleet.
  const count = (field) => (total === 0 ? 0 : numericValue(data?.[field]));
  const states = [
    { label: 'Disponíveis', count: count('disponiveis'), tone: 'success' },
    { label: 'Alugados', count: count('alugados'), tone: 'info' },
    { label: 'Em manutenção', count: count('em_manutencao'), tone: 'warning' },
    { label: 'Reservados', count: count('reservados'), tone: 'neutral' },
  ];
  const complete = total !== null && states.every(({ count }) => count !== null);
  const other = complete ? total - states.reduce((sum, { count }) => sum + count, 0) : null;
  if (other > 0) states.push({ label: 'Outros estados', count: other, tone: 'unknown' });
  const available = states[0].count;
  return {
    total,
    states,
    available,
    unavailable: total === null || available === null ? null : total - available,
    availability: total > 0 && available !== null ? Math.round((100 * available) / total) : null,
  };
}

export function dashboardActivity(payments, maintenance) {
  const transactions = (payments ?? []).map((row) => ({
    key: `pagamento-${row.id}`,
    kind: 'Pagamento',
    name: row.motorista_nome,
    date: row.data_pagamento ?? row.data_criacao,
    status: row.status,
    plate: row.placa,
    path: `/pagamentos?registro=${row.id}`,
  }));
  const work = (maintenance ?? []).map((row) => ({
    key: `manutencao-${row.id}`,
    kind: 'Manutenção',
    name: `${row.marca} ${row.modelo}`,
    date: row.data_conclusao ?? row.data_criacao,
    status: row.status,
    plate: row.placa,
    path: `/manutencoes?registro=${row.id}`,
  }));
  return [...transactions, ...work]
    .filter(({ date }) => date && Number.isFinite(new Date(date.replace(' ', 'T')).getTime()))
    .sort((a, b) => new Date(b.date.replace(' ', 'T')) - new Date(a.date.replace(' ', 'T')))
    .slice(0, 5);
}
