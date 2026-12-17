import assert from 'node:assert/strict';
import test from 'node:test';
import { formatCurrency } from '../src/formatters.js';
import {
  dashboardActivity,
  fleetMetrics,
  revenueChange,
  revenueWindow,
} from '../src/pages/dashboard-data.js';

test('the monthly window keeps zero receipts and gaps distinct across years', () => {
  const history = [
    { mes: '2025-12', total: '0' },
    { mes: '2026-02', total: '155.25' },
  ];
  const now = new Date(2026, 1, 20);
  assert.deepEqual(revenueWindow(history, 3, now), [
    { mes: '2025-12', total: 0 },
    { mes: '2026-01', total: null },
    { mes: '2026-02', total: 155.25 },
  ]);
  assert.equal(revenueWindow(null, 3, now), null);
});

test('currency distinguishes a zero amount from an absent or invalid amount', () => {
  assert.equal(formatCurrency(null), 'Indisponível');
  assert.equal(formatCurrency(''), 'Indisponível');
  assert.equal(formatCurrency('0'), formatCurrency(0));
  assert.match(formatCurrency(0), /0,00$/);
});

test('the monthly comparison excludes the current month and avoids a missing or zero baseline', () => {
  const series = [
    { mes: '2025-12', total: 80 },
    { mes: '2026-01', total: 100 },
    { mes: '2026-02', total: 0 },
  ];
  assert.deepEqual(revenueChange(series), { month: '2026-01', change: 0.25 });
  assert.equal(revenueChange([{ ...series[0], total: 0 }, ...series.slice(1)]), null);
});

test('fleet metrics distinguish unavailable data, empty fleet, and reserved vehicles', () => {
  assert.equal(fleetMetrics(null).total, null);
  assert.equal(fleetMetrics({ total: 0, disponiveis: null }).available, 0);
  const fleet = fleetMetrics({
    total: '8',
    disponiveis: '3',
    alugados: '2',
    em_manutencao: '1',
    reservados: '1',
  });
  assert.equal(fleet.unavailable, 5);
  assert.equal(fleet.availability, 38);
  assert.equal(fleet.states.at(-1).count, 1);
});

test('recent activity mixes sources by recorded date and keeps exact record links', () => {
  const payments = [
    { id: 9, motorista_nome: 'Ana', data_criacao: '2026-02-18 13:27:00', status: 'pendente' },
    { id: 8, motorista_nome: 'Rui', data_criacao: '2026-02-01 08:03:00', status: 'aprovado' },
  ];
  const maintenance = [
    { id: 6, marca: 'Ford', modelo: 'Ka', data_criacao: '2026-02-19 08:03:00', status: 'pendente' },
  ];
  assert.deepEqual(
    dashboardActivity(payments, maintenance).map(({ path }) => path),
    ['/manutencoes?registro=6', '/pagamentos?registro=9', '/pagamentos?registro=8'],
  );
  assert.equal(dashboardActivity(payments, null).length, 2);
});
