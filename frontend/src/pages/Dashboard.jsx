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
import { Car, Users, AlertTriangle, Wrench, TrendingUp, DollarSign } from 'lucide-react';
import { Card, C_THEME as C } from '../components/ui/index.jsx';
import api from '../services/api.js';
import dayjs from 'dayjs';

const fmt = (v) => 'R$ ' + parseFloat(v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2 });

function StatCard({ label, value, sub, color = '#22c55e', icon: Icon }) {
  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid ${C.border}`,
        borderRadius: 12,
        padding: '16px 18px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 14,
          right: 14,
          width: 34,
          height: 34,
          borderRadius: 8,
          background: `${color}20`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {Icon && <Icon size={17} color={color} />}
      </div>
      <p
        style={{
          fontSize: 11,
          color: C.muted,
          fontWeight: 600,
          margin: '0 0 6px',
          textTransform: 'uppercase',
          letterSpacing: 0.5,
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontSize: 24,
          fontWeight: 700,
          color: C.text,
          fontFamily: 'Syne,sans-serif',
          lineHeight: 1,
          margin: 0,
        }}
      >
        {value ?? '—'}
      </p>
      {sub && <p style={{ fontSize: 11, color: C.muted, margin: '5px 0 0' }}>{sub}</p>}
    </div>
  );
}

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

  if (loading)
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: 300 }}>
        <p style={{ color: C.muted }}>Carregando...</p>
      </div>
    );

  const { frota, financeiro, alertas } = dados || {};

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Título */}
      <div>
        <p style={{ margin: '0 0 8px', fontSize: 10, fontWeight: 750, letterSpacing: '0.14em', color: C.green }}>VISÃO GERAL DA OPERAÇÃO</p>
        <h1
          style={{
            margin: 0,
            fontSize: 22,
            fontWeight: 700,
            fontFamily: 'Syne,sans-serif',
            color: C.text,
          }}
        >
          Dashboard
        </h1>
        <p style={{ margin: '3px 0 0', fontSize: 13, color: C.muted }}>
          Atualizado em {dayjs().format('DD/MM/YYYY')} · acompanhe o que precisa da sua atenção hoje
        </p>
      </div>

      {/* Alertas */}
      {(alertas?.inadimplentes > 0 || alertas?.manutencoes_pendentes > 0) && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {alertas.inadimplentes > 0 && (
            <div
              style={{
                background: 'rgba(240,113,120,.1)',
                border: '1px solid rgba(240,113,120,.3)',
                borderRadius: 10,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <AlertTriangle size={18} color={C.red} style={{ flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: 13, color: '#ffb1b4' }}>
                <strong>{alertas.inadimplentes}</strong> locação(ões) inadimplente(s)
              </p>
            </div>
          )}
          {alertas.manutencoes_pendentes > 0 && (
            <div
              style={{
                background: 'rgba(244,185,66,.1)',
                border: '1px solid rgba(244,185,66,.3)',
                borderRadius: 10,
                padding: '12px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <Wrench size={18} color={C.yellow} style={{ flexShrink: 0 }} />
              <p style={{ margin: 0, fontSize: 13, color: '#ffe3a0' }}>
                <strong>{alertas.manutencoes_pendentes}</strong> manutenção(ões) pendente(s)
              </p>
            </div>
          )}
        </div>
      )}

      {/* Stats frota — 2 colunas no mobile, 4 no desktop */}
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 12 }}
        className="stats-grid"
      >
        <StatCard label="Total" value={frota?.total} icon={Car} color={C.green} />
        <StatCard
          label="Disponíveis"
          value={frota?.disponiveis}
          icon={Car}
          color={C.green}
          sub="prontos p/ alugar"
        />
        <StatCard label="Alugados" value={frota?.alugados} icon={Users} color={C.blue} />
        <StatCard label="Manutenção" value={frota?.em_manutencao} icon={Wrench} color={C.yellow} />
      </div>

      {/* Stats financeiros — 1 col mobile, 3 desktop */}
      <div
        style={{ display: 'grid', gridTemplateColumns: 'repeat(1, 1fr)', gap: 12 }}
        className="finance-grid"
      >
        <StatCard
          label="Recebido este mês"
          value={fmt(financeiro?.total_recebido)}
          icon={DollarSign}
          color={C.green}
          sub={`${financeiro?.qtd_aprovados || 0} pagamentos aprovados`}
        />
        <StatCard
          label="Custo Manutenção"
          value={fmt(financeiro?.custo_manutencao)}
          icon={Wrench}
          color={C.red}
          sub="este mês"
        />
        <StatCard
          label="Lucro Líquido"
          value={fmt(financeiro?.lucro_liquido)}
          icon={TrendingUp}
          color={financeiro?.lucro_liquido >= 0 ? C.green : C.red}
          sub="recebido − manutenção"
        />
      </div>

      {/* Gráfico */}
      <Card>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 16, flexWrap: 'wrap' }}>
          <p
          style={{
            margin: 0,
            fontSize: 14,
            fontWeight: 700,
            color: C.text,
            fontFamily: 'Syne,sans-serif',
          }}
        >
          Faturamento mensal
        </p>
          <span style={{ fontSize: 11, color: C.muted }}>Últimos 6 meses</span>
        </div>
        {fat.length === 0 ? (
          <p style={{ color: C.muted, fontSize: 13, textAlign: 'center', padding: '30px 0' }}>
            Sem dados ainda.
          </p>
        ) : (
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={fat}>
              <defs>
                <linearGradient id="gFat" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={C.green} stopOpacity={0.3} />
                  <stop offset="95%" stopColor={C.green} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1e293b" />
              <XAxis dataKey="mes" tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis
                tick={{ fill: '#64748b', fontSize: 10 }}
                tickFormatter={(v) => 'R$' + (v / 1000).toFixed(0) + 'k'}
                width={45}
              />
              <Tooltip
                contentStyle={{
                  background: C.surface,
                  border: `1px solid ${C.border}`,
                  borderRadius: 8,
                }}
                labelStyle={{ color: '#94a3b8', fontSize: 12 }}
                formatter={(v) => [fmt(v), 'Faturamento']}
              />
              <Area
                type="monotone"
                dataKey="total"
                stroke={C.green}
                strokeWidth={2}
                fill="url(#gFat)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </Card>

      {/* Ranking */}
      {ranking.length > 0 && (
        <Card>
          <p
            style={{
              margin: '0 0 16px',
              fontSize: 14,
              fontWeight: 700,
              color: C.text,
              fontFamily: 'Syne,sans-serif',
            }}
          >
            🏆 Top Motoristas
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {ranking.map((m, i) => (
              <div key={m.id} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ width: 22, fontSize: 14, flexShrink: 0 }}>
                  {i === 0 ? (
                    '🥇'
                  ) : i === 1 ? (
                    '🥈'
                  ) : i === 2 ? (
                    '🥉'
                  ) : (
                    <span style={{ color: C.muted, fontSize: 12 }}>#{i + 1}</span>
                  )}
                </span>
                <span
                  style={{
                    flex: 1,
                    fontSize: 13,
                    color: C.text,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {m.nome}
                </span>
                <div
                  style={{
                    width: 80,
                    height: 5,
                    background: C.bg,
                    borderRadius: 9999,
                    overflow: 'hidden',
                    flexShrink: 0,
                  }}
                >
                  <div
                    style={{
                      width: `${m.percentual_pontualidade || 0}%`,
                      height: '100%',
                      background: C.green,
                      borderRadius: 9999,
                    }}
                  />
                </div>
                <span
                  style={{
                    fontSize: 12,
                    color: C.muted,
                    width: 36,
                    textAlign: 'right',
                    flexShrink: 0,
                  }}
                >
                  {m.percentual_pontualidade || 0}%
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* CSS responsivo */}
      <style>{`
        @media (min-width: 640px) {
          .stats-grid { grid-template-columns: repeat(4, 1fr) !important; }
          .finance-grid { grid-template-columns: repeat(3, 1fr) !important; }
        }
      `}</style>
    </div>
  );
}
