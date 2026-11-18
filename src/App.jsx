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
import PerfilPage     from './pages/PerfilPage'
import DashboardTV    from './pages/DashboardTV'
// Emblema del logo para la barra de navegación
import emblema from './assets/logo-emblema.png'
import { IconoPacientes, IconoAgenda, IconoInventario, IconoVentas, IconoLaboratorio, IconoReportes, IconoUsuarios, IconoTV } from './components/Iconos'


const TABS_POR_ROL = {
  admin: [
    { id: 'pacientes',  label: 'Pacientes',   icon: <IconoPacientes /> },
    { id: 'agenda',     label: 'Agenda',       icon: <IconoAgenda /> },
    { id: 'inventario', label: 'Inventario',   icon: <IconoInventario /> },
    { id: 'ventas',     label: 'Ventas',       icon: <IconoVentas /> },
    { id: 'ordenes',    label: 'Laboratorio',  icon: <IconoLaboratorio /> },
    { id: 'reportes',   label: 'Reportes',     icon: <IconoReportes /> },
    { id: 'usuarios',   label: 'Usuarios',     icon: <IconoUsuarios /> },
    { id: 'tv',         label: 'Pantalla TV',  icon: <IconoTV /> },
  ],
  optometrista: [
    { id: 'pacientes', label: 'Pacientes',  icon: <IconoPacientes /> },
    { id: 'agenda',    label: 'Agenda',     icon: <IconoAgenda /> },
    { id: 'ordenes',   label: 'Laboratorio',icon: <IconoLaboratorio /> },
  ],
  vendedor: [
    { id: 'inventario', label: 'Inventario', icon: <IconoInventario /> },
    { id: 'ventas',     label: 'Ventas',     icon: <IconoVentas /> },
    { id: 'ordenes',    label: 'Laboratorio',icon: <IconoLaboratorio /> },
  ],
}

function AppInterna() {
  const { usuario, logout, loading } = useAuth()
  const [tab, setTab] = useState(null)
  const [showPerfil, setShowPerfil] = useState(false)

  if (loading) return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--cream)' }}>
      <div style={{ textAlign: 'center' }}>
        <img src={emblema} alt="Proyección Óptica" style={{ height: 48, width: 'auto', marginBottom: 12 }} />{/* Emblema en la pantalla de carga */}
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

  // Dashboard TV — pantalla completa sin navbar
  if (tab === 'tv') return (
    <div>
      <div style={{ position: 'fixed', top: 12, right: 12, zIndex: 100 }}>
        <button onClick={() => setTab('agenda')} style={{
          padding: '6px 12px', background: 'rgba(255,255,255,0.1)',
          color: '#fff', border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: 6, cursor: 'pointer', fontSize: 12,
        }}>
          ← Salir de TV
        </button>
      </div>
      <DashboardTV />
    </div>
  )

  // Perfil — modal sobre la app
  if (showPerfil) return (
    <div style={{ minHeight: '100vh', background: 'var(--cream)' }}>
      <nav style={{
        background: 'var(--navy)', borderBottom: '2px solid var(--gold)',
        padding: '0 24px', display: 'flex', alignItems: 'center', height: 60,
      }}>
        <button onClick={() => setShowPerfil(false)} style={{
          background: 'none', border: 'none', color: 'var(--gold)',
          cursor: 'pointer', fontSize: 14, fontWeight: 500,
        }}>
          ← Volver
        </button>
        <span style={{ color: '#fff', marginLeft: 16, fontFamily: 'var(--font-display)', fontSize: 16 }}>
          Mi perfil
        </span>
      </nav>
      <PerfilPage />
    </div>
  )

  const tabs = TABS_POR_ROL[usuario.rol] || []
  const tabActual = tab || tabs[0]?.id

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--cream)' }}>
      <nav style={{
        background: 'var(--navy)', borderBottom: '2px solid var(--gold)',
        padding: '0 24px', display: 'flex', alignItems: 'center',
        minHeight: 60, position: 'sticky', top: 0, zIndex: 50,
        boxShadow: 'var(--shadow-md)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 32 }}>
          {/* Emblema del logo (P + lente) en lugar de la esfera azul */}
          <img
            src={emblema}
            alt="Proyección Óptica"
            style={{ height: 34, width: 'auto', flexShrink: 0 }} // Misma altura que la esfera anterior
          />
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 16, fontWeight: 600, color: '#fff', letterSpacing: '0.04em', lineHeight: 1.1 }}>
              PROYECCIÓN ÓPTICA
            </div>
            <div style={{ fontSize: 9, color: 'var(--gold)', letterSpacing: '0.18em', textTransform: 'uppercase', fontWeight: 500 }}>
              SALUD VISUAL
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', flex: 1, gap: 2, overflowX: 'auto' }}>
          {tabs.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              padding: '18px 14px', border: 'none', cursor: 'pointer',
              fontWeight: tabActual === t.id ? 600 : 400,
              background: 'transparent',
              color: tabActual === t.id ? 'var(--gold)' : 'rgba(255,255,255,0.65)',
              fontSize: 13, letterSpacing: '0.02em',
              borderBottom: tabActual === t.id ? '2px solid var(--gold)' : '2px solid transparent',
              whiteSpace: 'nowrap', transition: 'all 0.15s',
            }}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginLeft: 16, flexShrink: 0 }}>
          <button onClick={() => setShowPerfil(true)} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            textAlign: 'right',
          }}>
            <div style={{ fontSize: 13, color: '#fff', fontWeight: 500 }}>{usuario.nombre}</div>
            <div style={{ fontSize: 10, color: 'var(--gold)', textTransform: 'capitalize', letterSpacing: '0.08em' }}>
              {usuario.rol} · Mi perfil
            </div>
          </button>
          <button onClick={logout} style={{
            padding: '7px 14px', background: 'rgba(184,151,74,0.15)',
            color: 'var(--gold)', border: '1px solid rgba(184,151,74,0.3)',
            borderRadius: 'var(--radius-md)', fontSize: 12, fontWeight: 500, cursor: 'pointer',
          }}>
            Salir
          </button>
        </div>
      </nav>

      <main style={{ flex: 1 }}>
        {tabActual === 'pacientes'  && <PacientesPage />}
        {tabActual === 'agenda'     && <AgendaPage />}
        {tabActual === 'inventario' && <InventarioPage />}
        {tabActual === 'ventas'     && <VentasPage />}
        {tabActual === 'ordenes'    && <OrdenesPage />}
        {tabActual === 'reportes'   && <ReportesPage />}
        {tabActual === 'usuarios'   && usuario.rol === 'admin' && <UsuariosPage />}
      </main>

      <footer style={{
        borderTop: '1px solid var(--gray-100)', padding: '10px 24px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        background: '#fff',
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
