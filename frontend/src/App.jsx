import { Routes, Route, NavLink, useLocation, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  Users,
  CreditCard,
  Wrench,
  FileText,
  Zap,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import api from './services/api.js';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Veiculos = lazy(() => import('./pages/Veiculos'));
const Motoristas = lazy(() => import('./pages/Motoristas'));
const Pagamentos = lazy(() => import('./pages/Pagamentos'));
const Manutencoes = lazy(() => import('./pages/Manutencoes'));
const Locacoes = lazy(() => import('./pages/Locacoes'));
const Login = lazy(() => import('./pages/Login'));

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/veiculos', icon: Car, label: 'Veículos' },
  { to: '/motoristas', icon: Users, label: 'Motoristas' },
  { to: '/locacoes', icon: FileText, label: 'Locações' },
  { to: '/pagamentos', icon: CreditCard, label: 'Pagamentos' },
  { to: '/manutencoes', icon: Wrench, label: 'Manutenções' },
];

const C = {
  bg: '#09111f',
  surface: '#111c2f',
  border: '#263751',
  text: '#f4f7fb',
  muted: '#91a1b7',
  green: '#26c6b0',
};

function PageLoading() {
  return (
    <div
      role="status"
      aria-live="polite" aria-label="Carregando WardFleets"
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: C.bg,
        color: C.text,
      }}
    >
      Carregando página...
    </div>
  );
}

function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: 10,
          background: 'linear-gradient(145deg, #43dfc7, #26a998)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <Zap size={17} color="#06141a" strokeWidth={2.6} />
      </div>
      <div>
        <span
          style={{
            fontFamily: 'Syne,sans-serif',
            fontSize: 17,
            fontWeight: 750,
            color: C.text,
            display: 'block',
            lineHeight: 1.1,
          }}
        >
          WardFleets
        </span>
        <span style={{ fontSize: 9, color: '#71839d', letterSpacing: '0.12em' }}>OPERAÇÃO DE FROTAS</span>
      </div>
    </div>
  );
}

function ProtectedLayout() {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  // Fecha sidebar ao navegar no mobile
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const current = NAV.find((n) =>
    n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to),
  );

  const handleLogout = () => {
    api.logout().finally(() => {
      sessionStorage.removeItem('user');
      window.location.href = '/login';
    });
  };

  const navLinkStyle = (isActive) => ({
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 8,
    fontSize: 13,
    fontWeight: 500,
    textDecoration: 'none',
    marginBottom: 2,
    transition: 'all .15s',
    background: isActive ? 'rgba(38,198,176,.12)' : 'transparent',
    color: isActive ? '#43dfc7' : C.muted,
    border: isActive ? '1px solid rgba(38,198,176,.28)' : '1px solid transparent',
  });

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: C.bg }}>
      {/* ── Overlay mobile ── */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(0,0,0,.6)',
            zIndex: 40,
            display: 'none',
          }}
          className="mobile-overlay"
        />
      )}

      {/* ── Sidebar desktop + drawer mobile ── */}
      <aside
        style={{
          width: 232,
          flexShrink: 0,
          borderRight: `1px solid ${C.border}`,
          display: 'flex',
          flexDirection: 'column',
          background: C.surface,
          // Mobile: posição fixa com slide
          position: 'var(--sidebar-pos, relative)',
          top: 0,
          left: 0,
          height: '100%',
          zIndex: 50,
          transform: 'var(--sidebar-transform, none)',
          transition: 'transform .25s ease',
        }}
        className={`app-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}
      >
        <div
          style={{
            padding: '20px 24px',
            borderBottom: `1px solid ${C.border}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Logo />
          {/* Botão fechar só no mobile */}
          <button
            aria-label="Fechar menu"
            onClick={() => setSidebarOpen(false)}
            className="sidebar-close-btn"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: C.muted,
              padding: 4,
              display: 'none',
            }}
          >
            <X size={18} />
          </button>
        </div>

        <nav style={{ flex: 1, padding: '12px 12px', overflowY: 'auto' }}>
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => navLinkStyle(isActive)}
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div
          style={{
            padding: '12px 16px',
            borderTop: `1px solid ${C.border}`,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <div
            style={{
              fontSize: 11,
              color: C.muted,
              paddingBottom: 8,
              borderBottom: `1px solid ${C.border}`,
            }}
          >
            <p style={{ margin: '0 0 4px 0', color: '#64748b' }}>Conectado como:</p>
            <p style={{ margin: 0, fontWeight: 600 }}>{user?.username || 'Admin'}</p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              padding: '8px 12px',
              fontSize: 12,
              fontWeight: 500,
              background: 'rgba(239,68,68,.1)',
              color: '#fca5a5',
              border: '1px solid rgba(239,68,68,.3)',
              borderRadius: 6,
              cursor: 'pointer',
              transition: 'all .15s',
            }}
          >
            <LogOut size={14} /> Sair
          </button>
        </div>
      </aside>

      {/* ── Conteúdo principal ── */}
      <main
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          minWidth: 0,
        }}
      >
        {/* Header */}
        <header
          style={{
            height: 52,
            borderBottom: `1px solid ${C.border}`,
            background: 'rgba(17,28,47,.92)',
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
            gap: 10,
            flexShrink: 0,
          }}
        >
          {/* Botão hambúrguer — só aparece no mobile via CSS */}
          <button
            aria-label="Abrir menu"
            onClick={() => setSidebarOpen(true)}
            className="hamburger-btn"
            style={{
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: C.muted,
              padding: 4,
              display: 'none',
              flexShrink: 0,
            }}
          >
            <Menu size={20} />
          </button>
          <span
            style={{ fontSize: 13, color: '#475569', display: 'var(--breadcrumb-desktop, block)' }}
            className="breadcrumb-prefix"
          >
            WardFleets
          </span>
          <span
            style={{ fontSize: 13, color: '#475569', display: 'var(--breadcrumb-desktop, block)' }}
            className="breadcrumb-sep"
          >
            ›
          </span>
          <span style={{ fontSize: 13, color: '#cbd5e1', fontWeight: 600 }}>{current?.label}</span>
          <div
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              background: 'rgba(34,197,94,.1)',
              border: '1px solid rgba(38,198,176,.28)',
              padding: '4px 10px',
              borderRadius: 9999,
            }}
          >
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: '#22c55e',
                display: 'inline-block',
              }}
            />
            <span style={{ fontSize: 11, color: '#43dfc7', fontWeight: 600 }}>Operação online</span>
          </div>
        </header>

        {/* Área de conteúdo — padding-bottom no mobile para o bottom nav */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 24 }} className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/veiculos/*" element={<Veiculos />} />
            <Route path="/motoristas/*" element={<Motoristas />} />
            <Route path="/locacoes/*" element={<Locacoes />} />
            <Route path="/pagamentos/*" element={<Pagamentos />} />
            <Route path="/manutencoes/*" element={<Manutencoes />} />
          </Routes>
        </div>

        {/* ── Bottom Nav mobile ── */}
        <nav
          className="bottom-nav"
          style={{
            display: 'none',
            borderTop: `1px solid ${C.border}`,
            background: C.surface,
            padding: '6px 0 2px',
          }}
        >
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 3,
                padding: '6px 4px',
                flex: 1,
                textDecoration: 'none',
                color: isActive ? '#43dfc7' : '#475569',
                fontSize: 9,
                fontWeight: isActive ? 600 : 400,
                transition: 'color .15s',
              })}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </main>

      {/* ── CSS responsivo inline ── */}
      <style>{`
        @media (max-width: 768px) {
          .app-sidebar {
            position: fixed !important;
            transform: translateX(-100%) !important;
            height: 100% !important;
            z-index: 50 !important;
          }
          .app-sidebar.sidebar-open {
            transform: translateX(0) !important;
          }
          .mobile-overlay {
            display: block !important;
          }
          .sidebar-close-btn {
            display: block !important;
          }
          .hamburger-btn {
            display: block !important;
          }
          .breadcrumb-prefix, .breadcrumb-sep {
            display: none !important;
          }
          .bottom-nav {
            display: flex !important;
          }
          .main-content {
            padding: 16px !important;
            padding-bottom: 80px !important;
          }
        }
      `}</style>
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const result = await api.me();
        sessionStorage.setItem('user', JSON.stringify(result.user));
        setIsAuthenticated(true);
      } catch {
        sessionStorage.removeItem('user');
        setIsAuthenticated(false);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();

    // Revalida a sessão quando o login muda em outra aba
    window.addEventListener('storage', checkAuth);
    window.addEventListener('auth-change', checkAuth);

    // Cleanup
    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('auth-change', checkAuth);
    };
  }, []);

  if (loading) return <PageLoading />;

  return (
    <Suspense fallback={<PageLoading />}>
      <Routes>
        <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
        <Route
          path="/*"
          element={isAuthenticated ? <ProtectedLayout /> : <Navigate to="/login" />}
        />
      </Routes>
    </Suspense>
  );
}
