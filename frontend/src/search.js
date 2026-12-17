export function normalizeSearch(value) {
  return value
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .toLocaleLowerCase('pt-BR');
}

export function entityCommands(sources, term) {
  if (!sources || term.length < 2) return [];
  const match = (value) => term.split(/\s+/).every((word) => normalizeSearch(value).includes(word));
  const vehicles = (sources.vehicles ?? [])
    .filter(({ marca, modelo, placa }) => match(`${marca} ${modelo} ${placa}`))
    .slice(0, 15)
    .map(({ id, marca, modelo, placa }) => ({
      id: 'vehicle-' + id,
      label: marca + ' ' + modelo,
      description: placa,
      group: 'Veículos',
      to: '/veiculos/' + id,
    }));
  const used = new Set();
  const drivers = [];
  for (const { id, nome } of sources.drivers ?? []) {
    if (used.has(id) || !match(nome)) continue;
    used.add(id);
    drivers.push({ id: 'driver-' + id, label: nome, group: 'Motoristas', to: '/motoristas/' + id });
    if (drivers.length === 15) break;
  }
  return [...vehicles, ...drivers];
}
