import assert from 'node:assert/strict';
import test from 'node:test';
import { entityCommands, normalizeSearch } from '../src/search.js';

const sources = {
  vehicles: [{ id: 10, marca: 'Fiat', modelo: 'Argo', placa: 'ABC1D23' }],
  drivers: [
    { id: 4, nome: 'João Silva', cpf: '000' },
    { id: 4, nome: 'João Silva' },
  ],
};

test('global search finds a driver without accents and excludes sensitive fields', () => {
  const match = entityCommands(sources, normalizeSearch('Joao Silva'));
  assert.deepEqual(match, [
    { id: 'driver-4', label: 'João Silva', group: 'Motoristas', to: '/motoristas/4' },
  ]);
  assert.deepEqual(entityCommands(sources, '000'), []);
});

test('global search finds a plate and can work with one unavailable source', () => {
  const match = entityCommands({ ...sources, drivers: null }, 'abc1d23');
  assert.equal(match[0].to, '/veiculos/10');
  assert.deepEqual(entityCommands(sources, 'a'), []);
  assert.deepEqual(entityCommands(null, 'fiat'), []);
});
