import { Routes, Route, NavLink, useLocation, Navigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Car,
  Users,
  CreditCard,
  Wrench,
  FileText,
  LogOut,
  Menu,
  X,
  ChevronRight,
} from 'lucide-react';
import { lazy, Suspense, useEffect, useState } from 'react';
import api from './services/api.js';
import { tokens } from './design-tokens.js';

// ── Lazy pages ───────────────────────────────────────────────────
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Veiculos = lazy(() => import('./pages/Veiculos'));
const Motoristas = lazy(() => import('./pages/Motoristas'));
const Pagamentos = lazy(() => import('./pages/Pagamentos'));
const Manutencoes = lazy(() => import('./pages/Manutencoes'));
const Locacoes = lazy(() => import('./pages/Locacoes'));
const Login = lazy(() => import('./pages/Login'));

// ── Navigation config ────────────────────────────────────────────
const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/veiculos', icon: Car, label: 'Veículos' },
  { to: '/motoristas', icon: Users, label: 'Motoristas' },
  { to: '/locacoes', icon: FileText, label: 'Locações' },
  { to: '/pagamentos', icon: CreditCard, label: 'Pagamentos' },
  { to: '/manutencoes', icon: Wrench, label: 'Manutenções' },
];

// ── Page loading fallback ────────────────────────────────────────
function PageLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando WardFleets"
      className="page-loading"
    >
      Carregando página...
    </div>
  );
}

// ── Logo ─────────────────────────────────────────────────────────
function Logo({ className }) {
  return (
    <img
      src="/brand/wardfleets-logo-light.png"
      alt="WardFleets"
      style={{ display: 'block', width: '100%', maxWidth: 184, height: 'auto' }}
      className={className}
    />
  );
}

// ── Protected Layout (authenticated shell) ──────────────────────
function ProtectedLayout() {
  const location = useLocation();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    const storedUser = sessionStorage.getItem('user');
    if (storedUser) setUser(JSON.parse(storedUser));
  }, []);

  // Close sidebar on navigation (mobile)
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

  // ── Styles using tokens ────────────────────────────────────────
  const styles = {
    root: {
      display: 'flex',
      height: '100vh',
      overflow: 'hidden',
      background: 'var(--wf-bg)',
    },
    sidebar: {
      width: tokens.layout.sidebarWidth,
      flexShrink: 0,
      borderRight: '1px solid var(--wf-border)',
      display: 'flex',
      flexDirection: 'column',
      background: 'var(--wf-surface)',
      position: 'relative',
      top: 0,
      left: 0,
      height: '100%',
      zIndex: tokens.zIndex.drawer,
      transition: 'transform var(--wf-transition-base)',
    },
    sidebarHeader: {
      padding: `${tokens.space[5]}px ${tokens.space[6]}px`,
      borderBottom: '1px solid var(--wf-border)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    sidebarCloseBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: 'var(--wf-muted)',
      padding: tokens.space[1],
      display: 'none',
    },
    nav: {
      flex: 1,
      padding: `${tokens.space[3]}px ${tokens.space[3]}px`,
      overflowY: 'auto',
    },
    navLink: (isActive) => ({
      display: 'flex',
      alignItems: 'center',
      gap: tokens.space[3],
      padding: `${tokens.space[3]}px ${tokens.space[4]}px`,
      borderRadius: 'var(--wf-radius-lg)',
      fontSize: tokens.font.size.base,
      fontWeight: tokens.font.weight.medium,
      textDecoration: 'none',
      marginBottom: tokens.space[1],
      transition: 'background var(--wf-transition-fast), color var(--wf-transition-fast), border-color var(--wf-transition-fast)',
      background: isActive ? 'var(--wf-brand-primary-dim)' : 'transparent',
      color: isActive ? 'var(--wf-brand-primary-strong)' : 'var(--wf-muted)',
      border: isActive ? '1px solid var(--wf-brand-primary-dim-strong)' : '1px solid transparent',
    }),
    userSection: {
      padding: `${tokens.space[3]}px ${tokens.space[4]}px`,
      borderTop: '1px solid var(--wf-border)',
      display: 'flex',
      flexDirection: 'column',
      gap: tokens.space[2],
    },
    userInfo: {
      fontSize: tokens.font.size.xs,
      color: 'var(--wf-muted)',
      paddingBottom: tokens.space[2],
      borderBottom: '1px solid var(--wf-border)',
    },
    logoutBtn: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: tokens.space[2],
      padding: `${tokens.space[2]}px ${tokens.space[3]}px`,
      fontSize: tokens.font.size.sm,
      fontWeight: tokens.font.weight.medium,
      background: 'var(--wf-danger-dim)',
      color: 'var(--wf-danger-strong)',
      border: '1px solid var(--wf-danger-dim-strong)',
      borderRadius: 'var(--wf-radius-md)',
      cursor: 'pointer',
      transition: 'background var(--wf-transition-fast), border-color var(--wf-transition-fast), color var(--wf-transition-fast)',
    },
    main: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      minWidth: 0,
    },
    header: {
      height: tokens.layout.headerHeight,
      borderBottom: '1px solid var(--wf-border)',
      background: 'rgba(17,28,47,0.92)',
      backdropFilter: 'blur(8px)',
      display: 'flex',
      alignItems: 'center',
      padding: `0 ${tokens.space[4]}px`,
      gap: tokens.space[3],
      flexShrink: 0,
    },
    hamburgerBtn: {
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: 'var(--wf-muted)',
      padding: tokens.space[1],
      display: 'none',
      flexShrink: 0,
    },
    breadcrumb: {
      fontSize: tokens.font.size.sm,
      color: 'var(--wf-muted-strong)',
      fontWeight: tokens.font.weight.medium,
    },
    breadcrumbSep: {
      fontSize: tokens.font.size.sm,
      color: 'var(--wf-muted-strong)',
    },
    pageTitle: {
      fontSize: tokens.font.size.sm,
      color: 'var(--wf-text-secondary)',
      fontWeight: tokens.font.weight.semibold,
    },
    statusBadge: {
      marginLeft: 'auto',
      display: 'flex',
      alignItems: 'center',
      gap: tokens.space[2],
      background: 'var(--wf-success-dim)',
      border: '1px solid var(--wf-success-dim-strong)',
      padding: `${tokens.space[1]}px ${tokens.space[3]}px`,
      borderRadius: 'var(--wf-radius-full)',
    },
    statusDot: {
      width: 6,
      height: 6,
      borderRadius: '50%',
      background: 'var(--wf-success-strong)',
      display: 'inline-block',
    },
    statusText: {
      fontSize: tokens.font.size.xs,
      color: 'var(--wf-success-strong)',
      fontWeight: tokens.font.weight.semibold,
    },
    content: {
      flex: 1,
      overflowY: 'auto',
      padding: tokens.space[6],
    },
    footer: {
      marginTop: tokens.space[8],
      paddingTop: tokens.space[4],
      borderTop: '1px solid var(--wf-border-soft)',
    },
    bottomNav: {
      display: 'none',
      borderTop: '1px solid var(--wf-border)',
      background: 'var(--wf-surface)',
      padding: `${tokens.space[2]}px 0 ${tokens.space[1]}px`,
    },
    bottomNavLink: (isActive) => ({
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: tokens.space[1],
      padding: `${tokens.space[2]}px ${tokens.space[1]}px`,
      flex: 1,
      textDecoration: 'none',
      color: isActive ? 'var(--wf-brand-primary-strong)' : 'var(--wf-muted-strong)',
      fontSize: tokens.font.size.xs,
      fontWeight: isActive ? tokens.font.weight.semibold : tokens.font.weight.normal,
      transition: 'color var(--wf-transition-fast)',
      minHeight: 44, // Touch target
    }),
    overlay: {
      position: 'fixed',
      inset: 0,
      background: 'rgba(0,0,0,0.6)',
      zIndex: tokens.zIndex.overlay,
      display: 'none',
    },
  };

  return (
    <div style={styles.root}>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          style={styles.overlay}
          className="mobile-overlay"
          aria-hidden="true"
        />
      )}

      {/* Sidebar / Drawer */}
      <aside
        style={styles.sidebar}
        className={`app-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}
        role="navigation"
        aria-label="Navegação principal"
      >
        <div style={styles.sidebarHeader}>
          <Logo />
          <button
            aria-label="Fechar menu"
            onClick={() => setSidebarOpen(false)}
            style={styles.sidebarCloseBtn}
            className="sidebar-close-btn"
          >
            <X size={20} />
          </button>
        </div>

        <nav style={styles.nav}>
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => styles.navLink(isActive)}
              aria-current={location.pathname === to || (to !== '/' && location.pathname.startsWith(to)) ? 'page' : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div style={styles.userSection}>
          <div style={styles.userInfo}>
            <p style={{ margin: '0 0 var(--wf-space-1)', color: 'var(--wf-muted-strong)' }}>Conectado como</p>
            <p style={{ margin: 0, fontWeight: tokens.font.weight.semibold, color: 'var(--wf-text)' }}>{user?.username || 'Admin'}</p>
          </div>
          <button onClick={handleLogout} style={styles.logoutBtn} onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--wf-danger-dim-strong)'; e.currentTarget.style.borderColor = 'var(--wf-danger-strong)'; }} onMouseLeave={(e) => { e.currentTarget.style.background = 'var(--wf-danger-dim)'; e.currentTarget.style.borderColor = 'var(--wf-danger-dim-strong)'; }}>
            <LogOut size={16} aria-hidden="true" /> Sair
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={styles.main} role="main">
        {/* Header */}
        <header style={styles.header} role="banner">
          <button
            aria-label="Abrir menu de navegação"
            onClick={() => setSidebarOpen(true)}
            style={styles.hamburgerBtn}
            className="hamburger-btn"
          >
            <Menu size={22} />
          </button>

          <span style={styles.breadcrumb} className="breadcrumb-prefix">WardFleets</span>
          <span style={styles.breadcrumbSep} className="breadcrumb-sep" aria-hidden="true">›</span>
          <span style={styles.pageTitle}>{current?.label}</span>

          <div style={styles.statusBadge}>
            <span style={styles.statusDot} aria-hidden="true" />
            <span style={styles.statusText}>Operação online</span>
          </div>
        </header>

        {/* Content area */}
        <div style={styles.content} className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/veiculos/*" element={<Veiculos />} />
            <Route path="/motoristas/*" element={<Motoristas />} />
            <Route path="/locacoes/*" element={<Locacoes />} />
            <Route path="/pagamentos/*" element={<Pagamentos />} />
            <Route path="/manutencoes/*" element={<Manutencoes />} />
          </Routes>

          <footer className="app-footer" style={styles.footer}>
            <span>© {new Date().getFullYear()} WardFleets</span>
            <span>Gestão de frotas</span>
          </footer>
        </div>

        {/* Mobile bottom nav */}
        <nav style={styles.bottomNav} className="bottom-nav" aria-label="Navegação rápida">
          {NAV.map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => styles.bottomNavLink(isActive)}
              aria-current={location.pathname === to || (to !== '/' && location.pathname.startsWith(to)) ? 'page' : undefined}
            >
              <Icon size={20} aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </main>

      {/* Responsive CSS */}
      <style>{`
        @media (max-width: 768px) {
          .app-sidebar {
            position: fixed !important;
            transform: translateX(-100%) !important;
            height: 100vh !important;
            box-shadow: var(--wf-shadow-xl);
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
            display: flex !important;
          }
          .breadcrumb-prefix,
          .breadcrumb-sep {
            display: none !important;
          }
          .bottom-nav {
            display: flex !important;
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: ${tokens.zIndex.sticky};
            border-radius: var(--wf-radius-2xl) var(--wf-radius-2xl) 0 0;
            padding-bottom: max(${tokens.space[2]}px, env(safe-area-inset-bottom));
            box-shadow: 0 -4px 20px rgba(0,0,0,0.3);
          }
          .main-content {
            padding: var(--wf-space-4) !important;
            padding-bottom: calc(var(--wf-bottom-nav-height) + var(--wf-space-4)) !important;
          }
        }

        @media (max-width: 480px) {
          .bottom-nav {
            gap: 0;
          }
          .bottom-nav > * {
            flex: 1;
            padding: var(--wf-space-2) var(--wf-space-1) !important;
          }
        }
      `}</style>
    </div>
  );
}

// ── App Root ─────────────────────────────────────────────────────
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

    // Revalidate session when login changes in another tab
    window.addEventListener('storage', checkAuth);
    window.addEventListener('auth-change', checkAuth);

    return () => {
      window.removeEventListener('storage', checkAuth);
      window.removeEventListener('auth-change', checkAuth);
    };
  }, []);

  if (loading) {
    return (
      <>
        <PageLoading />
        <img
          className="brand-watermark"
          src="/brand-watermark.png"
          alt=""
          aria-hidden="true"
          draggable="false"
        />
      </>
    );
  }

  return (
    <>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/login" element={isAuthenticated ? <Navigate to="/" replace /> : <Login />} />
          <Route path="/*" element={isAuthenticated ? <ProtectedLayout /> : <Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
      <img
        className="brand-watermark"
        src="/brand-watermark.png"
        alt=""
        aria-hidden="true"
        draggable="false"
      />
    </>
  );
}