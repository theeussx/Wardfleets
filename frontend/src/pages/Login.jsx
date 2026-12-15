import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LockKeyhole, LogIn, ShieldCheck, ArrowUpRight, AlertCircle, Truck, Bell, Shield, CheckCircle2 } from 'lucide-react';
import api from '../services/api';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const response = await api.login(username, password);
      sessionStorage.setItem('user', JSON.stringify(response.user));
      window.dispatchEvent(new Event('storage'));
      window.dispatchEvent(new Event('auth-change'));
      navigate('/');
    } catch (err) {
      setError(err.message || 'Não foi possível entrar. Confira seus dados.');
    } finally {
      setLoading(false);
    }
  };

  const features = [
    { icon: Truck, title: 'Frota unificada', desc: 'Veículos, motoristas e locações em um só lugar' },
    { icon: Bell, title: 'Alertas acionáveis', desc: 'Saiba o que precisa de atenção hoje, sem ruído' },
    { icon: Shield, title: 'Operação previsível', desc: 'Manutenção, pagamentos e vencimentos sob controle' },
  ];

  return (
    <main className="login-page">
      <section className="login-showcase" aria-label="Sobre o WardFleets">
        <div className="showcase-bg" aria-hidden="true">
          <span className="orbit orbit-1" />
          <span className="orbit orbit-2" />
          <span className="orbit orbit-3" />
        </div>
        <div className="showcase-content">
          <div className="showcase-brand">
            <img src="/brand/wardfleets-logo-light.png" alt="WardFleets" />
          </div>
          <div className="showcase-copy">
            <p className="eyebrow"><LockKeyhole size={14} /> Centro de Operações de Frota</p>
            <h1>Controle a frota.<br /><em>Ganhe clareza.</em></h1>
            <p className="tagline">Acompanhe disponibilidade, manutenção, motoristas, locações e saúde financeira — tudo em uma visão operacional.</p>
            <ul className="feature-list" aria-label="Principais recursos">
              {features.map((f, i) => (
                <li key={i} className="feature-item">
                  <span className="feature-icon" aria-hidden="true"><f.icon size={20} /></span>
                  <div>
                    <strong>{f.title}</strong>
                    <span>{f.desc}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
          <footer className="showcase-footer">
            <span>© {new Date().getFullYear()} WardFleets</span>
            <span>Gestão de frotas</span>
          </footer>
        </div>
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="login-header">
            <img src="/brand/wardfleets-logo-light.png" alt="WardFleets" className="login-logo" />
            <div className="login-heading">
              <h2>Bem-vindo de volta</h2>
              <p>Entre para acessar a operação da sua frota.</p>
            </div>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <label className="field">
              <span className="field-label">Usuário</span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Seu usuário"
                autoComplete="username"
                required
                disabled={loading}
                className="field-input"
                aria-describedby={error ? 'login-error' : undefined}
              />
            </label>
            <label className="field">
              <span className="field-label">Senha</span>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Sua senha"
                autoComplete="current-password"
                required
                disabled={loading}
                className="field-input"
              />
            </label>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner" aria-hidden="true" />
                  Entrando...
                </>
              ) : (
                <>
                  Entrar no painel
                  <LogIn size={17} aria-hidden="true" />
                </>
              )}
            </button>
          </form>

          <div className="login-trust">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>Seus dados são protegidos nesta sessão.</span>
          </div>
          <a className="login-backlink" href="https://theeussx.online/" target="_blank" rel="noreferrer">
            Conheça o projeto <ArrowUpRight size={14} />
          </a>
        </div>
      </section>

      <style>{`
        .login-page {
          min-height: 100vh;
          display: grid;
          grid-template-columns: minmax(0, 1.15fr) minmax(420px, .85fr);
          background: var(--wf-bg);
          color: var(--wf-text);
          font-family: var(--wf-font-body);
        }

        /* ── Showcase (desktop) ──────────────────────────────────── */
        .login-showcase {
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          padding: clamp(40px, 6vh, 64px) clamp(32px, 7vw, 112px);
          background:
            radial-gradient(ellipse at 85% 20%, var(--wf-brand-primary-dim), transparent 40%),
            radial-gradient(ellipse at 15% 80%, var(--wf-warning-dim), transparent 35%),
            linear-gradient(155deg, #0b1426 0%, var(--wf-bg) 65%);
          border-right: 1px solid var(--wf-border);
        }

        .showcase-bg { position: absolute; inset: 0; z-index: 0; pointer-events: none; }
        .orbit {
          position: absolute;
          border: 1px solid transparent;
          border-radius: 50%;
          opacity: 0.5;
        }
        .orbit-1 {
          width: 420px; height: 420px;
          right: -180px; top: 8%;
          border-color: rgba(67,223,199,0.12);
          transform: rotate(-15deg);
        }
        .orbit-2 {
          width: 300px; height: 300px;
          right: -60px; top: 28%;
          border-color: rgba(244,185,66,0.1);
          transform: rotate(10deg);
        }
        .orbit-3 {
          width: 180px; height: 180px;
          left: -40px; bottom: 10%;
          border-color: rgba(108,168,255,0.08);
          transform: rotate(-25deg);
        }

        .showcase-content {
          position: relative;
          z-index: 1;
          display: flex;
          flex-direction: column;
          height: 100%;
          max-width: 640px;
        }

        .showcase-brand {
          width: min(100%, 220px);
          margin-bottom: clamp(24px, 4vh, 48px);
          opacity: 0.95;
        }
        .showcase-brand img { display: block; width: 100%; height: auto; }

        .showcase-copy { flex: 1; display: flex; flex-direction: column; justify-content: center; }

        .eyebrow {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin: 0 0 24px;
          color: var(--wf-brand-primary-strong);
          font-size: 11px;
          font-weight: 750;
          letter-spacing: 0.12em;
          text-transform: uppercase;
        }

        .showcase-copy h1 {
          margin: 0 0 20px;
          font: 750 clamp(42px, 5.5vw, 80px)/0.95 var(--wf-font-display);
          letter-spacing: -0.04em;
          color: var(--wf-text);
          max-width: 680px;
        }
        .showcase-copy h1 em {
          color: var(--wf-brand-primary-strong);
          font-style: normal;
        }

        .tagline {
          margin: 0 0 40px;
          max-width: 480px;
          color: var(--wf-muted);
          font-size: 16px;
          line-height: 1.7;
        }

        .feature-list {
          list-style: none;
          padding: 0;
          margin: 0 0 32px;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }
        .feature-item {
          display: flex;
          gap: 14px;
          padding: 16px 18px;
          background: rgba(255,255,255,0.02);
          border: 1px solid var(--wf-border-soft);
          border-radius: var(--wf-radius-xl);
          transition: border-color var(--wf-transition-fast), background var(--wf-transition-fast);
        }
        .feature-item:hover {
          border-color: var(--wf-brand-primary-dim-strong);
          background: var(--wf-brand-primary-dim);
        }
        .feature-icon {
          flex-shrink: 0;
          width: 40px;
          height: 40px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: var(--wf-brand-primary-dim);
          border-radius: var(--wf-radius-lg);
          color: var(--wf-brand-primary-strong);
        }
        .feature-item strong {
          display: block;
          color: var(--wf-text);
          font-size: 14px;
          font-weight: 600;
          margin-bottom: 4px;
        }
        .feature-item span {
          display: block;
          color: var(--wf-muted);
          font-size: 12px;
          line-height: 1.4;
        }

        .showcase-footer {
          margin-top: auto;
          padding-top: 24px;
          border-top: 1px solid var(--wf-border-soft);
          display: flex;
          justify-content: space-between;
          gap: 16px;
          color: var(--wf-muted-strong);
          font-size: 11px;
        }

        /* ── Login Panel ──────────────────────────────────────────── */
        .login-panel {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: clamp(32px, 5vh, 56px) clamp(24px, 5vw, 84px);
          background: var(--wf-bg);
        }

        .login-card {
          width: min(100%, 420px);
          animation: wf-slide-up 0.5s var(--wf-transition-base) both;
        }

        @keyframes wf-slide-up {
          from { opacity: 0; transform: translateY(16px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .login-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .login-logo {
          width: 180px;
          margin: 0 auto 24px;
          opacity: 0.9;
        }

        .login-heading h2 {
          margin: 0 0 10px;
          font: 750 30px/1.1 var(--wf-font-display);
          letter-spacing: -0.03em;
          color: var(--wf-text);
        }
        .login-heading p {
          margin: 0;
          color: var(--wf-muted);
          font-size: 14px;
          line-height: 1.55;
        }

        .login-form { display: flex; flex-direction: column; gap: 18px; }

        .field { display: flex; flex-direction: column; gap: 8px; }
        .field-label {
          color: var(--wf-text-secondary);
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.02em;
        }
        .field-input {
          width: 100%;
          height: 48px;
          border: 1px solid var(--wf-border);
          border-radius: var(--wf-radius-xl);
          padding: 0 16px;
          background: var(--wf-surface-sunken);
          color: var(--wf-text);
          font-size: 15px;
          font-family: var(--wf-font-body);
          transition: border-color var(--wf-transition-fast), box-shadow var(--wf-transition-fast), background var(--wf-transition-fast);
          outline: none;
        }
        .field-input::placeholder { color: var(--wf-muted-strong); }
        .field-input:hover { border-color: var(--wf-border-strong); }
        .field-input:focus {
          border-color: var(--wf-brand-primary);
          box-shadow: 0 0 0 4px var(--wf-brand-primary-dim);
          background: var(--wf-surface);
        }
        .field-input:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .btn-submit {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          height: 52px;
          margin-top: 4px;
          border: 0;
          border-radius: var(--wf-radius-xl);
          background: var(--wf-brand-primary);
          color: var(--wf-inverse);
          font-weight: 700;
          font-size: 15px;
          font-family: var(--wf-font-body);
          cursor: pointer;
          transition: transform var(--wf-transition-fast), filter var(--wf-transition-fast), box-shadow var(--wf-transition-fast);
        }
        .btn-submit:hover:not(:disabled) {
          filter: brightness(1.08);
          transform: translateY(-1px);
          box-shadow: 0 8px 24px rgba(38,198,176,0.25);
        }
        .btn-submit:active:not(:disabled) { transform: translateY(0); }
        .btn-submit:focus-visible {
          outline: 2px solid var(--wf-brand-primary-strong);
          outline-offset: 3px;
        }
        .btn-submit:disabled { cursor: wait; opacity: 0.65; }

        .spinner {
          width: 18px; height: 18px;
          border: 2px solid transparent;
          border-top-color: currentColor;
          border-radius: 50%;
          animation: wf-spin 0.7s linear infinite;
        }
        @keyframes wf-spin { to { transform: rotate(360deg); } }
        @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }

        .login-error {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          padding: 14px 16px;
          border: 1px solid var(--wf-danger-dim-strong);
          border-radius: var(--wf-radius-xl);
          background: var(--wf-danger-dim);
          color: var(--wf-danger-strong);
          font-size: 13px;
          line-height: 1.5;
        }

        .login-trust {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 24px;
          color: var(--wf-muted-strong);
          font-size: 12px;
        }

        .login-backlink {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          margin-top: 16px;
          color: var(--wf-brand-primary-strong);
          font-size: 13px;
          font-weight: 500;
          text-decoration: none;
          transition: color var(--wf-transition-fast);
        }
        .login-backlink:hover { color: var(--wf-brand-primary); }

        /* ── Mobile (≤820px) ─────────────────────────────────────── */
        @media (max-width: 820px) {
          .login-page { display: block; }
          .login-showcase { display: none; }
          .login-panel {
            min-height: 100vh;
            padding: clamp(28px, 6vh, 48px) 24px;
          }
          .login-card { animation: none; }
          .login-logo { width: 160px; margin-bottom: 20px; }
          .login-heading h2 { font-size: 28px; }
        }

        @media (max-width: 420px) {
          .login-panel { padding: 24px 16px; }
          .field-input { height: 44px; font-size: 16px; } /* prevents zoom on iOS */
          .btn-submit { height: 48px; }
        }
      `}</style>
    </main>
  );
}