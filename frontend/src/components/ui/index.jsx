import { X } from 'lucide-react';

// ── Cores do tema ────────────────────────────────────────────
const C = {
  bg: '#09111f',
  surface: '#111c2f',
  border: '#263751',
  text: '#f4f7fb',
  muted: '#91a1b7',
  green: '#26c6b0',
  greenDim: 'rgba(38,198,176,.12)',
  red: '#f07178',
  yellow: '#f4b942',
  blue: '#6ca8ff',
};

// ── StatCard ─────────────────────────────────────────────────
export function StatCard({ label, value, sub, color = C.green, icon: Icon }) {
  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid ${C.border}`,
        borderRadius: 16,
        padding: '22px 24px',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'absolute',
          top: 16,
          right: 16,
          width: 36,
          height: 36,
          borderRadius: 10,
          background: `${color}20`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {Icon && <Icon size={18} color={color} />}
      </div>
      <p
        style={{
          fontSize: 12,
          color: C.muted,
          fontWeight: 500,
          marginBottom: 6,
          textTransform: 'uppercase',
          letterSpacing: 0.5,
        }}
      >
        {label}
      </p>
      <p
        style={{
          fontSize: 28,
          fontWeight: 700,
          color: C.text,
          fontFamily: 'Syne,sans-serif',
          lineHeight: 1,
        }}
      >
        {value ?? '—'}
      </p>
      {sub && <p style={{ fontSize: 12, color: C.muted, marginTop: 6 }}>{sub}</p>}
    </div>
  );
}

// ── Card ────────────────────────────────────────────────────
export function Card({ children, style = {} }) {
  return (
    <div
      style={{
        background: C.surface,
        border: `1px solid ${C.border}`,
        borderRadius: 16,
        padding: '22px 24px',
        ...style,
      }}
    >
      {children}
    </div>
  );
}

// ── Badge ───────────────────────────────────────────────────
const BADGE_COLORS = {
  ativo: { bg: '#dcfce7', color: '#15803d' },
  disponivel: { bg: '#dcfce7', color: '#15803d' },
  aprovado: { bg: '#dcfce7', color: '#15803d' },
  concluido: { bg: '#dcfce7', color: '#15803d' },
  alugado: { bg: '#dbeafe', color: '#1d4ed8' },
  em_andamento: { bg: '#fef9c3', color: '#a16207' },
  manutencao: { bg: '#fef9c3', color: '#a16207' },
  pendente: { bg: '#fef9c3', color: '#a16207' },
  reservado: { bg: '#ede9fe', color: '#6d28d9' },
  inadimplente: { bg: '#fee2e2', color: '#b91c1c' },
  rejeitado: { bg: '#fee2e2', color: '#b91c1c' },
  cancelado: { bg: '#fee2e2', color: '#b91c1c' },
  expirado: { bg: '#f1f5f9', color: '#475569' },
  finalizado: { bg: '#f1f5f9', color: '#475569' },
};

const BADGE_LABELS = {
  ativo: 'Ativo',
  disponivel: 'Disponível',
  aprovado: 'Aprovado',
  concluido: 'Concluído',
  alugado: 'Alugado',
  em_andamento: 'Em Andamento',
  manutencao: 'Manutenção',
  pendente: 'Pendente',
  reservado: 'Reservado',
  inadimplente: 'Inadimplente',
  rejeitado: 'Rejeitado',
  cancelado: 'Cancelado',
  expirado: 'Expirado',
  finalizado: 'Finalizado',
  semanal: 'Semanal',
  mensal: 'Mensal',
};

export function Badge({ status }) {
  const c = BADGE_COLORS[status] || { bg: '#f1f5f9', color: '#475569' };
  return (
    <span
      style={{
        display: 'inline-block',
        padding: '2px 10px',
        borderRadius: 9999,
        fontSize: 11,
        fontWeight: 600,
        background: c.bg,
        color: c.color,
        whiteSpace: 'nowrap',
      }}
    >
      {BADGE_LABELS[status] || status}
    </span>
  );
}

// ── Button ───────────────────────────────────────────────────
export function Btn({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled,
  style = {},
  type = 'button',
}) {
  const variants = {
    primary: { background: C.green, color: '#06141a', border: 'none' },
    secondary: { background: 'transparent', color: C.muted, border: `1px solid ${C.border}` },
    danger: { background: 'transparent', color: C.red, border: `1px solid ${C.red}40` },
    ghost: { background: 'transparent', color: C.muted, border: 'none' },
  };
  const sizes = {
    sm: { padding: '5px 12px', fontSize: 12 },
    md: { padding: '8px 16px', fontSize: 13 },
    lg: { padding: '11px 22px', fontSize: 14 },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...variants[variant],
        ...sizes[size],
        borderRadius: 9,
        fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.5 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        transition: 'transform .15s, filter .15s, opacity .15s',
        fontFamily: 'DM Sans,sans-serif',
        whiteSpace: 'nowrap',
        ...style,
      }}
    >
      {children}
    </button>
  );
}

// ── Input ────────────────────────────────────────────────────
export function Input({ label, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>{label}</label>}
      <input
        {...props}
        style={{
          background: '#0b1628',
          border: `1px solid ${C.border}`,
          borderRadius: 10,
          padding: '9px 12px',
          color: C.text,
          fontSize: 13,
          outline: 'none',
          fontFamily: 'DM Sans,sans-serif',
          width: '100%',
          boxSizing: 'border-box',
          ...props.style,
        }}
      />
    </div>
  );
}

// ── Select ───────────────────────────────────────────────────
export function Select({ label, children, ...props }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {label && <label style={{ fontSize: 12, fontWeight: 500, color: C.muted }}>{label}</label>}
      <select
        {...props}
        style={{
          background: '#0b1628',
          border: `1px solid ${C.border}`,
          borderRadius: 10,
          padding: '9px 12px',
          color: C.text,
          fontSize: 13,
          outline: 'none',
          fontFamily: 'DM Sans,sans-serif',
          width: '100%',
          boxSizing: 'border-box',
          ...props.style,
        }}
      >
        {children}
      </select>
    </div>
  );
}

// ── Modal — mobile-first ─────────────────────────────────────
export function Modal({ title, onClose, children, width = 480 }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,.65)',
        zIndex: 1000,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        padding: 0,
      }}
      onClick={onClose}
    >
      {/* Sheet no mobile, centrado no desktop */}
      <div
        style={{
          background: C.surface,
          border: `1px solid ${C.border}`,
          borderRadius: '16px 16px 0 0',
          width: '100%',
          maxWidth: width,
          maxHeight: '92vh',
          overflowY: 'auto',
          boxShadow: '0 -8px 40px rgba(0,0,0,.5)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Handle visual no mobile */}
        <div style={{ display: 'flex', justifyContent: 'center', paddingTop: 10 }}>
          <div style={{ width: 36, height: 4, borderRadius: 2, background: C.border }} />
        </div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '14px 24px',
            borderBottom: `1px solid ${C.border}`,
          }}
        >
          <h3
            style={{
              margin: 0,
              fontSize: 16,
              fontWeight: 700,
              color: C.text,
              fontFamily: 'Syne,sans-serif',
            }}
          >
            {title}
          </h3>
          <button
            onClick={onClose}
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: C.muted,
              padding: 4,
            }}
          >
            <X size={18} />
          </button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>

      <style>{`
        @media (min-width: 769px) {
          /* No desktop: centraliza o modal */
          div[style*="flex-end"] > div[style*="borderRadius: '16px 16px 0 0'"] {
            border-radius: 16px !important;
            margin-bottom: auto !important;
            margin-top: auto !important;
          }
        }
      `}</style>
    </div>
  );
}

// ── Table — scroll horizontal no mobile ──────────────────────
export function Table({ cols, rows, renderRow, empty = 'Nenhum registro encontrado.' }) {
  return (
    <div style={{ overflowX: 'auto', WebkitOverflowScrolling: 'touch' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 480 }}>
        <thead>
          <tr style={{ borderBottom: `1px solid ${C.border}` }}>
            {cols.map((c) => (
              <th
                key={c}
                style={{
                  textAlign: 'left',
                  padding: '10px 16px',
                  fontSize: 11,
                  fontWeight: 600,
                  color: C.muted,
                  textTransform: 'uppercase',
                  letterSpacing: 0.5,
                  whiteSpace: 'nowrap',
                }}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td
                colSpan={cols.length}
                style={{ padding: 40, textAlign: 'center', color: C.muted, fontSize: 13 }}
              >
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => (
              <tr
                key={row.id || i}
                style={{ borderBottom: `1px solid ${C.border}20`, transition: 'background .1s' }}
                onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,.02)')}
                onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
              >
                {renderRow(row).map((cell, j) => (
                  <td
                    key={j}
                    style={{
                      padding: '12px 16px',
                      fontSize: 13,
                      color: C.text,
                      verticalAlign: 'middle',
                    }}
                  >
                    {cell}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

// ── PageHeader ───────────────────────────────────────────────
export function PageHeader({ title, sub, action }) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'space-between',
        marginBottom: 24,
        gap: 12,
        flexWrap: 'wrap',
      }}
    >
      <div>
        <h1
          style={{
            margin: 0,
            fontSize: 22,
            fontWeight: 700,
            color: '#f1f5f9',
            fontFamily: 'Syne,sans-serif',
          }}
        >
          {title}
        </h1>
        {sub && <p style={{ margin: '4px 0 0', fontSize: 13, color: '#94a3b8' }}>{sub}</p>}
      </div>
      {action && <div style={{ flexShrink: 0 }}>{action}</div>}
    </div>
  );
}

export const C_THEME = C;
