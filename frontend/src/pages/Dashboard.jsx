import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { Car, Users, AlertTriangle, Wrench, TrendingUp, DollarSign, Target } from 'lucide-react';
import {
  Card,
  Badge,
  Alert,
  Loading,
  EmptyState,
  FleetAvailability,
  ProgressBar,
  StatCard,
  C_THEME as C,
} from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmt = (v) => 'R$ ' + parseFloat(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 });

export default function Dashboard() {
  const [dados, setDados] = useState(null);
  const [fat, setFat] = useState([]);
  const [ranking, setRanking] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getDashboard(), api.getFaturamento(), api.getRanking()])
      .then(([d, f, r]) => {
        setDados(d);
        setFat(f.reverse());
        setRanking(r.slice(0, 5));
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Loading text="Carregando painel..." />;

  const { frota, financeiro, alertas } = dados || {};
  const totalFrota = frota?.total || 0;
  const disponiveis = frota?.disponiveis || 0;
  const alugados = frota?.alugados || 0;
  const emManutencao = frota?.em_manutencao || 0;

  const pctDisponibilidade = totalFrota ? Math.round((disponiveis / totalFrota) * 100) : 0;
  const pctOcupacao = totalFrota ? Math.round((alugados / totalFrota) * 100) : 0;

  const lucroLiquido = financeiro?.lucro_liquido || 0;
  const totalRecebido = financeiro?.total_recebido || 0;
  const custoManutencao = financeiro?.custo_manutencao || 0;
  const qtdAprovados = financeiro?.qtd_aprovados || 0;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-6)' }}>
      {/* ── Page Title & Context ────────────────────────────────── */}
      <div>
        <p style={{
          margin: '0 0 var(--wf-space-1)',
          fontSize: 'var(--wf-font-size-xs)',
          fontWeight: 'var(--wf-font-weight-semibold)',
          color: 'var(--wf-brand-primary-strong)',
          letterSpacing: '0.08em',
        }}>
          Centro de Operações · {dayjs().format('DD/MM/YYYY')}
        </p>
        <h1 style={{
          margin: 0,
          fontSize: 'var(--wf-font-size-3xl)',
          fontWeight: 'var(--wf-font-weight-bold)',
          fontFamily: 'var(--wf-font-display)',
          color: 'var(--wf-text)',
          lineHeight: 'var(--wf-line-height-tight)',
        }}>
          Visão geral da frota
        </h1>
        <p style={{ margin: 'var(--wf-space-1) 0 0', fontSize: 'var(--wf-font-size-base)', color: 'var(--wf-muted)' }}>
          Acompanhe disponibilidade, alertas do dia e saúde financeira
        </p>
      </div>

      {/* ── Alertas que exigem ação hoje ────────────────────────── */}
      {(alertas?.inadimplentes > 0 || alertas?.manutencoes_pendentes > 0) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-2)' }}>
          {alertas.inadimplentes > 0 && (
            <Alert
              variant="danger"
              title={`${alertas.inadimplentes} locação(ões) inadimplente(s)`}
              action={
                <Badge variant="danger" style={{ fontSize: 'var(--wf-font-size-xs)', padding: 'var(--wf-space-1) var(--wf-space-3)' }}>
                  Ver em Pagamentos
                </Badge>
              }
            >
              Pagamentos em atraso impactam o fluxo de caixa. Acesse Pagamentos para gerar links de cobrança ou negociar.
            </Alert>
          )}
          {alertas.manutencoes_pendentes > 0 && (
            <Alert
              variant="warning"
              title={`${alertas.manutencoes_pendentes} manutenção(ões) pendente(s)`}
              action={
                <Badge variant="warning" style={{ fontSize: 'var(--wf-font-size-xs)', padding: 'var(--wf-space-1) var(--wf-space-3)' }}>
                  Ver em Manutenções
                </Badge>
              }
            >
              Veículos aguardando reparo. Priorize para voltar a gerar receita.
            </Alert>
          )}
        </div>
      )}

      {/* ── Bloco Principal: Estado da Frota ────────────────────── */}
      <Card style={{ padding: 'var(--wf-space-6)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--wf-space-4)', marginBottom: 'var(--wf-space-5)', flexWrap: 'wrap' }}>
          <div>
            <p style={{
              margin: '0 0 var(--wf-space-1)',
              fontSize: 'var(--wf-font-size-lg)',
              fontWeight: 'var(--wf-font-weight-bold)',
              color: 'var(--wf-text)',
              fontFamily: 'var(--wf-font-display)',
            }}>
              Disponibilidade da frota
            </p>
            <p style={{ margin: 0, fontSize: 'var(--wf-font-size-base)', color: 'var(--wf-muted)' }}>
              {totalFrota} veículos no total · {pctDisponibilidade}% prontos para alugar
            </p>
          </div>
          <div style={{ display: 'flex', gap: 'var(--wf-space-2)', flexWrap: 'wrap' }}>
            <Badge variant="success">{disponiveis} Disponíveis</Badge>
            <Badge variant="info">{alugados} Alugados</Badge>
            <Badge variant="warning">{emManutencao} Em manutenção</Badge>
          </div>
        </div>

        {/* Visual de disponibilidade/ocupação */}
        <FleetAvailability
          total={totalFrota}
          disponiveis={disponiveis}
          alugados={alugados}
          manutencao={emManutencao}
        />

        {/* Métricas principais da frota em linha */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--wf-space-3)', marginTop: 'var(--wf-space-5)', paddingTop: 'var(--wf-space-5)', borderTop: '1px solid var(--wf-border-soft)' }}>
          <div>
            <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)' }}>Taxa de ocupação</p>
            <ProgressBar value={pctOcupacao} color="var(--wf-info)" height={8} showLabel label={`${pctOcupacao}% (${alugados}/${totalFrota})`} />
          </div>
          <div>
            <p style={{ margin: '0 0 var(--wf-space-1)', fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted-strong)', fontWeight: 'var(--wf-font-weight-semibold)' }}>Disponibilidade</p>
            <ProgressBar value={pctDisponibilidade} color="var(--wf-success)" height={8} showLabel label={`${pctDisponibilidade}% (${disponiveis}/${totalFrota})`} />
          </div>
        </div>
      </Card>

      {/* ── Métricas Secundárias de Frota (compactas) ───────────── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 'var(--wf-space-3)' }} className="stats-grid">
        <StatCard label="Total da frota" value={totalFrota} icon={Car} color="var(--wf-brand-primary)" />
        <StatCard label="Disponíveis" value={disponiveis} icon={Car} color="var(--wf-success)" sub="Prontos para alugar" />
        <StatCard label="Alugados" value={alugados} icon={Users} color="var(--wf-info)" sub="Em locação ativa" />
        <StatCard label="Manutenção" value={emManutencao} icon={Wrench} color="var(--wf-warning)" sub="Aguardando reparo" />
      </div>

      {/* ── Métricas Financeiras (área própria, menor destaque) ─── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: 'var(--wf-space-3)' }} className="finance-grid">
        <StatCard
          label="Recebido este mês"
          value={fmt(totalRecebido)}
          icon={DollarSign}
          color="var(--wf-success)"
          sub={`${qtdAprovados} pagamentos aprovados`}
        />
        <StatCard
          label="Custo de manutenção"
          value={fmt(custoManutencao)}
          icon={Wrench}
          color="var(--wf-danger)"
          sub="Este mês"
        />
        <StatCard
          label="Lucro líquido"
          value={fmt(lucroLiquido)}
          icon={TrendingUp}
          color={lucroLiquido >= 0 ? 'var(--wf-success)' : 'var(--wf-danger)'}
          sub="Recebido − Manutenção"
        />
      </div>

      {/* ── Gráfico de Faturamento Mensal ───────────────────────── */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--wf-space-4)', marginBottom: 'var(--wf-space-4)', flexWrap: 'wrap' }}>
          <p style={{
            margin: 0,
            fontSize: 'var(--wf-font-size-xl)',
            fontWeight: 'var(--wf-font-weight-bold)',
            color: 'var(--wf-text)',
            fontFamily: 'var(--wf-font-display)',
          }}>
            Faturamento mensal
          </p>
          <span style={{ fontSize: 'var(--wf-font-size-xs)', color: 'var(--wf-muted)' }}>Últimos 6 meses</span>
        </div>
        {fat.length === 0 ? (
          <EmptyState icon={Target} title="Sem dados de faturamento" description="O gráfico será preenchido conforme as locações forem gerando receita." />
        ) : (
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={fat} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="gFat" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="var(--wf-brand-primary)" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="var(--wf-brand-primary)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--wf-border-soft)" vertical={false} />
              <XAxis
                dataKey="mes"
                tick={{ fill: 'var(--wf-muted-strong)', fontSize: 'var(--wf-font-size-xs)', fontFamily: 'var(--wf-font-body)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: 'var(--wf-muted-strong)', fontSize: 'var(--wf-font-size-xs)', fontFamily: 'var(--wf-font-body)' }}
                tickFormatter={(v) => v >= 1000 ? 'R$' + (v / 1000).toFixed(1) + 'k' : 'R$' + v}
                width={50}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: 'var(--wf-surface)',
                  border: '1px solid var(--wf-border)',
                  borderRadius: 'var(--wf-radius-lg)',
                  boxShadow: 'var(--wf-shadow-lg)',
                }}
                labelStyle={{ color: 'var(--wf-muted)', fontSize: 'var(--wf-font-size-sm)' }}
                formatter={(v) => [fmt(v), 'Faturamento']}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke="var(--wf-brand-primary)"
                strokeWidth={2}
                fill="url(#gFat)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* ── Ranking de Motoristas (módulo secundário) ───────────── */}
      {ranking.length > 0 && (
        <Card>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 'var(--wf-space-4)' }}>
            <p style={{
              margin: 0,
              fontSize: 'var(--wf-font-size-xl)',
              fontWeight: 'var(--wf-font-weight-bold)',
              color: 'var(--wf-text)',
              fontFamily: 'var(--wf-font-display)',
            }}>
              Top Motoristas por Pontualidade
            </p>
            <Badge variant="info" style={{ fontSize: 'var(--wf-font-size-xs)' }}>Top 5</Badge>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--wf-space-3)' }}>
            {ranking.map((m, i) => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--wf-space-3)', padding: 'var(--wf-space-2) 0' }}>
                <span style={{
                  width: 28,
                  fontSize: 'var(--wf-font-size-lg)',
                  fontWeight: 'var(--wf-font-weight-bold)',
                  color: i < 3 ? 'var(--wf-warning-strong)' : 'var(--wf-muted)',
                  flexShrink: 0,
                  fontFamily: 'var(--wf-font-display)',
                }}>
                  {i + 1}º
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 'var(--wf-font-size-base)', color: 'var(--wf-text)', fontWeight: 'var(--wf-font-weight-medium)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {m.nome}
                  </p>
                  <ProgressBar
                    value={m.percentual_pontualidade || 0}
                    height={4}
                    color="var(--wf-success)"
                  />
                </div>
                <span style={{
                  fontSize: 'var(--wf-font-size-sm)',
                  color: 'var(--wf-muted)',
                  width: 48,
                  textAlign: 'right',
                  flexShrink: 0,
                  fontWeight: 'var(--wf-font-weight-semibold)',
                  fontFamily: 'var(--wf-font-mono)',
                }}>
                  {m.percentual_pontualidade || 0}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* ── Responsive grid adjustments ─────────────────────────── */}
      <style>{`
        @media (min-width: 640px) {
          .stats-grid { grid-template-columns: repeat(4, 1fr) !important; }
          .finance-grid { grid-template-columns: repeat(3, 1fr) !important; }
        }
        @media (max-width: 639px) {
          .stats-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .finance-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
}