import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { LogIn } from 'lucide-react';
import { Alert, Btn, Input } from '../components/ui/index.jsx';
import './Login.css';
import api from '../services/api';

export default function Login({ onLogin }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.login(username, password);
      onLogin(response.user);
    } catch (err) {
      setError(err.message || 'Não foi possível entrar. Confira seus dados.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login">
      <section className="login-landmark" aria-label="WardFleets">
        <div className="shell-brand">
          <img src="/brand/wardfleets-mark.png" alt="" width="34" height="34" />
          <span>WardFleets</span>
        </div>
        <p>Gestão de frotas</p>
        <div className="login-road" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </section>
      <section className="login-access" aria-labelledby="login-title">
        <form onSubmit={handleSubmit} className="login-form">
          <header>
            <h1 id="login-title">Entrar no WardFleets</h1>
            {location.state?.expired && (
              <p className="muted">A sessão expirou. Entre novamente para continuar.</p>
            )}
          </header>
          <Input
            label="Usuário"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
            required
          />
          <Input
            label="Senha"
            name="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
          {error && (
            <Alert variant="danger" title="Não foi possível entrar">
              {error}
            </Alert>
          )}
          <Btn size="lg" type="submit" disabled={loading}>
            <LogIn size={18} aria-hidden="true" /> {loading ? 'Entrando…' : 'Entrar'}
          </Btn>
          {loading && (
            <span className="sr-only" role="status">
              Verificando credenciais
            </span>
          )}
        </form>
      </section>
    </main>
  );
}
