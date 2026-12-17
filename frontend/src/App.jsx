import { Routes, Route, NavLink, Link, useLocation, useNavigate, Navigate } from 'react-router-dom';
import {
  Bell,
  Car,
  ChevronRight,
  CreditCard,
  FileText,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Users,
  Wrench,
} from 'lucide-react';
import { Component, lazy, Suspense, useEffect, useState } from 'react';
import api from './services/api.js';
import { Alert, Btn, EmptyState, Loading, Modal } from './components/ui/index.jsx';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Veiculos = lazy(() => import('./pages/Veiculos'));
const Motoristas = lazy(() => import('./pages/Motoristas'));
const Pagamentos = lazy(() => import('./pages/Pagamentos'));
const Manutencoes = lazy(() => import('./pages/Manutencoes'));
const Locacoes = lazy(() => import('./pages/Locacoes'));
const Login = lazy(() => import('./pages/Login'));
const EntityDetails = lazy(() => import('./pages/EntityDetails'));
const GlobalSearch = lazy(() => import('./components/GlobalSearch'));
const OperationalAlerts = lazy(() => import('./components/OperationalAlerts'));

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Visão geral', group: 'Painel' },
  { to: '/veiculos', icon: Car, label: 'Veículos', group: 'Operações' },
  { to: '/motoristas', icon: Users, label: 'Motoristas', group: 'Operações' },
  { to: '/locacoes', icon: FileText, label: 'Locações', group: 'Operações' },
  { to: '/manutencoes', icon: Wrench, label: 'Manutenções', group: 'Operações' },
  { to: '/pagamentos', icon: CreditCard, label: 'Pagamentos', group: 'Gestão' },
];

function PageLoading() {
  return <Loading text="Carregando página…" />;
}

class PageBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <Alert
        variant="danger"
        title="Não foi possível abrir esta página"
        action={
          <Btn variant="secondary" onClick={() => window.location.reload()}>
            Recarregar página
          </Btn>
        }
      >
        Recarregue a página para buscar os arquivos atualizados.
      </Alert>
    );
  }
}

function Navigation({ onNavigate, collapsed }) {
  return (
    <nav aria-label="Navegação principal" className="shell-nav">
      {[...new Set(NAV.map(({ group }) => group))].map((group) => (
        <div className="shell-nav-group" key={group}>
          <p>{group}</p>
          {NAV.filter((entry) => entry.group === group).map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onNavigate}
              aria-label={label}
              title={collapsed ? label : undefined}
            >
              <Icon size={17} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </div>
      ))}
    </nav>
  );
}

function SessionActions({ username, onLogout, signingOut }) {
  return (
    <div className="shell-account">
      <div className="shell-initial" aria-hidden="true">
        {username.slice(0, 1).toUpperCase()}
      </div>
      <div className="shell-user">
        <strong>{username}</strong>
      </div>
      <Btn
        variant="ghost"
        className="icon-btn"
        onClick={onLogout}
        disabled={signingOut}
        title="Sair da sessão"
        aria-label="Sair da sessão"
      >
        <LogOut size={17} aria-hidden="true" />
      </Btn>
    </div>
  );
}

function ProtectedLayout({ user }) {
  const location = useLocation();
  const navigate = useNavigate();
  const [overlay, setOverlay] = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [recent, setRecent] = useState([]);
  const [signingOut, setSigningOut] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const current = NAV.find(
    ({ to }) => location.pathname === to || location.pathname.startsWith(to + '/'),
  );
  const detail = current && current.to !== location.pathname;
  const closeOverlay = () => setOverlay(null);

  useEffect(() => {
    setOverlay(null);
    window.scrollTo(0, 0);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = (event) => {
      if (event.matches)
        setOverlay((currentOverlay) => (currentOverlay === 'menu' ? null : currentOverlay));
    };
    const onShortcut = (event) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (!document.querySelector('dialog[open]')) setOverlay('search');
    };
    desktop.addEventListener('change', closeOnDesktop);
    window.addEventListener('keydown', onShortcut);
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      window.removeEventListener('keydown', onShortcut);
    };
  }, []);

  const handleLogout = async () => {
    setSigningOut(true);
    setLogoutError(false);
    try {
      await api.logout();
      window.location.assign('/login');
    } catch {
      closeOverlay();
      setLogoutError(true);
      setSigningOut(false);
    }
  };

  const runCommand = (to, id) => {
    if (id) setRecent((entries) => [id, ...entries.filter((entry) => entry !== id)].slice(0, 4));
    closeOverlay();
    navigate(to);
  };

  const account = (
    <SessionActions username={user.username} onLogout={handleLogout} signingOut={signingOut} />
  );

  return (
    <div className={'app-shell' + (collapsed ? ' shell-collapsed' : '')}>
      <a className="skip-link" href="#conteudo">
        Ir para o conteúdo
      </a>
      <aside className="shell-sidebar" id="sidebar">
        <Link className="shell-brand" to="/" aria-label="WardFleets, visão geral">
          <img src="/brand/wardfleets-mark.png" alt="" width="32" height="32" />
          <span>WardFleets</span>
        </Link>
        <Navigation collapsed={collapsed} />
        {account}
      </aside>

      {overlay === 'menu' && (
        <Modal id="menu-principal" title="Navegação" onClose={closeOverlay} placement="nav">
          <Navigation onNavigate={closeOverlay} />
          {account}
        </Modal>
      )}
      <PageBoundary key={location.pathname + '-overlays'}>
        <Suspense
          fallback={
            overlay ? (
              <span className="sr-only" role="status">
                Carregando janela…
              </span>
            ) : null
          }
        >
          {overlay === 'search' && (
            <GlobalSearch
              navigation={NAV}
              recent={recent}
              onSelect={runCommand}
              onClose={closeOverlay}
            />
          )}
          {overlay === 'alerts' && <OperationalAlerts onClose={closeOverlay} />}
        </Suspense>
      </PageBoundary>

      <div className="shell-body">
        <header className="shell-header">
          <Btn
            variant="ghost"
            className="icon-btn shell-menu"
            aria-label="Abrir menu de navegação"
            aria-haspopup="dialog"
            aria-expanded={overlay === 'menu'}
            onClick={() => setOverlay('menu')}
          >
            <Menu size={20} aria-hidden="true" />
          </Btn>
          <Btn
            variant="ghost"
            className="icon-btn shell-collapse"
            aria-label={collapsed ? 'Expandir barra lateral' : 'Recolher barra lateral'}
            aria-controls="sidebar"
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((value) => !value)}
          >
            {collapsed ? (
              <PanelLeftOpen size={18} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={18} aria-hidden="true" />
            )}
          </Btn>
          <nav aria-label="Caminho da página" className="shell-breadcrumb">
            <ol>
              <li className="shell-context">Operação</li>
              <li className="shell-context">
                <ChevronRight size={14} aria-hidden="true" />
              </li>
              {detail ? (
                <>
                  <li>
                    <Link to={current.to}>{current.label}</Link>
                  </li>
                  <li>
                    <ChevronRight size={14} aria-hidden="true" />
                  </li>
                  <li aria-current="page">Detalhes</li>
                </>
              ) : (
                <li aria-current="page">{current?.label ?? 'Página'}</li>
              )}
            </ol>
          </nav>
          <div className="shell-tools">
            <button
              type="button"
              className="shell-search"
              aria-label="Pesquisa global"
              aria-haspopup="dialog"
              aria-keyshortcuts="Control+K Meta+K"
              onClick={() => setOverlay('search')}
            >
              <Search size={16} aria-hidden="true" />
              <span>Pesquisar</span>
              <kbd>Ctrl K</kbd>
            </button>
            <Btn
              variant="ghost"
              className="icon-btn"
              aria-label="Alertas operacionais"
              aria-haspopup="dialog"
              onClick={() => setOverlay('alerts')}
            >
              <Bell size={18} aria-hidden="true" />
            </Btn>
          </div>
        </header>

        <main className="shell-content" id="conteudo" tabIndex={-1}>
          {logoutError && (
            <Alert variant="danger" title="Não foi possível sair da sessão">
              Verifique a conexão e tente sair novamente.
            </Alert>
          )}
          <PageBoundary key={location.pathname}>
            <Suspense fallback={<PageLoading />}>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/veiculos" element={<Veiculos />} />
                <Route path="/veiculos/:id" element={<EntityDetails kind="vehicle" />} />
                <Route path="/motoristas" element={<Motoristas />} />
                <Route path="/motoristas/:id" element={<EntityDetails kind="driver" />} />
                <Route path="/locacoes" element={<Locacoes />} />
                <Route path="/pagamentos" element={<Pagamentos />} />
                <Route path="/manutencoes" element={<Manutencoes />} />
                <Route
                  path="*"
                  element={
                    <EmptyState
                      title="Página não encontrada"
                      action={
                        <Link className="section-link" to="/">
                          Voltar à visão geral
                        </Link>
                      }
                    />
                  }
                />
              </Routes>
            </Suspense>
          </PageBoundary>
        </main>
      </div>
    </div>
  );
}

export default function App() {
  const location = useLocation();
  const [session, setSession] = useState({ loading: true });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    let request = 0;
    const checkAuth = async () => {
      const id = ++request;
      try {
        const { user } = await api.me();
        if (active && request === id) setSession({ user });
      } catch (error) {
        if (active && request === id) setSession({ error });
      }
    };
    checkAuth();
    const expire = () => {
      request += 1;
      setSession({ expired: true });
    };
    window.addEventListener('auth-expired', expire);
    return () => {
      active = false;
      window.removeEventListener('auth-expired', expire);
    };
  }, [attempt]);

  if (session.loading) return <PageLoading />;
  if (session.error && session.error.status !== 401 && location.pathname !== '/login') {
    return (
      <main className="session-message">
        <Alert
          variant="danger"
          title={
            session.error.status === 403
              ? 'Acesso indisponível para esta conta'
              : 'Não foi possível verificar a sessão'
          }
          action={
            <Btn
              variant="secondary"
              onClick={() => {
                setSession({ loading: true });
                setAttempt((value) => value + 1);
              }}
            >
              Tentar novamente
            </Btn>
          }
        >
          {session.error.status === 403
            ? 'Confira suas permissões de acesso.'
            : 'Verifique a conexão com o servidor.'}
        </Alert>
      </main>
    );
  }

  return (
    <PageBoundary key={session.user ? 'authenticated' : 'guest'}>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route
            path="/login"
            element={
              session.user ? (
                <Navigate to={location.state?.returnTo ?? '/'} replace />
              ) : (
                <Login onLogin={(user) => setSession({ user })} />
              )
            }
          />
          <Route
            path="/*"
            element={
              session.user ? (
                <ProtectedLayout user={session.user} />
              ) : (
                <Navigate
                  to="/login"
                  replace
                  state={{
                    returnTo: location.pathname + location.search,
                    expired: session.expired,
                  }}
                />
              )
            }
          />
        </Routes>
      </Suspense>
    </PageBoundary>
  );
}
