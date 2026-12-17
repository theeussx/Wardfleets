import { useState } from 'react';
import { Button } from '../arc/button/button.tsx';
import { Alert, Modal } from './index.jsx';

export function FormModal({
  children,
  onClose,
  onSubmit,
  submitLabel,
  pending = false,
  disabled = false,
  variant = 'primary',
  focusCancel = false,
  ...props
}) {
  return (
    <Modal
      {...props}
      dismissible={!pending}
      onClose={onClose}
      onSubmit={(event) => {
        event.preventDefault();
        if (!pending && !disabled) onSubmit();
      }}
      footer={
        <>
          <Button
            variant="secondary"
            type="button"
            data-modal-initial-focus={focusCancel ? '' : undefined}
            onClick={onClose}
            disabled={pending}
          >
            Cancelar
          </Button>
          <Button
            className="modal-submit"
            type="submit"
            variant={variant}
            loading={pending}
            disabled={disabled}
          >
            {submitLabel}
          </Button>
        </>
      }
    >
      {children}
    </Modal>
  );
}

export function ConfirmDialog({ confirmation, onClose }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');

  const confirm = async () => {
    setError('');
    setPending(true);
    try {
      await confirmation.onConfirm();
      onClose();
    } catch (failure) {
      setError(failure.message);
      setPending(false);
    }
  };

  return (
    <FormModal
      title={confirmation.title}
      submitLabel={confirmation.label}
      variant={confirmation.variant}
      onClose={onClose}
      onSubmit={confirm}
      pending={pending}
      width={440}
      focusCancel
    >
      <div className="modal-confirm-body">
        <p>{confirmation.details}</p>
        {error && (
          <Alert variant="danger" title="Não foi possível concluir">
            {error}
          </Alert>
        )}
      </div>
    </FormModal>
  );
}
