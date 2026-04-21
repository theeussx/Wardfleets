import { Routes, Route, NavLink, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Car, Users, CreditCard, Wrench, FileText, ChevronRight, Zap, LogOut } from 'lucide-react';
import { useState, useEffect } from 'react';
import Dashboard from './pages/Dashboard';
import Veiculos from './pages/Veiculos';
import Motoristas from './pages/Motoristas';
import Pagamentos from './pages/Pagamentos';
import Manutencoes from './pages/Manutencoes';
import Locacoes from './pages/Locacoes';
import Login from './pages/Login';

const NAV = [
  { to: '/',            icon: LayoutDashboard, label: 'Dashboard'   },
  { to: '/veiculos',    icon: Car,             label: 'Veículos'    },
  { to: '/motoristas',  icon: Users,           label: 'Motoristas'  },
  { to: '/locacoes',    icon: FileText,        label: 'Locações'    },
  { to: '/pagamentos',  icon: CreditCard,      label: 'Pagamentos'  },
  { to: '/manutencoes', icon: Wrench,          label: 'Manutenções' },
];

// Componente para proteger rotas autenticadas
function ProtectedLayout() {
  const location = useLocation();
  const [user, setUser] = useState(null);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const current = NAV.find(n => n.to === '/' ? location.pathname === '/' : location.pathname.startsWith(n.to));

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  return (
    <div style={{display:'flex',height:'100vh',overflow:'hidden',background:'#020617'}}>
      <aside style={{width:232,flexShrink:0,borderRight:'1px solid #1e293b',display:'flex',flexDirection:'column',background:'#0f172a'}}>
        <div style={{padding:'20px 24px',borderBottom:'1px solid #1e293b'}}>
          <div style={{display:'flex',alignItems:'center',gap:8}}>
            <div style={{width:32,height:32,borderRadius:8,background:'#22c55e',display:'flex',alignItems:'center',justifyContent:'center'}}>
              <Zap size={16} color="#fff" />
            </div>
            <span style={{fontFamily:'Syne,sans-serif',fontSize:18,fontWeight:700,color:'#f1f5f9'}}>WardizittoFleets</span>
          </div>
          <p style={{fontSize:11,color:'#475569',marginTop:4,marginLeft:40}}>Gestão de Frotas</p>
        </div>
        <nav style={{flex:1,padding:'12px 12px',overflowY:'auto'}}>
          {NAV.map(({to,icon:Icon,label}) => (
            <NavLink key={to} to={to} end={to==='/'} style={({isActive})=>({
              display:'flex',alignItems:'center',gap:10,padding:'10px 12px',
              borderRadius:8,fontSize:13,fontWeight:500,textDecoration:'none',
              marginBottom:2,transition:'all .15s',
              background: isActive ? 'rgba(34,197,94,.12)' : 'transparent',
              color: isActive ? '#4ade80' : '#94a3b8',
              border: isActive ? '1px solid rgba(34,197,94,.25)' : '1px solid transparent',
            })}>
              <Icon size={16} />{label}
            </NavLink>
          ))}
        </nav>
        <div style={{padding:'12px 16px',borderTop:'1px solid #1e293b',display:'flex',flexDirection:'column',gap:8}}>
          <div style={{fontSize:11,color:'#94a3b8',paddingBottom:8,borderBottom:'1px solid #1e293b'}}>
            <p style={{margin:'0 0 4px 0',color:'#64748b'}}>Conectado como:</p>
            <p style={{margin:0,fontWeight:600}}>{user?.username || 'Admin'}</p>
          </div>
          <button
            onClick={handleLogout}
            style={{
              display:'flex',alignItems:'center',justifyContent:'center',gap:8,
              padding:'8px 12px',fontSize:12,fontWeight:500,
              background:'rgba(239,68,68,.1)',color:'#fca5a5',
              border:'1px solid rgba(239,68,68,.3)',borderRadius:6,
              cursor:'pointer',transition:'all .15s'
            }}
            onMouseEnter={(e) => {
              e.target.style.background = 'rgba(239,68,68,.2)';
            }}
            onMouseLeave={(e) => {
              e.target.style.background = 'rgba(239,68,68,.1)';
            }}
          >
            <LogOut size={14} />
            Sair
          </button>
        </div>
      </aside>
      <main style={{flex:1,display:'flex',flexDirection:'column',overflow:'hidden'}}>
        <header style={{height:52,borderBottom:'1px solid #1e293b',background:'rgba(15,23,42,.9)',display:'flex',alignItems:'center',padding:'0 24px',gap:6,flexShrink:0}}>
          <span style={{fontSize:13,color:'#475569'}}>WardizittoFleets</span>
          <ChevronRight size={13} color="#334155" />
          <span style={{fontSize:13,color:'#cbd5e1',fontWeight:500}}>{current?.label}</span>
        </header>
        <div style={{flex:1,overflowY:'auto',padding:24}}>
          <Routes>
            <Route path="/"             element={<Dashboard />} />
            <Route path="/veiculos/*"   element={<Veiculos />} />
            <Route path="/motoristas/*" element={<Motoristas />} />
            <Route path="/locacoes/*"   element={<Locacoes />} />
            <Route path="/pagamentos/*" element={<Pagamentos />} />
            <Route path="/manutencoes/*"element={<Manutencoes />} />
          </Routes>
        </div>
      </main>
    </div>
  );
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    setIsAuthenticated(!!token);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '100vh',
        background: '#020617',
        color: '#fff',
      }}>
        Carregando...
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={isAuthenticated ? <Navigate to="/" /> : <Login />} />
      <Route path="/*" element={isAuthenticated ? <ProtectedLayout /> : <Navigate to="/login" />} />
    </Routes>
  );
}
