import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
import { AlertCircle, ArrowUpRight, LockKeyhole, LogIn, Radio, ShieldCheck, Truck } from 'lucide-react';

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

  return (
    <main className="login-page">
      <section className="login-showcase" aria-label="Sobre o WardFleets">
        <div className="login-brand">
          <span className="brand-mark"><Truck size={18} strokeWidth={2.4} /></span>
          <span>WardFleets</span>
        </div>
        <div className="showcase-copy">
          <p className="eyebrow"><Radio size={14} /> OPERAÇÃO EM MOVIMENTO</p>
          <h1>Controle a frota.<br /><em>Ganhe clareza.</em></h1>
          <p>Uma visão simples para acompanhar veículos, motoristas, locações e a saúde financeira da sua operação.</p>
        </div>
        <div className="showcase-stats" aria-label="Recursos do sistema">
          <div><strong>01</strong><span>Frota em um só lugar</span></div>
          <div><strong>02</strong><span>Alertas que pedem atenção</span></div>
          <div><strong>03</strong><span>Rotina mais previsível</span></div>
        </div>
        <span className="showcase-orbit orbit-one" aria-hidden="true" />
        <span className="showcase-orbit orbit-two" aria-hidden="true" />
      </section>

      <section className="login-panel">
        <div className="login-card">
          <div className="mobile-brand login-brand">
            <span className="brand-mark"><Truck size={18} strokeWidth={2.4} /></span>
            <span>WardFleets</span>
          </div>
          <div className="login-heading">
            <span className="login-kicker"><LockKeyhole size={14} /> Área protegida</span>
            <h2>Bem-vindo de volta</h2>
            <p>Entre para acessar a operação da sua frota.</p>
          </div>

          {error && (
            <div className="login-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="login-form">
            <label>
              <span>Usuário</span>
              <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Seu usuário" autoComplete="username" required />
            </label>
            <label>
              <span>Senha</span>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Sua senha" autoComplete="current-password" required />
            </label>
            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? 'Entrando...' : 'Entrar no painel'}
              <LogIn size={17} aria-hidden="true" />
            </button>
          </form>

          <div className="login-trust"><ShieldCheck size={15} /> Seus dados são protegidos nesta sessão.</div>
          <a className="login-backlink" href="https://theeussx.online/" target="_blank" rel="noreferrer">Conheça o projeto <ArrowUpRight size={14} /></a>
        </div>
      </section>

      <style>{`
        .login-page { min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1.15fr) minmax(420px, .85fr); background: #09111f; color: #f4f7fb; }
        .login-showcase { position: relative; overflow: hidden; display: flex; flex-direction: column; justify-content: space-between; min-height: 100vh; padding: 42px clamp(32px, 7vw, 112px); background: radial-gradient(circle at 80% 25%, rgba(38,198,176,.15), transparent 32%), linear-gradient(145deg, #0e1d31, #09111f 68%); border-right: 1px solid #263751; }
        .login-brand { position: relative; z-index: 2; display: inline-flex; align-items: center; gap: 11px; width: fit-content; color: #f4f7fb; font: 750 19px/1 'Syne', sans-serif; letter-spacing: -.03em; }
        .brand-mark { display: inline-flex; align-items: center; justify-content: center; width: 35px; height: 35px; border-radius: 11px; color: #06141a; background: linear-gradient(145deg, #43dfc7, #26a998); box-shadow: 0 10px 30px rgba(38,198,176,.2); }
        .showcase-copy { position: relative; z-index: 2; max-width: 590px; margin: auto 0; padding: 70px 0; }
        .eyebrow, .login-kicker { display: inline-flex; align-items: center; gap: 8px; margin: 0 0 22px; color: #43dfc7; font-size: 11px; font-weight: 750; letter-spacing: .14em; }
        .showcase-copy h1 { max-width: 650px; margin: 0; font: 750 clamp(48px, 6vw, 88px)/.98 'Syne', sans-serif; letter-spacing: -.065em; }
        .showcase-copy h1 em { color: #43dfc7; font-style: normal; }
        .showcase-copy > p:not(.eyebrow) { max-width: 430px; margin: 28px 0 0; color: #91a1b7; font-size: 17px; line-height: 1.65; }
        .showcase-stats { position: relative; z-index: 2; display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px; max-width: 620px; padding-top: 22px; border-top: 1px solid rgba(144,165,196,.18); }
        .showcase-stats div { display: flex; flex-direction: column; gap: 8px; }
        .showcase-stats strong { color: #f4b942; font: 700 13px 'Syne', sans-serif; }
        .showcase-stats span { color: #91a1b7; font-size: 12px; line-height: 1.35; }
        .showcase-orbit { position: absolute; width: 390px; height: 390px; border: 1px solid rgba(67,223,199,.14); border-radius: 50%; transform: rotate(-18deg); }
        .orbit-one { right: -170px; top: 14%; }
        .orbit-two { right: -80px; top: 25%; width: 280px; height: 280px; border-color: rgba(244,185,66,.14); }
        .login-panel { display: flex; align-items: center; justify-content: center; padding: 40px clamp(24px, 5vw, 84px); background: #09111f; }
        .login-card { width: min(100%, 420px); }
        .mobile-brand { display: none; margin-bottom: 56px; }
        .login-heading { margin-bottom: 30px; }
        .login-heading h2 { margin: 0; font: 750 32px/1.1 'Syne', sans-serif; letter-spacing: -.045em; }
        .login-heading p { margin: 11px 0 0; color: #91a1b7; font-size: 14px; line-height: 1.55; }
        .login-kicker { margin-bottom: 16px; color: #f4b942; font-size: 10px; }
        .login-form { display: flex; flex-direction: column; gap: 17px; }
        .login-form label { display: flex; flex-direction: column; gap: 8px; color: #b8c5d6; font-size: 12px; font-weight: 650; }
        .login-form input { width: 100%; border: 1px solid #263751; border-radius: 11px; padding: 13px 14px; background: #0f1b2e; color: #f4f7fb; transition: border-color .2s, box-shadow .2s; }
        .login-form input:focus { border-color: #26c6b0; box-shadow: 0 0 0 4px rgba(38,198,176,.12); outline: none; }
        .login-submit { display: inline-flex; align-items: center; justify-content: center; gap: 10px; min-height: 48px; margin-top: 7px; border: 0; border-radius: 11px; background: #26c6b0; color: #06141a; font-weight: 750; cursor: pointer; transition: transform .2s, filter .2s; }
        .login-submit:disabled { cursor: wait; opacity: .65; }
        .login-error { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 18px; padding: 12px 13px; border: 1px solid rgba(240,113,120,.3); border-radius: 11px; background: rgba(240,113,120,.1); color: #ffb1b4; font-size: 13px; line-height: 1.45; }
        .login-trust { display: flex; align-items: center; gap: 8px; margin-top: 22px; color: #71839d; font-size: 11px; }
        .login-backlink { display: inline-flex; align-items: center; gap: 5px; margin-top: 34px; color: #43dfc7; font-size: 12px; text-decoration: none; }
        .login-backlink:hover { color: #8af5e4; }
        @media (max-width: 820px) { .login-page { display: block; } .login-showcase { display: none; } .login-panel { min-height: 100vh; padding: 32px 24px; } .mobile-brand { display: inline-flex; } }
      `}</style>
    </main>
  );
}
