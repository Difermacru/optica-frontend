import { useState } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage      from './pages/LoginPage'
import PacientesPage  from './pages/PacientesPage'
import AgendaPage     from './pages/AgendaPage'
import InventarioPage from './pages/InventarioPage'
import VentasPage     from './pages/VentasPage'
import OrdenesPage    from './pages/OrdenesPage'
import ReportesPage   from './pages/ReportesPage'
import UsuariosPage   from './pages/UsuariosPage'

const TABS_POR_ROL = {
  admin: [
    { id: 'pacientes',  label: 'Pacientes',    icon: '👤' },
    { id: 'agenda',     label: 'Agenda',        icon: '📅' },
    { id: 'inventario', label: 'Inventario',    icon: '📦' },
    { id: 'ventas',     label: 'Ventas',        icon: '💰' },
    { id: 'ordenes',    label: 'Laboratorio',   icon: '🔬' },
    { id: 'reportes',   label: 'Reportes',      icon: '📊' },
    { id: 'usuarios',   label: 'Usuarios',      icon: '⚙️' },
  ],
  optometrista: [
    { id: 'pacientes', label: 'Pacientes',  icon: '👤' },
    { id: 'agenda',    label: 'Agenda',     icon: '📅' },
    { id: 'ordenes',   label: 'Laboratorio',icon: '🔬' },
  ],
  vendedor: [
    { id: 'inventario', label: 'Inventario', icon: '📦' },
    { id: 'ventas',     label: 'Ventas',     icon: '💰' },
    { id: 'ordenes',    label: 'Laboratorio',icon: '🔬' },
  ],
}

function AppInterna() {
  const { usuario, logout, loading } = useAuth()
  const [tab, setTab] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)' }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontSize: 40, marginBottom: 12 }}>👓</div>
        <p style={{ color: 'var(--gray-500)', fontFamily: 'var(--font-display)', fontSize: 18 }}>Cargando...</p>
      </div>
    </div>
  )

  if (!usuario) return (
    <LoginPage onLogin={(u) => {
      const tabs = TABS_POR_ROL[u.rol] || []
      setTab(tabs[0]?.id || 'pacientes')
    }} />
  )

  const tabs     = TABS_POR_ROL[usuario.rol] || []
  const tabActual = tab || tabs[0]?.id

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--cream)' }}>
      {/* ── Navbar ── */}
      <nav style={{
        background: 'var(--navy)',
        borderBottom: '2px solid var(--gold)',
        padding: '0 24px',
        display: 'flex',
        alignItems: 'center',
        minHeight: 60,
        position: 'sticky',
        top: 0,
        zIndex: 50,
        boxShadow: 'var(--shadow-md)',
      }}>
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 32 }}>
          <div style={{
            width: 34, height: 34, borderRadius: '50%',
            background: 'radial-gradient(circle at 35% 35%, #7ab3e8, #1a4a7a, #0d1b2a)',
            boxShadow: '0 0 10px rgba(122,179,232,0.4)',
            flexShrink: 0,
          }} />
          <div>
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: 16,
              fontWeight: 600,
              color: 'var(--white)',
              letterSpacing: '0.04em',
              lineHeight: 1.1,
            }}>
              PROYECCIÓN ÓPTICA
            </div>
            <div style={{
              fontSize: 9,
              color: 'var(--gold)',
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
              fontWeight: 500,
            }}>
              SALUD VISUAL
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', alignItems: 'center', flex: 1, gap: 2, overflowX: 'auto' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '18px 14px',
              border: 'none',
              cursor: 'pointer',
              fontWeight: tabActual === t.id ? 600 : 400,
              background: 'transparent',
              color: tabActual === t.id ? 'var(--gold)' : 'rgba(255,255,255,0.65)',
              fontSize: 13,
              letterSpacing: '0.02em',
              borderBottom: tabActual === t.id ? '2px solid var(--gold)' : '2px solid transparent',
              whiteSpace: 'nowrap',
              transition: 'all 0.15s',
            }}
            onMouseEnter={e => { if (tabActual !== t.id) e.target.style.color = 'rgba(255,255,255,0.9)' }}
            onMouseLeave={e => { if (tabActual !== t.id) e.target.style.color = 'rgba(255,255,255,0.65)' }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Usuario */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 16, flexShrink: 0 }}>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 13, color: 'var(--white)', fontWeight: 500 }}>{usuario.nombre}</div>
            <div style={{ fontSize: 10, color: 'var(--gold)', textTransform: 'capitalize', letterSpacing: '0.08em' }}>{usuario.rol}</div>
          </div>
          <button onClick={logout} style={{
            padding: '7px 14px',
            background: 'rgba(184,151,74,0.15)',
            color: 'var(--gold)',
            border: '1px solid rgba(184,151,74,0.3)',
            borderRadius: 'var(--radius-md)',
            fontSize: 12,
            fontWeight: 500,
            cursor: 'pointer',
            letterSpacing: '0.04em',
          }}>
            Salir
          </button>
        </div>
      </nav>

      {/* ── Contenido ── */}
      <main style={{ flex: 1 }}>
        {tabActual === 'pacientes'  && <PacientesPage />}
        {tabActual === 'agenda'     && <AgendaPage />}
        {tabActual === 'inventario' && <InventarioPage />}
        {tabActual === 'ventas'     && <VentasPage />}
        {tabActual === 'ordenes'    && <OrdenesPage />}
        {tabActual === 'reportes'   && <ReportesPage />}
        {tabActual === 'usuarios'   && usuario.rol === 'admin' && <UsuariosPage />}
      </main>

      {/* ── Footer ── */}
      <footer style={{
        borderTop: '1px solid var(--gray-100)',
        padding: '10px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        background: 'var(--white)',
      }}>
        <span style={{ fontSize: 11, color: 'var(--gray-300)', fontFamily: 'var(--font-display)', fontStyle: 'italic' }}>
          Proyectamos tu mejor visión.
        </span>
        <span style={{ fontSize: 11, color: 'var(--gray-300)' }}>
          Proyección Óptica Salud Visual · Palmira
        </span>
      </footer>
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppInterna />
    </AuthProvider>
  )
}
