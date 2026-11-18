import { useState, useEffect, useCallback } from 'react'
import CitaForm from '../components/citas/CitaForm'
import { getCitasDelDia, createCita, updateCita, cambiarEstado, deleteCita } from '../services/citas'
import { IconoAgenda, IconoNotas, IconoVisto, IconoCerrar } from '../components/Iconos'

const hoy = () => new Date().toISOString().split('T')[0]

const ESTADO_COLOR = {
  pendiente:  { bg: 'rgba(184,151,74,0.1)', text: '#7a5c1e', label: 'Pendiente' },
  atendido:   { bg: 'rgba(26,107,74,0.1)', text: 'var(--success)', label: 'Atendido' },
  cancelado:  { bg: 'rgba(192,57,43,0.08)', text: '#991b1b', label: 'Cancelado' },
}

export default function AgendaPage() {
  const [fecha, setFecha] = useState(hoy())
  const [citas, setCitas] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [vista, setVista] = useState('agenda')   // 'agenda' | 'nueva' | 'editar'
  const [citaActual, setCitaActual] = useState(null)
  const [loadingForm, setLoadingForm] = useState(false)

  const cargarCitas = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getCitasDelDia(fecha)
      setCitas(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [fecha])

  useEffect(() => { cargarCitas() }, [cargarCitas])

  const moverFecha = (dias) => {
    const d = new Date(fecha + 'T00:00:00')
    d.setDate(d.getDate() + dias)
    setFecha(d.toISOString().split('T')[0])
  }

  const handleCrear = async (form) => {
    setLoadingForm(true)
    try {
      await createCita(form)
      setVista('agenda')
      cargarCitas()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoadingForm(false)
    }
  }

  const handleEditar = async (form) => {
    setLoadingForm(true)
    try {
      await updateCita(citaActual.id, form)
      setVista('agenda')
      cargarCitas()
    } catch (e) {
      setError(e.message)
    } finally {
      setLoadingForm(false)
    }
  }

  const handleEstado = async (id, estado) => {
    try {
      const actualizada = await cambiarEstado(id, estado)
      setCitas(prev => prev.map(c => c.id === id ? { ...c, ...actualizada } : c))
    } catch (e) {
      setError(e.message)
    }
  }

  const handleEliminar = async (id) => {
    if (!confirm('¿Eliminar esta cita?')) return
    try {
      await deleteCita(id)
      setCitas(prev => prev.filter(c => c.id !== id))
    } catch (e) {
      setError(e.message)
    }
  }

  const abrirEditar = (cita) => {
    setCitaActual({
      ...cita,
      hora: cita.hora?.slice(0, 5),
    })
    setVista('editar')
  }

  // ── FORM VIEWS ────────────────────────────────────────

  if (vista === 'nueva') return (
    <div style={container}>
      <h2 style={titulo}>Nueva cita</h2>
      {error && <p style={errorStyle}>{error}</p>}
      <CitaForm
        onSubmit={handleCrear}
        onCancel={() => { setVista('agenda'); setError(null) }}
        loading={loadingForm}
      />
    </div>
  )

  if (vista === 'editar' && citaActual) return (
    <div style={container}>
      <h2 style={titulo}>Editar cita</h2>
      {error && <p style={errorStyle}>{error}</p>}
      <CitaForm
        inicial={citaActual}
        onSubmit={handleEditar}
        onCancel={() => { setVista('agenda'); setError(null) }}
        loading={loadingForm}
      />
    </div>
  )

  // ── AGENDA ────────────────────────────────────────────

  const fechaDisplay = new Date(fecha + 'T00:00:00').toLocaleDateString('es-CL', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  })

  const pendientes = citas.filter(c => c.estado === 'pendiente').length

  return (
    <div style={container}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={titulo}>Agenda</h2>
        <button onClick={() => setVista('nueva')} style={btnPrimario}>+ Nueva cita</button>
      </div>

      {/* Navegador de fecha */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <button onClick={() => moverFecha(-1)} style={btnNav}>←</button>
        <div style={{ flex: 1, textAlign: 'center' }}>
          <div style={{ fontWeight: 500, fontSize: 16, textTransform: 'capitalize' }}>{fechaDisplay}</div>
          {fecha !== hoy() && (
            <button onClick={() => setFecha(hoy())} style={btnLink}>Volver a hoy</button>
          )}
        </div>
        <button onClick={() => moverFecha(1)} style={btnNav}>→</button>
        <input type="date" value={fecha} onChange={e => setFecha(e.target.value)}
          style={{ ...inputStyle, width: 'auto' }} />
      </div>

      {/* Resumen */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        <Chip label={`${citas.length} citas`} bg="#f3f4f6" text="#374151" />
        <Chip label={`${pendientes} pendientes`} bg="#fef9c3" text="#854d0e" />
        <Chip label={`${citas.filter(c=>c.estado==='atendido').length} atendidos`} bg="#dcfce7" text="#166534" />
      </div>

      {error && <p style={errorStyle}>{error}</p>}
      {loading && <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Cargando citas...</p>}

      {!loading && citas.length === 0 && (
        <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--gray-300)' }}>
          <div style={{ marginBottom: 8 }}><IconoAgenda size={32} /></div>
          <p>No hay citas agendadas para este día.</p>
        </div>
      )}

      {/* Lista de citas */}
      {citas.map(cita => {
        const e = ESTADO_COLOR[cita.estado]
        return (
          <div key={cita.id} style={{ ...card, borderLeft: `4px solid ${e.text}`, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              {/* Info */}
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                  <strong style={{ fontSize: 18 }}>{cita.hora?.slice(0,5)}</strong>
                  <span style={{ ...chip, background: e.bg, color: e.text }}>{e.label}</span>
                </div>
                {cita.nombre ? (
                  <div style={{ fontWeight: 500 }}>{cita.nombre} {cita.apellido}
                    <span style={{ fontWeight: 400, color: 'var(--gray-500)', fontSize: 13, marginLeft: 8 }}>{cita.rut}</span>
                  </div>
                ) : (
                  <div style={{ color: 'var(--gray-300)', fontStyle: 'italic' }}>Sin paciente asignado</div>
                )}
                {cita.motivo && <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 2 }}>{cita.motivo}</div>}
                {cita.notas && <div style={{ fontSize: 12, color: 'var(--gray-300)', marginTop: 2 }}><IconoNotas size={12} /> {cita.notas}</div>}
              </div>

              {/* Acciones */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginLeft: 12 }}>
                {cita.estado === 'pendiente' && (
                  <>
                    <button onClick={() => handleEstado(cita.id, 'atendido')} style={btnAtendido}><IconoVisto size={13} /> Atendido</button>
                    <button onClick={() => handleEstado(cita.id, 'cancelado')} style={btnCancelar}><IconoCerrar size={12} /> Cancelar</button>
                  </>
                )}
                {cita.estado === 'cancelado' && (
                  <button onClick={() => handleEstado(cita.id, 'pendiente')} style={btnReactivar}>↺ Reactivar</button>
                )}
                <button onClick={() => abrirEditar(cita)} style={btnEditar}>Editar</button>
                <button onClick={() => handleEliminar(cita.id)} style={btnEliminar}>Eliminar</button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

function Chip({ label, bg, text }) {
  return <span style={{ ...chip, background: bg, color: text }}>{label}</span>
}

// ── Estilos ───────────────────────────────────────────────
const container = { maxWidth: 920, margin: '0 auto', padding: '32px 24px' }
const titulo = { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--navy)', marginBottom: 24 }
const card = { background: 'var(--white)', border: '1px solid #e5e7eb', borderRadius: 'var(--radius-lg)', padding: 16 }
const chip = { fontSize: 12, padding: '2px 8px', borderRadius: 'var(--radius-lg)', fontWeight: 500 }
const inputStyle = { padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', fontSize: 14 }
const btnPrimario = { padding: '8px 16px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500, fontSize: 14 }
const btnNav = { padding: '8px 14px', background: 'var(--gray-50)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 16 }
const btnLink = { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy)', fontSize: 13 }
const btnAtendido = { padding: '5px 10px', background: 'rgba(26,107,74,0.1)', color: 'var(--success)', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }
const btnCancelar = { padding: '5px 10px', background: 'rgba(192,57,43,0.08)', color: '#991b1b', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }
const btnReactivar = { padding: '5px 10px', background: 'rgba(184,151,74,0.1)', color: '#7a5c1e', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }
const btnEditar = { padding: '5px 10px', background: 'var(--gray-50)', color: 'var(--gray-700)', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }
const btnEliminar = { padding: '5px 10px', background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer', fontSize: 12 }
const errorStyle = { background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 14, marginBottom: 12 }
