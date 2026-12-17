import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Alert, Btn, Loading, Modal } from './ui/index.jsx';
import api from '../services/api.js';

export default function OperationalAlerts({ onClose }) {
  const [result, setResult] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    api.getDashboard().then(
      ({ alertas }) => {
        if (active) setResult({ alerts: alertas });
      },
      () => {
        if (active) setResult({ error: true });
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  const { inadimplentes, manutencoes_pendentes } = result?.alerts ?? {};
  return (
    <Modal title="Alertas operacionais" onClose={onClose} width={440}>
      {!result ? (
        <Loading text="Carregando alertas…" />
      ) : result.error ? (
        <Alert
          variant="danger"
          title="Não foi possível carregar os alertas"
          action={
            <Btn
              variant="secondary"
              onClick={() => {
                setResult(null);
                setAttempt((value) => value + 1);
              }}
            >
              Tentar novamente
            </Btn>
          }
        />
      ) : (
        <div className="operational-alerts">
          <Link to="/locacoes" onClick={onClose}>
            <span>Locações vencidas</span>
            <strong>{inadimplentes ?? 'Indisponível'}</strong>
          </Link>
          <Link to="/manutencoes" onClick={onClose}>
            <span>Chamados não concluídos</span>
            <strong>{manutencoes_pendentes ?? 'Indisponível'}</strong>
          </Link>
        </div>
      )}
    </Modal>
  );
}
