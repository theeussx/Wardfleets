import { useEffect, useState } from 'react';
import { Car, Plus, Users, Wrench } from 'lucide-react';
import { CommandPalette } from './arc/command-palette/command-palette.tsx';
import { Modal } from './ui/index.jsx';
import api from '../services/api.js';
import { entityCommands, normalizeSearch } from '../search.js';

const actions = [
  { id: 'new-vehicle', label: 'Cadastrar veículo', to: '/veiculos?novo=1', icon: Plus },
  { id: 'new-driver', label: 'Cadastrar motorista', to: '/motoristas?novo=1', icon: Plus },
  { id: 'new-rental', label: 'Criar locação', to: '/locacoes?novo=1', icon: Plus },
  { id: 'new-maintenance', label: 'Abrir chamado', to: '/manutencoes?novo=1', icon: Wrench },
];

export default function GlobalSearch({ navigation, recent, onSelect, onClose }) {
  const [sources, setSources] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    Promise.allSettled([api.getVeiculos(), api.getMotoristas()]).then(([vehicles, drivers]) => {
      if (!active) return;
      setSources({
        vehicles: vehicles.status === 'fulfilled' ? vehicles.value : null,
        drivers: drivers.status === 'fulfilled' ? drivers.value : null,
      });
    });
    return () => {
      active = false;
    };
  }, []);

  const term = normalizeSearch(query).trim();
  const entities = entityCommands(sources, term);
  const base = [
    ...navigation.map((entry) => ({ ...entry, id: entry.to, group: 'Páginas' })),
    ...actions.map((entry) => ({ ...entry, group: 'Ações rápidas' })),
  ];
  const known = new Map(base.map((entry) => [entry.id, entry]));
  const recentCommands = recent.map((id) => known.get(id)).filter(Boolean);
  const commands = [
    ...(!term ? recentCommands.map((entry) => ({ ...entry, group: 'Recentes' })) : []),
    ...base.filter((entry) => term || !recent.includes(entry.id)),
    ...entities.map((entry) => ({ ...entry, icon: entry.group === 'Veículos' ? Car : Users })),
  ];
  const items = commands.map(({ icon: Icon, ...entry }) => ({
    ...entry,
    icon: <Icon size={16} aria-hidden="true" />,
  }));
  const destinations = new Map(commands.map(({ id, to }) => [id, to]));
  const pending = term.length >= 2 && !sources;
  const partial = sources && (!sources.vehicles || !sources.drivers);

  return (
    <Modal
      title="Pesquisa global"
      onClose={onClose}
      width={620}
      hideHeader
      className="palette-dialog"
    >
      <CommandPalette
        items={items}
        label="Pesquisar páginas, veículos e motoristas"
        placeholder="Buscar página, ação, placa ou motorista"
        onQueryChange={setQuery}
        pending={pending}
        onSelect={({ id }) => onSelect(destinations.get(id), known.has(id) ? id : null)}
        onClose={onClose}
      />
      {partial && (
        <p className="palette-status" role="status">
          Alguns registros estão indisponíveis. Reabra a pesquisa para tentar novamente.
        </p>
      )}
    </Modal>
  );
}
