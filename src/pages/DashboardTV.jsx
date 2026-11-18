import { useState, useEffect } from 'react'
import { fetchAuth } from '../context/AuthContext'
// Emblema del logo para el encabezado de la pantalla TV
import emblema from '../assets/logo-emblema.png'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Bogota' })

const ESTADO = {
  pendiente: { label: 'Pendiente', bg: 'rgba(184,151,74,0.15)', text: '#7a5c1e', border: '#b8974a' },
  atendido:  { label: 'Atendido',  bg: 'rgba(26,107,74,0.15)',  text: '#1a6b4a', border: '#1a6b4a' },
  cancelado: { label: 'Cancelado', bg: 'rgba(192,57,43,0.1)',   text: '#c0392b', border: '#c0392b' },
}

export default function DashboardTV() {
  const [citas, setCitas]     = useState([])
  const [resumen, setResumen] = useState(null)
  const [hora, setHora]       = useState(new Date())
  const [loading, setLoading] = useState(true)

  const cargar = async () => {
    try {
      const [c, r] = await Promise.all([
        fetchAuth(`${BASE}/citas?fecha=${hoy()}`),
        fetchAuth(`${BASE}/ventas/resumen?fecha=${hoy()}`),
      ])
      setCitas(c || [])
      setResumen(r)
    } catch {}
    finally { setLoading(false) }
  }

  useEffect(() => {
    cargar()
    const intervalo = setInterval(cargar, 60000) // actualiza cada minuto
    return () => clearInterval(intervalo)
  }, [])

  useEffect(() => {
    const reloj = setInterval(() => setHora(new Date()), 1000)
    return () => clearInterval(reloj)
  }, [])

  const pendientes = citas.filter(c => c.estado === 'pendiente')
  const atendidos  = citas.filter(c => c.estado === 'atendido')

  const horaStr = hora.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
  const fechaStr = hora.toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

  return (
    <div style={{
      minHeight: '100vh', background: '#0d1b2a',
      display: 'grid', gridTemplateRows: 'auto 1fr auto',
      fontFamily: 'Georgia, serif', padding: 24, gap: 20,
    }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #b8974a', paddingBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          {/* Emblema del logo (P + lente) en lugar de la esfera azul */}
          <img
            src={emblema}
            alt="Proyección Óptica"
            style={{ height: 52, width: 'auto', flexShrink: 0 }} // Misma altura que la esfera anterior
          />
          <div>
            <div style={{ fontSize: 26, fontWeight: 700, color: '#fff', letterSpacing: '0.08em' }}>PROYECCIÓN ÓPTICA</div>
            <div style={{ fontSize: 11, color: '#b8974a', letterSpacing: '0.2em', textTransform: 'uppercase' }}>SALUD VISUAL · PALMIRA</div>
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: 40, fontWeight: 700, color: '#b8974a', letterSpacing: '0.05em', lineHeight: 1 }}>{horaStr}</div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', textTransform: 'capitalize', marginTop: 4 }}>{fechaStr}</div>
        </div>
      </div>

      {/* Contenido */}
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 20 }}>

        {/* Citas del día */}
        <div>
          <div style={{ fontSize: 14, color: '#b8974a', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16, fontFamily: 'Inter, sans-serif' }}>
            Agenda de hoy — {citas.length} citas
          </div>

          {loading && <p style={{ color: 'rgba(255,255,255,0.4)', fontFamily: 'Inter, sans-serif' }}>Cargando...</p>}

          {!loading && citas.length === 0 && (
            <div style={{ textAlign: 'center', padding: '60px 0', color: 'rgba(255,255,255,0.3)', fontFamily: 'Inter, sans-serif' }}>
              Sin citas programadas para hoy
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {citas.map(c => {
              const e = ESTADO[c.estado]
              return (
                <div key={c.id} style={{
                  background: 'rgba(255,255,255,0.04)',
                  border: `1px solid rgba(255,255,255,0.08)`,
                  borderLeft: `4px solid ${e.border}`,
                  borderRadius: 10, padding: '14px 18px',
                  display: 'flex', alignItems: 'center', gap: 16,
                }}>
                  <div style={{ fontSize: 28, fontWeight: 700, color: '#b8974a', minWidth: 70 }}>
                    {c.hora?.slice(0, 5)}
                  </div>
                  <div style={{ flex: 1 }}>
                    {c.nombre ? (
                      <div style={{ fontSize: 18, fontWeight: 600, color: '#fff' }}>
                        {c.nombre} {c.apellido}
                      </div>
                    ) : (
                      <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>Sin paciente asignado</div>
                    )}
                    {c.motivo && <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', marginTop: 2, fontFamily: 'Inter, sans-serif' }}>{c.motivo}</div>}
                  </div>
                  <span style={{
                    background: e.bg, color: e.text,
                    padding: '4px 12px', borderRadius: 20,
                    fontSize: 12, fontWeight: 600, letterSpacing: '0.06em',
                    fontFamily: 'Inter, sans-serif',
                  }}>
                    {e.label}
                  </span>
                </div>
              )
            })}
          </div>
        </div>

        {/* Panel derecho */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

          {/* KPIs del día */}
          <div style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 12, padding: 20 }}>
            <div style={{ fontSize: 12, color: '#b8974a', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 16, fontFamily: 'Inter, sans-serif' }}>
              Resumen del día
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <KpiCard label="Citas" valor={citas.length} />
              <KpiCard label="Atendidos" valor={atendidos.length} color="#1a6b4a" />
              <KpiCard label="Pendientes" valor={pendientes.length} color="#b8974a" />
              <KpiCard label="Ventas hoy" valor={`$${Number(resumen?.total_monto || 0).toLocaleString('es-CO')}`} small />
            </div>
          </div>

          {/* Próxima cita */}
          {pendientes.length > 0 && (
            <div style={{ background: 'rgba(184,151,74,0.08)', border: '1px solid rgba(184,151,74,0.3)', borderRadius: 12, padding: 20 }}>
              <div style={{ fontSize: 12, color: '#b8974a', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 12, fontFamily: 'Inter, sans-serif' }}>
                Próxima cita
              </div>
              <div style={{ fontSize: 32, fontWeight: 700, color: '#b8974a' }}>
                {pendientes[0].hora?.slice(0, 5)}
              </div>
              <div style={{ fontSize: 16, color: '#fff', marginTop: 4 }}>
                {pendientes[0].nombre ? `${pendientes[0].nombre} ${pendientes[0].apellido}` : 'Sin paciente'}
              </div>
              {pendientes[0].motivo && (
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 4, fontFamily: 'Inter, sans-serif' }}>
                  {pendientes[0].motivo}
                </div>
              )}
            </div>
          )}

          {/* Slogan */}
          <div style={{ textAlign: 'center', marginTop: 'auto', paddingTop: 20 }}>
            <div style={{ fontSize: 16, color: 'rgba(255,255,255,0.25)', fontStyle: 'italic' }}>
              Proyectamos tu mejor visión.
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div style={{ borderTop: '1px solid rgba(184,151,74,0.2)', paddingTop: 12, display: 'flex', justifyContent: 'space-between', fontFamily: 'Inter, sans-serif' }}>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>Actualización automática cada minuto</span>
        <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)' }}>Cra 30 N° 29-61 Centro · Palmira · 316 428 3368</span>
      </div>
    </div>
  )
}

function KpiCard({ label, valor, color = '#fff', small = false }) {
  return (
    <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: 12, textAlign: 'center' }}>
      <div style={{ fontSize: 10, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4, fontFamily: 'Inter, sans-serif' }}>{label}</div>
      <div style={{ fontSize: small ? 16 : 28, fontWeight: 700, color, lineHeight: 1 }}>{valor}</div>
    </div>
  )
}
