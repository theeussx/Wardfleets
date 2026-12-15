import { X, ChevronDown } from 'lucide-react';
import { tokens } from '../../design-tokens.js';

// ── Style helpers using tokens ───────────────────────────────────
const st = (obj) => obj;

const focusRing = {
  outline: 'none',
  '&:focus-visible': {
    outline: `2px solid ${tokens.color.brand.primaryStrong}`,
    outlineOffset: '2px',
  },
};

// ── Shared base styles ───────────────────────────────────────────
const baseSurface = {
  background: 'var(--wf-surface)',
  border: '1px solid var(--wf-border)',
  borderRadius: 'var(--wf-radius-xl)',
};

const baseCard = {
  ...baseSurface,
  padding: 'var(--wf-space-5) var(--wf-space-6)',
};

const inputBase = {
  background: 'var(--wf-surface-sunken)',
  border: '1px solid var(--wf-border-strong)',
  borderRadius: 'var(--wf-radius-lg)',
  padding: '9px 12px',
  color: 'var(--wf-text)',
  fontSize: tokens.font.size.base,
  fontFamily: tokens.font.family.body,
  width: '100%',
  boxSizing: 'border-box',
  outline: 'none',
  transition: 'border-color var(--wf-transition-fast), box-shadow var(--wf-transition-fast)',
};

const labelBase = {
  fontSize: tokens.font.size.sm,
  fontWeight: tokens.font.weight.medium,
  color: 'var(--wf-muted)',
};

// ── StatCard ─────────────────────────────────────────────────────
export function StatCard({ label, value, sub, color = tokens.color.brand.primary, icon: Icon }) {
  const accentBg = `${color}20`; // 12% opacity
  return (
    <div style={st({
      ...baseCard,
      position: 'relative',
      overflow: 'hidden',
    })}>
      {Icon && (
        <div style={st({
          position: 'absolute',
          top: tokens.space[4],
          right: tokens.space[4],
          width: 36,
          height: 36,
          borderRadius: 'var(--wf-radius-lg)',
          background: accentBg,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        })}>
          <Icon size={18} color={color} />
        </div>
      )}
      <p style={st({
        margin: '0 0 var(--wf-space-2)',
        fontSize: tokens.font.size.xs,
        fontWeight: tokens.font.weight.semibold,
        color: 'var(--wf-muted)',
        letterSpacing: '0.05em',
        textTransform: 'none',
      })}>
        {label}
      </p>
      <p style={st({
        margin: 0,
        fontSize: tokens.font.size['4xl'],
        fontWeight: tokens.font.weight.bold,
        color: 'var(--wf-text)',
        fontFamily: tokens.font.family.display,
        lineHeight: tokens.font.lineHeight.tight,
      })}>
        {value ?? '—'}
      </p>
      {sub && <p style={st({ margin: 'var(--wf-space-1) 0 0', fontSize: tokens.font.size.xs, color: 'var(--wf-muted)' })}>{sub}</p>}
    </div>
  );
}

// ── Card ─────────────────────────────────────────────────────────
export function Card({ children, style = {}, className, ...props }) {
  return (
    <div style={st({ ...baseCard, ...style })} className={className} {...props}>
      {children}
    </div>
  );
}

// ── Badge ────────────────────────────────────────────────────────
const BADGE_MAP = {
  // Success states
  ativo: { variant: 'success', label: 'Ativo' },
  disponivel: { variant: 'success', label: 'Disponível' },
  aprovado: { variant: 'success', label: 'Aprovado' },
  concluido: { variant: 'success', label: 'Concluído' },
  // Info states
  alugado: { variant: 'info', label: 'Alugado' },
  reservado: { variant: 'info', label: 'Reservado' },
  semanal: { variant: 'info', label: 'Semanal' },
  mensal: { variant: 'info', label: 'Mensal' },
  // Warning states
  em_andamento: { variant: 'warning', label: 'Em Andamento' },
  manutencao: { variant: 'warning', label: 'Manutenção' },
  pendente: { variant: 'warning', label: 'Pendente' },
  // Danger states
  inadimplente: { variant: 'danger', label: 'Inadimplente' },
  rejeitado: { variant: 'danger', label: 'Rejeitado' },
  cancelado: { variant: 'danger', label: 'Cancelado' },
  // Neutral states
  expirado: { variant: 'neutral', label: 'Expirado' },
  finalizado: { variant: 'neutral', label: 'Finalizado' },
};

const BADGE_STYLES = {
  success: { bg: 'var(--wf-success-bg)', color: 'var(--wf-success-text)', border: '1px solid var(--wf-success-dim-strong)' },
  warning: { bg: 'var(--wf-warning-bg)', color: 'var(--wf-warning-text)', border: '1px solid var(--wf-warning-dim-strong)' },
  danger: { bg: 'var(--wf-danger-bg)', color: 'var(--wf-danger-text)', border: '1px solid var(--wf-danger-dim-strong)' },
  info: { bg: 'var(--wf-info-bg)', color: 'var(--wf-info-text)', border: '1px solid var(--wf-info-dim-strong)' },
  neutral: { bg: 'var(--wf-surface-sunken)', color: 'var(--wf-muted)', border: '1px solid var(--wf-border-soft)' },
  default: { bg: 'var(--wf-surface-sunken)', color: 'var(--wf-muted)', border: '1px solid var(--wf-border-soft)' },
};

export function Badge({ status, children, variant }) {
  const config = variant ? { variant, label: children } : (BADGE_MAP[status] || { variant: 'default', label: status });
  const style = BADGE_STYLES[config.variant] || BADGE_STYLES.default;
  const label = children || config.label;

  return (
    <span style={st({
      display: 'inline-flex',
      alignItems: 'center',
      height: tokens.component.badge.height,
      padding: `0 ${tokens.component.badge.paddingX}px`,
      borderRadius: tokens.component.badge.radius,
      fontSize: tokens.component.badge.fontSize,
      fontWeight: tokens.font.weight.semibold,
      lineHeight: 1,
      whiteSpace: 'nowrap',
      background: style.bg,
      color: style.color,
      border: style.border,
    })}>
      {label}
    </span>
  );
}

// ── Button ───────────────────────────────────────────────────────
const BUTTON_VARIANTS = {
  primary: {
    background: 'var(--wf-brand-primary)',
    color: 'var(--wf-inverse)',
    border: 'none',
    hover: { filter: 'brightness(1.1)', transform: 'translateY(-1px)' },
    active: { transform: 'translateY(0)' },
  },
  secondary: {
    background: 'transparent',
    color: 'var(--wf-muted)',
    border: '1px solid var(--wf-border)',
    hover: { background: 'var(--wf-surface-raised)', color: 'var(--wf-text)', borderColor: 'var(--wf-border-strong)' },
    active: { background: 'var(--wf-surface-sunken)' },
  },
  danger: {
    background: 'transparent',
    color: 'var(--wf-danger-strong)',
    border: '1px solid var(--wf-danger-dim-strong)',
    hover: { background: 'var(--wf-danger-dim)', borderColor: 'var(--wf-danger-strong)' },
    active: { background: 'var(--wf-danger-dim-strong)' },
  },
  ghost: {
    background: 'transparent',
    color: 'var(--wf-muted)',
    border: 'none',
    hover: { background: 'var(--wf-surface-raised)', color: 'var(--wf-text)' },
    active: { background: 'var(--wf-surface-sunken)' },
  },
  success: {
    background: 'var(--wf-success)',
    color: 'var(--wf-inverse)',
    border: 'none',
    hover: { filter: 'brightness(1.1)', transform: 'translateY(-1px)' },
    active: { transform: 'translateY(0)' },
  },
};

const BUTTON_SIZES = {
  sm: { height: tokens.component.button.height.sm, paddingX: tokens.component.button.paddingX.sm, fontSize: tokens.component.button.fontSize.sm },
  md: { height: tokens.component.button.height.md, paddingX: tokens.component.button.paddingX.md, fontSize: tokens.component.button.fontSize.md },
  lg: { height: tokens.component.button.height.lg, paddingX: tokens.component.button.paddingX.lg, fontSize: tokens.component.button.fontSize.lg },
};

export function Btn({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled,
  style = {},
  type = 'button',
  className,
  ...props
}) {
  const v = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary;
  const s = BUTTON_SIZES[size] || BUTTON_SIZES.md;

  const baseStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: tokens.space[2],
    height: s.height,
    padding: `0 ${s.paddingX}px`,
    borderRadius: tokens.component.button.radius,
    fontSize: s.fontSize,
    fontWeight: tokens.font.weight.semibold,
    fontFamily: tokens.font.family.body,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    transition: 'transform var(--wf-transition-fast), filter var(--wf-transition-fast), background var(--wf-transition-fast), border-color var(--wf-transition-fast), color var(--wf-transition-fast)',
    ...v,
    ...style,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={className}
      style={baseStyle}
      {...props}
    >
      {children}
    </button>
  );
}

// ── Input ────────────────────────────────────────────────────────
export function Input({ label, error, ...props }) {
  const hasError = !!error;
  return (
    <div style={st({ display: 'flex', flexDirection: 'column', gap: tokens.space[1] })}>
      {label && <label style={labelBase}>{label}</label>}
      <input
        {...props}
        style={st({
          ...inputBase,
          borderColor: hasError ? 'var(--wf-danger-strong)' : undefined,
          boxShadow: hasError ? '0 0 0 3px var(--wf-danger-dim)' : undefined,
          ...props.style,
        })}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${props.id}-error` : undefined}
      />
      {hasError && (
        <p id={`${props.id}-error`} style={st({ margin: 0, fontSize: tokens.font.size.xs, color: 'var(--wf-danger-strong)' })}>{error}</p>
      )}
    </div>
  );
}

// ── Select ───────────────────────────────────────────────────────
export function Select({ label, children, error, ...props }) {
  const hasError = !!error;
  return (
    <div style={st({ display: 'flex', flexDirection: 'column', gap: tokens.space[1] })}>
      {label && <label style={labelBase}>{label}</label>}
      <div style={st({ position: 'relative' })}>
        <select
          {...props}
          style={st({
            ...inputBase,
            appearance: 'none',
            paddingRight: 40,
            borderColor: hasError ? 'var(--wf-danger-strong)' : undefined,
            boxShadow: hasError ? '0 0 0 3px var(--wf-danger-dim)' : undefined,
            ...props.style,
          })}
          aria-invalid={hasError}
          aria-describedby={hasError ? `${props.id}-error` : undefined}
        >
          {children}
        </select>
        <ChevronDown
          size={16}
          color="var(--wf-muted)"
          style={st({ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' })}
        />
      </div>
      {hasError && (
        <p id={`${props.id}-error`} style={st({ margin: 0, fontSize: tokens.font.size.xs, color: 'var(--wf-danger-strong)' })}>{error}</p>
      )}
    </div>
  );
}

// ── Textarea (reused from Input pattern) ─────────────────────────
export function Textarea({ label, error, ...props }) {
  const hasError = !!error;
  return (
    <div style={st({ display: 'flex', flexDirection: 'column', gap: tokens.space[1] })}>
      {label && <label style={labelBase}>{label}</label>}
      <textarea
        {...props}
        style={st({
          ...inputBase,
          minHeight: 100,
          resize: 'vertical',
          borderColor: hasError ? 'var(--wf-danger-strong)' : undefined,
          boxShadow: hasError ? '0 0 0 3px var(--wf-danger-dim)' : undefined,
          ...props.style,
        })}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${props.id}-error` : undefined}
      />
      {hasError && (
        <p id={`${props.id}-error`} style={st({ margin: 0, fontSize: tokens.font.size.xs, color: 'var(--wf-danger-strong)' })}>{error}</p>
      )}
    </div>
  );
}

// ── Modal ────────────────────────────────────────────────────────
export function Modal({ title, onClose, children, width = 480, showHandle = true }) {
  return (
    <div
      style={st({
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.65)',
        zIndex: tokens.zIndex.modal,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: tokens.space[4],
      })}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div
        style={st({
          background: 'var(--wf-surface)',
          border: '1px solid var(--wf-border)',
          borderRadius: 'var(--wf-radius-2xl)',
          width: '100%',
          maxWidth: width,
          maxHeight: '90vh',
          overflowY: 'auto',
          boxShadow: 'var(--wf-shadow-xl)',
        })}
        onClick={(e) => e.stopPropagation()}
      >
        {showHandle && (
          <div style={st({ display: 'flex', justifyContent: 'center', paddingTop: tokens.space[3] })}>
            <div style={st({ width: 36, height: 4, borderRadius: 2, background: 'var(--wf-border)' })} />
          </div>
        )}
        <div style={st({
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: `var(--wf-space-4) var(--wf-space-6)`,
          borderBottom: '1px solid var(--wf-border)',
          flexWrap: 'wrap',
          gap: tokens.space[3],
        })}>
          <h3
            id="modal-title"
            style={st({
              margin: 0,
              fontSize: tokens.font.size.xl,
              fontWeight: tokens.font.weight.bold,
              color: 'var(--wf-text)',
              fontFamily: tokens.font.family.display,
            })}
          >
            {title}
          </h3>
          <button
            onClick={onClose}
            style={st({
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--wf-muted)',
              padding: tokens.space[1],
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 'var(--wf-radius-md)',
              transition: 'background var(--wf-transition-fast), color var(--wf-transition-fast)',
            })}
            onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wf-surface-raised)'; e.currentTarget.style.color = 'var(--wf-text)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = 'var(--wf-muted)'; }}
            aria-label="Fechar"
          >
            <X size={18} />
          </button>
        </div>
        <div style={st({ padding: 'var(--wf-space-6)' })}>{children}</div>
      </div>
    </div>
  );
}

// ── Table ────────────────────────────────────────────────────────
export function Table({ cols, rows, renderRow, empty = 'Nenhum registro encontrado.', striped = true, hoverable = true }) {
  return (
    <div style={st({ overflowX: 'auto', WebkitOverflowScrolling: 'touch', border: '1px solid var(--wf-border)', borderRadius: 'var(--wf-radius-xl)' })}>
      <table style={st({ width: '100%', borderCollapse: 'collapse', minWidth: 560, fontSize: tokens.font.size.base })}>
        <thead>
          <tr style={st({ background: 'var(--wf-surface-sunken)', borderBottom: '1px solid var(--wf-border)' })}>
            {cols.map((c) => (
              <th
                key={c}
                style={st({
                  textAlign: 'left',
                  padding: `${tokens.space[2]}px ${tokens.component.table.cellPaddingX}px`,
                  fontSize: tokens.font.size.xs,
                  fontWeight: tokens.font.weight.semibold,
                  color: 'var(--wf-muted)',
                  letterSpacing: '0.05em',
                  textTransform: 'none',
                  whiteSpace: 'nowrap',
                  fontFamily: tokens.font.family.body,
                })}
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={cols.length} style={st({ padding: 'var(--wf-space-10)', textAlign: 'center', color: 'var(--wf-muted)', fontSize: tokens.font.size.base })}>
                {empty}
              </td>
            </tr>
          ) : (
            rows.map((row, i) => {
              const cells = renderRow(row);
              const isEven = i % 2 === 0;
              return (
                <tr
                  key={row.id || i}
                  style={st({
                    borderBottom: `1px solid var(--wf-border-soft)`,
                    background: striped && !isEven ? 'rgba(255,255,255,0.015)' : 'transparent',
                    transition: hoverable ? 'background var(--wf-transition-fast)' : 'none',
                  })}
                  onMouseEnter={hoverable ? (e) => { e.currentTarget.style.background = 'var(--wf-surface-raised)'; } : undefined}
                  onMouseLeave={hoverable ? (e) => { e.currentTarget.style.background = striped && !isEven ? 'rgba(255,255,255,0.015)' : 'transparent'; } : undefined}
                >
                  {cells.map((cell, j) => (
                    <td
                      key={j}
                      style={st({
                        padding: `${tokens.component.table.cellPaddingY}px ${tokens.component.table.cellPaddingX}px`,
                        fontSize: tokens.font.size.base,
                        color: 'var(--wf-text)',
                        verticalAlign: 'middle',
                      })}
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
}

// ── PageHeader ───────────────────────────────────────────────────
export function PageHeader({ title, sub, action, breadcrumb }) {
  return (
    <div style={st({
      display: 'flex',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: tokens.space[6],
      gap: tokens.space[3],
      flexWrap: 'wrap',
    })}>
      <div style={st({ minWidth: 0 })}>
        {breadcrumb && (
          <p style={st({ margin: '0 0 var(--wf-space-1)', fontSize: tokens.font.size.xs, fontWeight: tokens.font.weight.semibold, color: 'var(--wf-brand-primary-strong)', letterSpacing: '0.08em' })}>
            {breadcrumb}
          </p>
        )}
        <h1 style={st({
          margin: 0,
          fontSize: tokens.font.size['3xl'],
          fontWeight: tokens.font.weight.bold,
          color: 'var(--wf-text)',
          fontFamily: tokens.font.family.display,
          lineHeight: tokens.font.lineHeight.tight,
        })}>
          {title}
        </h1>
        {sub && <p style={st({ margin: 'var(--wf-space-1) 0 0', fontSize: tokens.font.size.base, color: 'var(--wf-muted)' })}>{sub}</p>}
      </div>
      {action && <div style={st({ flexShrink: 0, display: 'flex', gap: tokens.space[2], flexWrap: 'wrap' })}>{action}</div>}
    </div>
  );
}

// ── Alert Banner ─────────────────────────────────────────────────
export function Alert({ variant = 'warning', title, children, action, dismissible, onDismiss }) {
  const styles = {
    warning: { bg: 'var(--wf-warning-dim)', border: '1px solid var(--wf-warning-dim-strong)', iconColor: 'var(--wf-warning-strong)', textColor: 'var(--wf-warning-strong)' },
    danger: { bg: 'var(--wf-danger-dim)', border: '1px solid var(--wf-danger-dim-strong)', iconColor: 'var(--wf-danger-strong)', textColor: 'var(--wf-danger-strong)' },
    info: { bg: 'var(--wf-info-dim)', border: '1px solid var(--wf-info-dim-strong)', iconColor: 'var(--wf-info-strong)', textColor: 'var(--wf-info-strong)' },
    success: { bg: 'var(--wf-success-dim)', border: '1px solid var(--wf-success-dim-strong)', iconColor: 'var(--wf-success-strong)', textColor: 'var(--wf-success-strong)' },
  };
  const s = styles[variant] || styles.warning;

  return (
    <div
      style={st({
        background: s.bg,
        border: s.border,
        borderRadius: 'var(--wf-radius-lg)',
        padding: `var(--wf-space-3) var(--wf-space-4)`,
        display: 'flex',
        alignItems: 'flex-start',
        gap: tokens.space[3],
      })}
      role="alert"
    >
      <div style={st({ flexShrink: 0, marginTop: 2, color: s.iconColor })}>⚠</div>
      <div style={st({ flex: 1, minWidth: 0 })}>
        {title && <p style={st({ margin: '0 0 var(--wf-space-1)', fontSize: tokens.font.size.base, fontWeight: tokens.font.weight.semibold, color: s.textColor })}>{title}</p>}
        <div style={st({ color: s.textColor, fontSize: tokens.font.size.base, lineHeight: tokens.font.lineHeight.normal })}>{children}</div>
      </div>
      {action && <div style={st({ flexShrink: 0, marginTop: -4 })}>{action}</div>}
      {dismissible && (
        <button
          onClick={onDismiss}
          style={st({
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: s.textColor,
            opacity: 0.6,
            padding: tokens.space[1],
            marginLeft: tokens.space[2],
            flexShrink: 0,
          })}
          aria-label="Dispensar"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}

// ── Empty State ──────────────────────────────────────────────────
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <Card style={st({ textAlign: 'center', padding: 'var(--wf-space-10) var(--wf-space-6)' })}>
      {Icon && <Icon size={40} color="var(--wf-muted)" style={st({ marginBottom: tokens.space[3] })} />}
      <p style={st({ margin: '0 0 var(--wf-space-2)', fontSize: tokens.font.size.lg, fontWeight: tokens.font.weight.semibold, color: 'var(--wf-text)' })}>{title}</p>
      {description && <p style={st({ margin: 0, color: 'var(--wf-muted)', fontSize: tokens.font.size.base, lineHeight: tokens.font.lineHeight.relaxed })}>{description}</p>}
      {action && <div style={st({ marginTop: tokens.space[4] })}>{action}</div>}
    </Card>
  );
}

// ── Loading State ────────────────────────────────────────────────
export function Loading({ text = 'Carregando...', centered = true }) {
  return (
    <div
      style={st({
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: centered ? 'center' : 'flex-start',
        gap: tokens.space[3],
        padding: tokens.space[6],
        color: 'var(--wf-muted)',
        fontSize: tokens.font.size.base,
      })}
      role="status"
      aria-live="polite"
    >
      <div style={st({ width: 24, height: 24, border: '2px solid var(--wf-border)', borderTopColor: 'var(--wf-brand-primary)', borderRadius: '50%', animation: 'wf-spin 0.8s linear infinite' })} />
      <span>{text}</span>
      <style>{`
        @keyframes wf-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .wf-spin { animation: none; } }
      `}</style>
    </div>
  );
}

// ── Divider ──────────────────────────────────────────────────────
export function Divider({ vertical = false, className }) {
  if (vertical) {
    return <div style={st({ width: 1, height: '100%', background: 'var(--wf-border-soft)', margin: `0 ${tokens.space[3]}px`, ...className })} aria-hidden="true" />;
  }
  return <hr style={st({ border: 'none', borderTop: '1px solid var(--wf-border-soft)', margin: `${tokens.space[4]}px 0` })} aria-hidden="true" />;
}

// ── Avatar / Initials ────────────────────────────────────────────
export function Avatar({ name, size = 36, color }) {
  const initials = name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const hue = name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0);
  const bgColor = color || `hsl(${hue % 360}, 55%, 45%)`;

  return (
    <div
      style={st({
        width: size,
        height: size,
        borderRadius: '50%',
        background: bgColor,
        color: '#fff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.35,
        fontWeight: tokens.font.weight.bold,
        fontFamily: tokens.font.family.display,
        flexShrink: 0,
      })}
      aria-hidden="true"
    >
      {initials}
    </div>
  );
}

// ── Progress Bar ─────────────────────────────────────────────────
export function ProgressBar({ value, max = 100, height = 6, color = tokens.color.brand.primary, showLabel = false, label }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));
  return (
    <div style={st({ width: '100%' })}>
      <div style={st({ height, background: 'var(--wf-surface-sunken)', borderRadius: 'var(--wf-radius-full)', overflow: 'hidden' })}>
        <div
          style={st({
            width: `${pct}%`,
            height: '100%',
            background: color,
            borderRadius: 'var(--wf-radius-full)',
            transition: 'width var(--wf-transition-slow)',
          })}
        />
      </div>
      {showLabel && <p style={st({ margin: `${tokens.space[1]}px 0 0`, fontSize: tokens.font.size.xs, color: 'var(--wf-muted)', textAlign: 'right' })}>{label || `${Math.round(pct)}%`}</p>}
    </div>
  );
}

// ── Fleet Availability Visual ────────────────────────────────────
export function FleetAvailability({ total, disponiveis, alugados, manutencao }) {
  const pctDisp = total ? (disponiveis / total) * 100 : 0;
  const pctAlug = total ? (alugados / total) * 100 : 0;
  const pctMan = total ? (manutencao / total) * 100 : 0;

  return (
    <div style={st({ display: 'flex', flexDirection: 'column', gap: tokens.space[3] })}>
      <div style={st({ height: 10, background: 'var(--wf-surface-sunken)', borderRadius: 'var(--wf-radius-full)', overflow: 'hidden', display: 'flex' })}>
        {pctDisp > 0 && <div style={st({ width: `${pctDisp}%`, background: 'var(--wf-success)', height: '100%' })} />}
        {pctAlug > 0 && <div style={st({ width: `${pctAlug}%`, background: 'var(--wf-info)', height: '100%' })} />}
        {pctMan > 0 && <div style={st({ width: `${pctMan}%`, background: 'var(--wf-warning)', height: '100%' })} />}
      </div>
      <div style={st({ display: 'flex', gap: tokens.space[4], flexWrap: 'wrap', fontSize: tokens.font.size.sm })}>
        <span style={st({ display: 'flex', alignItems: 'center', gap: tokens.space[1], color: 'var(--wf-success-strong)' })}>● Disponíveis <strong>{disponiveis}</strong></span>
        <span style={st({ display: 'flex', alignItems: 'center', gap: tokens.space[1], color: 'var(--wf-info-strong)' })}>● Alugados <strong>{alugados}</strong></span>
        <span style={st({ display: 'flex', alignItems: 'center', gap: tokens.space[1], color: 'var(--wf-warning-strong)' })}>● Manutenção <strong>{manutencao}</strong></span>
      </div>
    </div>
  );
}

// Export tokens for backward compatibility
export const C_THEME = {
  bg: tokens.color.neutral.bg,
  surface: tokens.color.neutral.surface,
  border: tokens.color.neutral.border,
  text: tokens.color.neutral.text,
  muted: tokens.color.neutral.muted,
  green: tokens.color.brand.primary,
  greenDim: tokens.color.brand.primaryDim,
  red: tokens.color.danger.base,
  yellow: tokens.color.warning.base,
  blue: tokens.color.info.base,
};