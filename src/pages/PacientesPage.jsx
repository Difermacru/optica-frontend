import { useState, useEffect, useCallback } from 'react'
import PacienteForm from '../components/pacientes/PacienteForm'
import GraduacionForm from '../components/pacientes/GraduacionForm'
import {
  getPacientes, getPaciente, createPaciente, updatePaciente, deletePaciente,
  getGraduaciones, createGraduacion, deleteGraduacion,
} from '../services/pacientes'
import { getVentasPaciente } from '../services/mejoras'
import BoletaImprimir from '../components/ventas/BoletaImprimir'
import RecetaImprimir from '../components/receta/RecetaImprimir'
import { IconoAgenda, IconoImprimir } from '../components/Iconos'

const PAGINATION_INIT = { total: 0, page: 1, pages: 1 }

export default function PacientesPage() {
  const [pacientes, setPacientes]   = useState([])
  const [pagination, setPagination] = useState(PAGINATION_INIT)
  const [search, setSearch]         = useState('')
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState(null)
  const [vista, setVista]           = useState('lista')
  const [pacienteActual, setPacienteActual] = useState(null)
  const [graduaciones, setGraduaciones]     = useState([])
  const [ventasPaciente, setVentasPaciente] = useState([])
  const [boletaId, setBoletaId]             = useState(null)
  const [recetaGradId, setRecetaGradId]     = useState(null)
  const [mostrarGradForm, setMostrarGradForm] = useState(false)
  const [loadingGrad, setLoadingGrad]         = useState(false)

  const cargarPacientes = useCallback(async (page = 1) => {
    setLoading(true)
    setError(null)
    try {
      const res = await getPacientes(search, page)
      setPacientes(res.data ?? [])
      setPagination(res.pagination ?? PAGINATION_INIT)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }, [search])

  useEffect(() => {
    const t = setTimeout(() => cargarPacientes(1), 300)
    return () => clearTimeout(t)
  }, [cargarPacientes])

  const abrirDetalle = async (id) => {
    setLoading(true)
    try {
      const [p, grads, ventas] = await Promise.all([
        getPaciente(id),
        getGraduaciones(id),
        getVentasPaciente(id),
      ])
      setPacienteActual(p)
      setGraduaciones(grads)
      setVentasPaciente(ventas)
      setVista('detalle')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleCrear = async (form) => {
    setLoading(true)
    try {
      await createPaciente(form)
      setVista('lista')
      cargarPacientes(1)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEditar = async (form) => {
    setLoading(true)
    try {
      const updated = await updatePaciente(pacienteActual.id, form)
      setPacienteActual(updated)
      setVista('detalle')
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const handleEliminar = async (id) => {
    if (!confirm('¿Eliminar este paciente y todo su historial?')) return
    try {
      await deletePaciente(id)
      setVista('lista')
      cargarPacientes(1)
    } catch (e) {
      setError(e.message)
    }
  }

  const handleCrearGraduacion = async (form) => {
    setLoadingGrad(true)
    try {
      const nueva = await createGraduacion(pacienteActual.id, form)
      setGraduaciones(prev => [nueva, ...prev])
      setMostrarGradForm(false)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoadingGrad(false)
    }
  }

  const handleEliminarGraduacion = async (gradId) => {
    if (!confirm('¿Eliminar esta graduación?')) return
    try {
      await deleteGraduacion(pacienteActual.id, gradId)
      setGraduaciones(prev => prev.filter(g => g.id !== gradId))
    } catch (e) {
      setError(e.message)
    }
  }

  // ── Formularios ───────────────────────────────────────
  if (vista === 'nuevo') return (
    <div style={container}>
      <h2 style={titulo}>Nuevo paciente</h2>
      {error && <Alerta msg={error} />}
      <PacienteForm
        onSubmit={handleCrear}
        onCancel={() => { setError(null); setVista('lista') }}
        loading={loading}
      />
    </div>
  )

  if (vista === 'editar' && pacienteActual) return (
    <div style={container}>
      <h2 style={titulo}>Editar paciente</h2>
      {error && <Alerta msg={error} />}
      <PacienteForm
        inicial={pacienteActual}
        onSubmit={handleEditar}
        onCancel={() => { setError(null); setVista('detalle') }}
        loading={loading}
      />
    </div>
  )

  // ── Detalle ───────────────────────────────────────────
  if (vista === 'detalle' && pacienteActual) return (
    <div style={container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
        <div>
          <button onClick={() => { setVista('lista'); setError(null) }} style={btnLink}>← Volver</button>
          <h2 style={{ ...titulo, marginBottom: 2 }}>{pacienteActual.nombre} {pacienteActual.apellido}</h2>
          <span style={{ fontSize: 14, color: 'var(--gray-500)' }}>RUT: {pacienteActual.rut}</span>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setVista('editar')} style={btnSecundario}>Editar</button>
          <button onClick={() => handleEliminar(pacienteActual.id)} style={btnDanger}>Eliminar</button>
        </div>
      </div>

      {error && <Alerta msg={error} />}

      {/* Datos de contacto */}
      <div style={card}>
        <h3 style={subtitulo}>Datos de contacto</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
          <Campo label="Teléfono"   valor={pacienteActual.telefono} />
          <Campo label="Email"      valor={pacienteActual.email} />
          <Campo label="Fecha nac." valor={pacienteActual.fecha_nacimiento?.slice(0, 10)} />
        </div>
      </div>

      {/* Graduaciones */}
      <div style={card}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <h3 style={{ ...subtitulo, marginBottom: 0 }}>Historial de graduaciones</h3>
          <button onClick={() => setMostrarGradForm(true)} style={btnPrimario}>+ Nueva graduación</button>
        </div>

        {mostrarGradForm && (
          <div style={{ marginBottom: 16, padding: 16, background: 'var(--gray-50)', borderRadius: 8 }}>
            <GraduacionForm
              onSubmit={handleCrearGraduacion}
              onCancel={() => setMostrarGradForm(false)}
              loading={loadingGrad}
            />
          </div>
        )}

        {graduaciones.length === 0 ? (
          <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Sin graduaciones registradas aún.</p>
        ) : graduaciones.map(g => (
          <div key={g.id} style={{ ...cardInner, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <strong style={{ fontSize: 14 }}><IconoAgenda size={14} /> {g.fecha?.slice(0, 10)}</strong>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => setRecetaGradId(g.id)} style={btnReceta}>
                  <IconoImprimir size={14} /> Imprimir receta
                </button>
                <button onClick={() => handleEliminarGraduacion(g.id)} style={btnLinkDanger}>
                  Eliminar
                </button>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <OjoGrid label="OD" g={g} p="od" />
              <OjoGrid label="OI" g={g} p="oi" />
            </div>
            {(g.adicion || g.dip) && (
              <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 13 }}>
                {g.adicion && <span>ADD: <strong>{g.adicion}</strong></span>}
                {g.dip     && <span>DIP: <strong>{g.dip} mm</strong></span>}
              </div>
            )}
            {g.observaciones && (
              <p style={{ marginTop: 8, fontSize: 13, color: 'var(--gray-500)' }}>{g.observaciones}</p>
            )}
          </div>
        ))}
      </div>

      {/* Historial de compras */}
      <div style={card}>
        <h3 style={subtitulo}>Historial de compras</h3>
        {ventasPaciente.length === 0 ? (
          <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Sin compras registradas.</p>
        ) : ventasPaciente.map(v => (
          <div key={v.id} style={{ ...cardInner, marginBottom: 8 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <strong style={{ fontSize: 14 }}>Venta #{v.id}</strong>
                <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--gray-500)' }}>{v.fecha?.slice(0, 10)}</span>
                <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--gray-500)', textTransform: 'capitalize' }}>{v.metodo_pago}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <strong>${Number(v.total).toLocaleString('es-CL')}</strong>
                <button onClick={() => setBoletaId(v.id)} style={btnSmall}><IconoImprimir size={13} /> Boleta</button>
              </div>
            </div>
            {v.detalle?.map((d, i) => (
              <div key={i} style={{ fontSize: 12, color: 'var(--gray-500)', marginTop: 4 }}>
                · {d.nombre_producto} × {d.cantidad} = ${Number(d.subtotal).toLocaleString('es-CL')}
              </div>
            ))}
          </div>
        ))}
      </div>

      {boletaId && <BoletaImprimir ventaId={boletaId} onClose={() => setBoletaId(null)} />}
      {recetaGradId && (
        <RecetaImprimir
          pacienteId={pacienteActual.id}
          graduacionId={recetaGradId}
          onClose={() => setRecetaGradId(null)}
        />
      )}
    </div>
  )

  // ── Lista con paginación ──────────────────────────────
  return (
    <div style={container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={titulo}>
          Pacientes{' '}
          {pagination.total > 0 && (
            <span style={{ fontSize: 14, color: 'var(--gray-300)', fontWeight: 400 }}>
              ({pagination.total} total)
            </span>
          )}
        </h2>
        <button onClick={() => setVista('nuevo')} style={btnPrimario}>+ Nuevo paciente</button>
      </div>

      <input
        value={search}
        onChange={e => setSearch(e.target.value)}
        placeholder="Buscar por nombre, apellido o RUT..."
        style={{ ...inputStyle, marginBottom: 16, width: '100%', boxSizing: 'border-box' }}
      />

      {error   && <Alerta msg={error} />}
      {loading && <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Cargando...</p>}

      {!loading && pacientes.length === 0 && (
        <p style={{ color: 'var(--gray-300)', textAlign: 'center', marginTop: 40 }}>
          {search ? 'Sin resultados para esa búsqueda.' : 'Aún no hay pacientes registrados.'}
        </p>
      )}

      {pacientes.map(p => (
        <div
          key={p.id}
          style={{ ...cardInner, cursor: 'pointer', marginBottom: 8 }}
          onClick={() => abrirDetalle(p.id)}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <strong>{p.nombre} {p.apellido}</strong>
              <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--gray-500)' }}>{p.rut}</span>
            </div>
            <span style={{ fontSize: 13, color: 'var(--navy)' }}>Ver →</span>
          </div>
          {p.telefono && (
            <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 2 }}>{p.telefono}</div>
          )}
        </div>
      ))}

      {pagination.pages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 12, marginTop: 20 }}>
          <button
            onClick={() => cargarPacientes(pagination.page - 1)}
            disabled={pagination.page === 1}
            style={{ ...btnNav, opacity: pagination.page === 1 ? 0.4 : 1 }}
          >
            ← Anterior
          </button>
          <span style={{ fontSize: 14, color: 'var(--gray-500)' }}>
            Página {pagination.page} de {pagination.pages}
          </span>
          <button
            onClick={() => cargarPacientes(pagination.page + 1)}
            disabled={pagination.page === pagination.pages}
            style={{ ...btnNav, opacity: pagination.page === pagination.pages ? 0.4 : 1 }}
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  )
}

// ── Subcomponentes ────────────────────────────────────────
function Alerta({ msg }) {
  return <p style={errorStyle}>{msg}</p>
}

function Campo({ label, valor }) {
  return (
    <div>
      <div style={{ fontSize: 12, color: 'var(--gray-300)', marginBottom: 2 }}>{label}</div>
      <div style={{ fontSize: 14 }}>{valor || '—'}</div>
    </div>
  )
}

function OjoGrid({ label, g, p }) {
  return (
    <div style={{ background: 'var(--gray-50)', borderRadius: 'var(--radius-md)', padding: 8, fontSize: 13 }}>
      <strong style={{ fontSize: 12 }}>{label}</strong>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4, marginTop: 4 }}>
        <span>Esf: {g[`${p}_esfera`]   ?? '—'}</span>
        <span>Cil: {g[`${p}_cilindro`] ?? '—'}</span>
        <span>Eje: {g[`${p}_eje`]      ?? '—'}°</span>
        {g[`${p}_avl`] && <span>AVL: {g[`${p}_avl`]}</span>}
        {g[`${p}_avc`] && <span>AVC: {g[`${p}_avc`]}</span>}
      </div>
    </div>
  )
}

// ── Estilos ───────────────────────────────────────────────
const container     = { maxWidth: 920, margin: '0 auto', padding: '32px 24px' }
const titulo        = { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--navy)', marginBottom: 24 }
const subtitulo     = { fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, color: 'var(--navy)', marginBottom: 12 }
const card          = { background: 'var(--white)', border: '1px solid #e5e7eb', borderRadius: 'var(--radius-lg)', padding: 20, marginBottom: 16 }
const cardInner     = { background: 'var(--gray-50)', border: '1px solid #e5e7eb', borderRadius: 'var(--radius-md)', padding: 14 }
const inputStyle    = { padding: '9px 12px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', fontSize: 14 }
const btnPrimario   = { padding: '8px 16px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500, fontSize: 14 }
const btnSecundario = { padding: '8px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 14 }
const btnDanger     = { padding: '8px 14px', background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 14 }
const btnLink       = { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--navy)', fontSize: 14, padding: '0 0 8px 0', display: 'block' }
const btnLinkDanger = { background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 13 }
const btnNav        = { padding: '7px 14px', background: 'var(--gray-50)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 14 }
const btnSmall      = { padding: '4px 8px', background: 'var(--gray-50)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }
const btnReceta     = { padding: '4px 10px', background: 'linear-gradient(135deg, #b8974a, #d4b06a)', color: '#0d1b2a', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12, fontWeight: 600 }
const errorStyle    = { background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 14, marginBottom: 12 }
