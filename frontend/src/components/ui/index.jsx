import { useId, useLayoutEffect, useRef } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  CheckCircle,
  ChevronDown,
  Info,
  X,
} from 'lucide-react';

export function StatCard({ label, value, sub, color = 'var(--wf-brand-primary)', icon: Icon }) {
  return (
    <div className="stat">
      <p className="stat-label">
        {Icon && <Icon size={16} color={color} aria-hidden="true" />}
        {label}
      </p>
      <p className="stat-value">{value ?? '—'}</p>
      {sub && <p className="muted">{sub}</p>}
    </div>
  );
}

export function Card({ className = '', ...props }) {
  return <div className={`surface ${className}`} {...props} />;
}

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
  em_andamento: { variant: 'warning', label: 'Em andamento' },
  manutencao: { variant: 'warning', label: 'Manutenção' },
  pendente: { variant: 'warning', label: 'Pendente' },
  // Danger states
  inadimplente: { variant: 'danger', label: 'Inadimplente' },
  rejeitado: { variant: 'danger', label: 'Rejeitado' },
  cancelado: { variant: 'neutral', label: 'Cancelado' },
  // Neutral states
  expirado: { variant: 'neutral', label: 'Expirado' },
  finalizado: { variant: 'neutral', label: 'Finalizado' },
};

export function Badge({ status, children, variant }) {
  const config = BADGE_MAP[status];
  return (
    <span className={`badge tone-${variant || config?.variant || 'neutral'}`}>
      {children ?? config?.label ?? status}
    </span>
  );
}

export function Btn({
  variant = 'primary',
  size = 'md',
  type = 'button',
  className = '',
  ...props
}) {
  return (
    <button type={type} className={`btn btn-${variant} btn-${size} ${className}`} {...props} />
  );
}

function Field({ as: Control, label, error, id, className = '', children, ...props }) {
  const generatedId = useId();
  const controlId = id || generatedId;
  const errorId = `${controlId}-error`;
  const description = [props['aria-describedby'], error && errorId].filter(Boolean).join(' ');
  return (
    <div className="field">
      {label && <label htmlFor={controlId}>{label}</label>}
      <div className={Control === 'select' ? 'field-select' : undefined}>
        <Control
          {...props}
          id={controlId}
          className={`field-control ${className}`}
          aria-invalid={error ? true : props['aria-invalid']}
          aria-describedby={description || undefined}
        >
          {children}
        </Control>
        {Control === 'select' && <ChevronDown size={16} aria-hidden="true" />}
      </div>
      {error && (
        <p id={errorId} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input(props) {
  return <Field as="input" {...props} />;
}

export function Select(props) {
  return <Field as="select" {...props} />;
}

export function Textarea(props) {
  return <Field as="textarea" {...props} />;
}

export function Modal({
  id,
  title,
  onClose,
  children,
  description,
  footer,
  onSubmit,
  dismissible = true,
  width,
  open = true,
  placement = 'center',
  hideHeader = false,
  className = '',
}) {
  const dialog = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const Panel = onSubmit ? 'form' : 'div';

  useLayoutEffect(() => {
    if (!open) return;
    const panel = dialog.current;
    const trigger = document.activeElement;
    panel.showModal();
    const preferred = panel.querySelector('[data-modal-initial-focus]');
    const field = window.matchMedia('(pointer: fine)').matches
      ? panel.querySelector('form .modal-body :is(input, select, textarea):enabled')
      : null;
    (preferred || field)?.focus({ preventScroll: true });
    return () => {
      panel.close();
      if (
        trigger instanceof HTMLElement &&
        trigger.isConnected &&
        document.activeElement === document.body
      ) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  return (
    <dialog
      ref={dialog}
      id={id}
      className={`modal modal-${placement} ${className}`}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      style={width ? { '--modal-width': `${width}px` } : undefined}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !event.defaultPrevented) {
          event.preventDefault();
          if (dismissible) onClose();
        }
      }}
      onClick={(event) => {
        if (dismissible && event.target === event.currentTarget) onClose();
      }}
    >
      <Panel className="modal-panel" onSubmit={onSubmit} noValidate={onSubmit ? true : undefined}>
        {hideHeader ? (
          <h2 id={titleId} className="sr-only">
            {title}
          </h2>
        ) : (
          <header className="modal-header">
            <div>
              <h2 id={titleId}>{title}</h2>
              {description && <p id={descriptionId}>{description}</p>}
            </div>
            <Btn
              variant="ghost"
              className="icon-btn modal-close"
              onClick={onClose}
              disabled={!dismissible}
              aria-label="Fechar janela"
            >
              <X size={17} aria-hidden="true" />
            </Btn>
          </header>
        )}
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </Panel>
    </dialog>
  );
}

export function Table({
  cols,
  rows,
  renderRow,
  empty = 'Nenhum registro encontrado.',
  label,
  sortable,
  sort,
  onSort,
}) {
  return (
    <table className="data-table" aria-label={label}>
      <thead>
        <tr>
          {cols.map((col, index) => {
            const direction = sort?.column === index ? sort.direction : undefined;
            const Icon =
              direction === 'ascending'
                ? ArrowUp
                : direction === 'descending'
                  ? ArrowDown
                  : ArrowUpDown;
            return (
              <th key={col} scope="col" aria-sort={direction}>
                {sortable?.[index] ? (
                  <button type="button" className="table-sort" onClick={() => onSort(index)}>
                    {col}
                    <Icon size={13} aria-hidden="true" />
                  </button>
                ) : (
                  col
                )}
              </th>
            );
          })}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 && (
          <tr>
            <td colSpan={cols.length}>{empty}</td>
          </tr>
        )}
        {rows.map((row, index) => (
          <tr key={row.id ?? index}>
            {renderRow(row).map((cell, i) => (
              <td key={cols[i]}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function PageHeader({ title, sub, action }) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}</h1>
        {sub && <p className="muted">{sub}</p>}
      </div>
      {action && <div className="row-actions">{action}</div>}
    </header>
  );
}

const ALERT_ICONS = {
  warning: AlertTriangle,
  danger: AlertTriangle,
  info: Info,
  success: CheckCircle,
};

export function Alert({ variant = 'warning', title, children, action, style }) {
  const Icon = ALERT_ICONS[variant];
  return (
    <div
      className={`alert tone-${variant}`}
      role={variant === 'danger' ? 'alert' : 'status'}
      style={style}
    >
      <Icon size={19} aria-hidden="true" />
      <div className="alert-text">
        {title && <strong>{title}</strong>}
        {children && <p>{children}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={24} aria-hidden="true" />}
      <strong>{title}</strong>
      {description && <p>{description}</p>}
      {action}
    </div>
  );
}

export function Loading({ text = 'Carregando…' }) {
  return (
    <div className="loading-state" role="status">
      <span className="loading-spinner" aria-hidden="true" />
      {text}
    </div>
  );
}
