import { formatCurrency, numericValue } from '../formatters.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { ArrowRight, Calendar, RefreshCw, AlertCircle, Wrench, CreditCard } from 'lucide-react';
import { Alert, Badge, Btn, EmptyState, Loading, PageHeader } from '../components/ui/index.jsx';
import api from '../services/api.js';
import {
  dashboardActivity,
  fleetMetrics,
  revenueChange,
  revenuePeriods,
  revenueWindow,
} from './dashboard-data.js';
import './Dashboard.css';

const integer = new Intl.NumberFormat('pt-BR');
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });
const percentChange = new Intl.NumberFormat('pt-BR', {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 1,
});
const month = new Intl.DateTimeFormat('pt-BR', { month: 'short' });
const monthYear = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' });
const date = new Intl.DateTimeFormat('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
const monthDate = (value) => new Date(value + '-15T12:00:00');
const monthLabel = (value) => month.format(monthDate(value)).replace('.', '');
const format = (value, formatter = integer) => {
  const number = numericValue(value);
  return number === null ? 'Indisponível' : formatter.format(number);
};

function PanelHeading({ id, title, description, children }) {
  return (
    <header className="dashboard-panel-heading">
      <div>
        <h2 id={id}>{title}</h2>
        {description && <p className="muted">{description}</p>}
      </div>
      {children}
    </header>
  );
}

function Overview({ fleet, finance, alerts }) {
  const metrics = [
    ['Veículos na frota', format(fleet.total), 'Total cadastrado'],
    [
      'Disponíveis',
      format(fleet.available),
      fleet.availability === null ? 'Disponibilidade da frota' : fleet.availability + '% da frota',
    ],
    [
      'Indisponíveis',
      format(fleet.unavailable),
      fleet.states[2].count === null
        ? 'Total em manutenção indisponível'
        : format(fleet.states[2].count) + ' em manutenção',
    ],
    ['Recebimentos', formatCurrency(finance?.total_recebido), 'Pagamentos criados neste mês'],
    ['Chamados não concluídos', format(alerts?.manutencoes_pendentes), 'Resumo de manutenções'],
  ];

  return (
    <dl className="overview-metrics" aria-label="Indicadores operacionais">
      {metrics.map(([label, value, detail]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd className="overview-value numeric">{value}</dd>
          <dd className="muted overview-detail">{detail}</dd>
        </div>
      ))}
    </dl>
  );
}

const TONE_COLORS = {
  success: '--wf-brand-primary',
  info: '--wf-info',
  warning: '--wf-warning',
  neutral: '--wf-fleet-reserved',
  unknown: '--wf-muted',
};

function Fleet({ fleet }) {
  let offset = 0;
  const slices = fleet.states
    .filter(({ count }) => count > 0)
    .map(({ count, tone }) => {
      const start = offset;
      offset += (100 * count) / fleet.total;
      return 'var(' + TONE_COLORS[tone] + ') ' + start + '% ' + offset + '%';
    });
  if (offset < 100) slices.push('var(--wf-surface-raised) ' + offset + '% 100%');

  return (
    <section className="dashboard-panel" aria-labelledby="fleet-title">
      <PanelHeading
        id="fleet-title"
        title="Estado da frota"
        description="Distribuição por situação atual"
      />
      {fleet.total === 0 ? (
        <EmptyState
          title="Nenhum veículo cadastrado"
          description="Os veículos cadastrados aparecem aqui."
        />
      ) : fleet.total === null ? (
        <p className="dashboard-message">A distribuição da frota está indisponível.</p>
      ) : (
        <>
          <div className="fleet-ring" style={{ '--fleet-slices': slices.join(', ') }}>
            <div>
              <strong>{fleet.total}</strong>
              <span>veículos</span>
            </div>
          </div>
          <dl className="fleet-legend">
            {fleet.states.map(({ label, count, tone }) => (
              <div key={label} style={{ '--fleet-color': 'var(' + TONE_COLORS[tone] + ')' }}>
                <dt>{label}</dt>
                <dd className="numeric">{format(count)}</dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <Link to="/veiculos" className="section-link">
        Ver veículos <ArrowRight size={15} aria-hidden="true" />
      </Link>
    </section>
  );
}

function Revenue({ summary, history }) {
  const [period, setPeriod] = useState(6);
  const selected = revenueWindow(history, period);
  const hasRevenue = selected?.some(({ total }) => total !== null);
  const comparison = revenueChange(selected);
  return (
    <section className="dashboard-panel revenue-panel" aria-labelledby="revenue-title">
      <PanelHeading
        id="revenue-title"
        title="Faturamento mensal"
        description="Pagamentos aprovados por mês de recebimento"
      >
        <div className="revenue-periods" role="group" aria-label="Período de faturamento">
          {revenuePeriods.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={value === period}
              aria-label={value + ' meses'}
              onClick={() => setPeriod(value)}
            >
              {value} m
            </button>
          ))}
        </div>
      </PanelHeading>
      <dl className="revenue-stats">
        <div>
          <dt>Recebido neste mês</dt>
          <dd>{formatCurrency(summary?.total_recebido)}</dd>
        </div>
        <div>
          <dt>Manutenções concluídas</dt>
          <dd>{formatCurrency(summary?.custo_manutencao)}</dd>
        </div>
        <div>
          <dt>Resultado após manutenções</dt>
          <dd className={summary?.lucro_liquido < 0 ? 'text-danger' : ''}>
            {formatCurrency(summary?.lucro_liquido)}
          </dd>
        </div>
      </dl>
      {history === null ? (
        <p className="dashboard-message">O histórico de faturamento está indisponível.</p>
      ) : hasRevenue ? (
        <>
          <p className="chart-key">Recebimentos (R$)</p>
          {comparison && (
            <p className="revenue-comparison">
              {percentChange.format(comparison.change)} em{' '}
              {monthYear.format(monthDate(comparison.month))} ante o mês anterior
            </p>
          )}
          <div className="revenue-chart" aria-hidden="true">
            <ResponsiveContainer width="100%" height={218}>
              <AreaChart data={selected} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
                <CartesianGrid
                  stroke="var(--wf-border-soft)"
                  vertical={false}
                  strokeDasharray="3 5"
                />
                <XAxis
                  dataKey="mes"
                  tickFormatter={monthLabel}
                  tick={{ fill: 'var(--wf-muted)', fontSize: 11 }}
                  axisLine={false}
                  tickLine={false}
                  minTickGap={8}
                />
                <YAxis
                  tickFormatter={(value) => compact.format(value)}
                  tick={{ fill: 'var(--wf-muted)', fontSize: 11 }}
                  width={46}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    background: 'var(--wf-surface-raised)',
                    borderColor: 'var(--wf-border)',
                  }}
                  labelStyle={{ color: 'var(--wf-text)' }}
                  labelFormatter={(value) => monthYear.format(monthDate(value))}
                  formatter={(value) => [formatCurrency(value), 'Recebimentos']}
                />
                <Area
                  type="monotone"
                  dataKey="total"
                  stroke="var(--wf-brand-primary)"
                  strokeWidth={2}
                  fill="var(--wf-brand-primary-dim)"
                  dot={{ r: 3 }}
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
          <details className="chart-values">
            <summary>Consultar valores por mês</summary>
            <dl>
              {selected.map(({ mes, total }) => (
                <div key={mes}>
                  <dt>{monthYear.format(monthDate(mes))}</dt>
                  <dd className="numeric">
                    {total === null ? 'Sem registro' : formatCurrency(total)}
                  </dd>
                </div>
              ))}
            </dl>
          </details>
        </>
      ) : (
        <EmptyState
          title="Sem recebimentos registrados no período"
          description="Os pagamentos aprovados aparecem no histórico mensal."
        />
      )}
    </section>
  );
}

function Priorities({ alerts }) {
  const items = [
    {
      title: 'Locações vencidas',
      value: numericValue(alerts?.inadimplentes),
      icon: AlertCircle,
      tone: 'danger',
      to: '/locacoes',
    },
    {
      title: 'Chamados não concluídos',
      value: numericValue(alerts?.manutencoes_pendentes),
      icon: Wrench,
      tone: 'warning',
      to: '/manutencoes',
    },
  ];
  return (
    <section className="dashboard-panel" aria-labelledby="priority-title">
      <PanelHeading id="priority-title" title="Alertas operacionais" />
      <div className="dashboard-list">
        {items.map(({ title, value, icon: Icon, tone, to }) => (
          <Link key={to} to={to} className="dashboard-list-row">
            <Icon size={17} className={value > 0 ? 'text-' + tone : 'muted'} aria-hidden="true" />
            <span>{title}</span>
            <strong className="numeric">{format(value)}</strong>
            <ArrowRight size={14} aria-hidden="true" />
          </Link>
        ))}
      </div>
    </section>
  );
}

function Activity({ payments, maintenance }) {
  const entries = dashboardActivity(payments, maintenance);
  return (
    <section className="dashboard-panel" aria-labelledby="activity-title">
      <PanelHeading
        id="activity-title"
        title="Atividades recentes"
        description="Pagamentos e chamados de manutenção"
      />
      {payments === null && maintenance === null ? (
        <p className="dashboard-message">As atividades estão indisponíveis.</p>
      ) : !entries.length ? (
        <EmptyState title="Nenhuma atividade encontrada" />
      ) : (
        <ul className="dashboard-list activity-list">
          {entries.map((item) => {
            const Icon = item.kind === 'Pagamento' ? CreditCard : Wrench;
            return (
              <li key={item.key}>
                <Link to={item.path} className="dashboard-list-row">
                  <Icon size={16} className="muted" aria-hidden="true" />
                  <span className="record-id">
                    <strong>{item.name}</strong>
                    <small>
                      {item.kind} · {item.plate} ·{' '}
                      {date.format(new Date(item.date.replace(' ', 'T')))}
                    </small>
                  </span>
                  <Badge status={item.status} />
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

function Ranking({ drivers }) {
  return (
    <section className="dashboard-panel" aria-labelledby="ranking-title">
      <PanelHeading
        id="ranking-title"
        title="Pagamentos por motorista"
        description="Proporção de pagamentos aprovados"
      />
      {drivers === null ? (
        <p className="dashboard-message">A classificação está indisponível.</p>
      ) : drivers.length ? (
        <ol className="ranking-list">
          {drivers.map(({ id, nome, percentual_pontualidade: value }, index) => (
            <li key={id}>
              <span className="muted numeric">{index + 1}</span>
              <Link to={'/motoristas/' + id}>{nome}</Link>
              <span className="numeric muted">
                {value == null ? 'Sem pagamentos' : format(value) + '%'}
              </span>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState title="Sem motoristas na classificação" />
      )}
    </section>
  );
}

const REQUESTS = {
  overview: api.getDashboard,
  revenue: api.getFaturamento,
  ranking: api.getRanking,
  payments: api.getPagamentos,
  maintenance: api.getManutencoes,
};

export default function Dashboard() {
  const [data, setData] = useState({});
  const [updatedAt, setUpdatedAt] = useState(null);
  const [attempt, setAttempt] = useState(0);
  const [refreshing, setRefreshing] = useState(true);

  useEffect(() => {
    let active = true;
    const requests = Object.entries(REQUESTS).map(async ([name, request]) => {
      try {
        const value = await request();
        if (active) setData((current) => ({ ...current, [name]: { value, error: false } }));
      } catch {
        if (active)
          setData((current) => ({
            ...current,
            [name]: { value: current[name]?.value, error: true },
          }));
      }
    });
    Promise.all(requests).then(() => {
      if (active) {
        setUpdatedAt(new Date());
        setRefreshing(false);
      }
    });
    return () => {
      active = false;
    };
  }, [attempt]);

  const refresh = () => {
    setRefreshing(true);
    setAttempt((value) => value + 1);
  };

  const overview = data.overview?.value;
  const hasError = Object.values(data).some(({ error }) => error);
  const stale = Object.values(data).some(({ value, error }) => error && value != null);

  return (
    <div className="dashboard">
      <PageHeader
        title="Visão geral"
        sub="Acompanhe a frota, os recebimentos e as pendências da operação."
        action={
          <>
            <span className="operation-date">
              <Calendar size={16} aria-hidden="true" />
              {date.format(updatedAt ?? new Date())}
            </span>
            <Btn variant="secondary" onClick={refresh} disabled={refreshing}>
              <RefreshCw size={15} aria-hidden="true" /> Atualizar painel
            </Btn>
          </>
        }
      />
      {hasError && (
        <Alert
          variant="danger"
          title={stale ? 'Parte dos dados está desatualizada' : 'Parte dos dados está indisponível'}
        >
          Verifique a conexão e atualize o painel para tentar novamente.
        </Alert>
      )}
      {!data.overview ? (
        <div className="dashboard-skeleton surface">
          <Loading text="Carregando indicadores…" />
        </div>
      ) : (
        <Overview
          fleet={fleetMetrics(overview?.frota)}
          finance={overview?.financeiro}
          alerts={overview?.alertas}
        />
      )}
      <div className="dashboard-grid">
        {data.revenue ? (
          <Revenue summary={overview?.financeiro} history={data.revenue.value ?? null} />
        ) : (
          <div className="dashboard-panel">
            <Loading text="Carregando faturamento…" />
          </div>
        )}
        {data.overview ? (
          <Fleet fleet={fleetMetrics(overview?.frota)} />
        ) : (
          <div className="dashboard-panel">
            <Loading text="Carregando frota…" />
          </div>
        )}
        {data.payments && data.maintenance ? (
          <Activity
            payments={data.payments.value ?? null}
            maintenance={data.maintenance.value ?? null}
          />
        ) : (
          <div className="dashboard-panel">
            <Loading text="Carregando atividades…" />
          </div>
        )}
        <div className="dashboard-stack">
          {data.overview && <Priorities alerts={overview?.alertas} />}
          {data.ranking && <Ranking drivers={data.ranking.value?.slice(0, 5) ?? null} />}
        </div>
      </div>
    </div>
  );
}
