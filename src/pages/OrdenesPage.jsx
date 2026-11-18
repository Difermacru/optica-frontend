import { useState, useEffect, useCallback } from 'react'
import { getOrdenes, createOrden, cambiarEstadoOrden, deleteOrden } from '../services/mejoras'
import { getPacientes } from '../services/pacientes'
import { IconoInventario, IconoNotas, IconoVisto } from '../components/Iconos'

const ESTADO = {
  en_proceso: { label: 'En proceso', bg: 'rgba(184,151,74,0.1)', text: '#7a5c1e' },
  listo:      { label: 'Listo',      bg: 'rgba(29,78,122,0.1)', text: 'var(--info)' },
  entregado:  { label: 'Entregado',  bg: 'rgba(26,107,74,0.1)', text: 'var(--success)' },
}

const EMPTY_FORM = {
  paciente_id: '', descripcion: '', fecha: '',
  od_esfera: '', od_cilindro: '', od_eje: '',
  oi_esfera: '', oi_cilindro: '', oi_eje: '',
  adicion: '', notas: '',
}

export default function OrdenesPage() {
  const [ordenes, setOrdenes]       = useState([])
  const [loading, setLoading]       = useState(false)
  const [error, setError]           = useState(null)
  const [filtroEstado, setFiltro]   = useState('')
  const [modal, setModal]           = useState(false)
  const [form, setForm]             = useState(EMPTY_FORM)
  const [pacientes, setPacientes]   = useState([])
  const [busqPac, setBusqPac]       = useState('')
  const [showPac, setShowPac]       = useState(false)
  const [loadingForm, setLoadingForm] = useState(false)

  const cargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try { setOrdenes(await getOrdenes({ estado: filtroEstado })) }
    catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }, [filtroEstado])

  useEffect(() => { cargar() }, [cargar])

  useEffect(() => {
    if (busqPac.length < 2) { setPacientes([]); return }
    const t = setTimeout(() =>
      getPacientes(busqPac).then(r => { setPacientes(r.data ?? r); setShowPac(true) }).catch(() => {}), 300)
    return () => clearTimeout(t)
  }, [busqPac])

  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleCrear = async () => {
    if (!form.descripcion) return setError('La descripción es obligatoria')
    setLoadingForm(true)
    try {
      await createOrden(form)
      setModal(false)
      setForm(EMPTY_FORM)
      setBusqPac('')
      cargar()
    } catch (e) { setError(e.message) }
    finally { setLoadingForm(false) }
  }

  const handleEstado = async (id, estado) => {
    try {
      const updated = await cambiarEstadoOrden(id, estado)
      setOrdenes(prev => prev.map(o => o.id === id ? { ...o, ...updated } : o))
    } catch (e) { setError(e.message) }
  }

  const handleEliminar = async (id) => {
    if (!confirm('¿Eliminar esta orden?')) return
    try { await deleteOrden(id); setOrdenes(prev => prev.filter(o => o.id !== id)) }
    catch (e) { setError(e.message) }
  }

  const pendientes = ordenes.filter(o => o.estado === 'en_proceso').length
  const listos     = ordenes.filter(o => o.estado === 'listo').length

  return (
    <div style={container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={titulo}>Órdenes de Laboratorio</h2>
        <button onClick={() => setModal(true)} style={btnPrimario}>+ Nueva orden</button>
      </div>

      {/* Resumen rápido */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
        {[
          { label: `${ordenes.length} total`, bg: 'var(--gray-50)', text: 'var(--gray-700)' },
          { label: `${pendientes} en proceso`, bg: 'rgba(184,151,74,0.1)', text: '#7a5c1e' },
          { label: `${listos} listos para entregar`, bg: 'rgba(29,78,122,0.1)', text: 'var(--info)' },
        ].map(c => (
          <span key={c.label} style={{ background: c.bg, color: c.text, padding: '4px 12px', borderRadius: 20, fontSize: 13, fontWeight: 500 }}>
            {c.label}
          </span>
        ))}
      </div>

      {/* Filtro */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['', 'en_proceso', 'listo', 'entregado'].map(e => (
          <button key={e} onClick={() => setFiltro(e)}
            style={{ padding: '6px 14px', borderRadius: 'var(--radius-md)', border: '1px solid',
              borderColor: filtroEstado === e ? 'var(--navy)' : 'var(--gray-300)',
              background: filtroEstado === e ? '#ede9fe' : 'var(--white)',
              color: filtroEstado === e ? 'var(--navy)' : 'var(--gray-700)',
              cursor: 'pointer', fontSize: 13 }}>
            {e === '' ? 'Todas' : ESTADO[e].label}
          </button>
        ))}
      </div>

      {error   && <p style={errorStyle}>{error}</p>}
      {loading && <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Cargando...</p>}

      {!loading && ordenes.length === 0 && (
        <p style={{ color: 'var(--gray-300)', textAlign: 'center', marginTop: 40 }}>Sin órdenes.</p>
      )}

      {ordenes.map(o => {
        const e = ESTADO[o.estado]
        return (
          <div key={o.id} style={{ ...card, borderLeft: `4px solid ${e.text}`, marginBottom: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
              <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <strong>#{o.id}</strong>
                  <span style={{ background: e.bg, color: e.text, padding: '2px 8px', borderRadius: 'var(--radius-lg)', fontSize: 12, fontWeight: 500 }}>
                    {e.label}
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--gray-300)' }}>{o.fecha?.slice(0,10)}</span>
                </div>
                {o.nombre && (
                  <div style={{ fontSize: 14, fontWeight: 500 }}>
                    {o.nombre} {o.apellido}
                    <span style={{ fontWeight: 400, color: 'var(--gray-500)', fontSize: 13, marginLeft: 8 }}>{o.rut}</span>
                  </div>
                )}
                <div style={{ fontSize: 14, marginTop: 4 }}>{o.descripcion}</div>

                {/* Graduación si existe */}
                {(o.od_esfera || o.oi_esfera) && (
                  <div style={{ display: 'flex', gap: 16, marginTop: 8, fontSize: 13, color: 'var(--gray-500)' }}>
                    {o.od_esfera && <span>OD: {o.od_esfera} / {o.od_cilindro} × {o.od_eje}°</span>}
                    {o.oi_esfera && <span>OI: {o.oi_esfera} / {o.oi_cilindro} × {o.oi_eje}°</span>}
                    {o.adicion   && <span>ADD: {o.adicion}</span>}
                  </div>
                )}
                {o.notas && <div style={{ fontSize: 12, color: 'var(--gray-300)', marginTop: 4 }}><IconoNotas size={12} /> {o.notas}</div>}
              </div>

              {/* Acciones */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginLeft: 12 }}>
                {o.estado === 'en_proceso' && (
                  <button onClick={() => handleEstado(o.id, 'listo')} style={btnListo}><IconoVisto size={13} /> Listo</button>
                )}
                {o.estado === 'listo' && (
                  <button onClick={() => handleEstado(o.id, 'entregado')} style={btnEntregado}><IconoInventario size={14} /> Entregar</button>
                )}
                {o.estado === 'entregado' && (
                  <button onClick={() => handleEstado(o.id, 'en_proceso')} style={btnReactivar}>↺ Reabrir</button>
                )}
                <button onClick={() => handleEliminar(o.id)} style={btnEliminar}>Eliminar</button>
              </div>
            </div>
          </div>
        )
      })}

      {/* Modal nueva orden */}
      {modal && (
        <div style={overlay}>
          <div style={modalBox}>
            <h3 style={{ marginBottom: 16, fontWeight: 500 }}>Nueva orden de laboratorio</h3>

            {/* Búsqueda paciente */}
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <label style={labelStyle}>Paciente (opcional)
                <input value={busqPac} onChange={e => setBusqPac(e.target.value)}
                  placeholder="Buscar paciente..." style={inputStyle} />
              </label>
              {showPac && pacientes.length > 0 && (
                <div style={dropdown}>
                  {pacientes.map(p => (
                    <div key={p.id} style={dropItem}
                      onClick={() => { setForm(f => ({ ...f, paciente_id: p.id })); setBusqPac(`${p.nombre} ${p.apellido}`); setShowPac(false) }}>
                      {p.nombre} {p.apellido} — <span style={{ color: 'var(--gray-300)', fontSize: 12 }}>{p.rut}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <label style={labelStyle}>Descripción *
              <textarea name="descripcion" value={form.descripcion} onChange={set}
                placeholder="ej: Lentes oftálmicos antireflejo con graduación" rows={2}
                style={{ ...inputStyle, resize: 'vertical' }} />
            </label>

            <label style={{ ...labelStyle, marginTop: 10 }}>Fecha de entrega
              <input name="fecha" type="date" value={form.fecha} onChange={set} style={inputStyle} />
            </label>

            {/* Graduación */}
            <div style={{ marginTop: 12, border: '1px solid #e5e7eb', borderRadius: 'var(--radius-md)', padding: 12 }}>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 8, color: 'var(--gray-500)' }}>Graduación (opcional)</div>
              {[['OD', 'od'], ['OI', 'oi']].map(([lbl, p]) => (
                <div key={p} style={{ marginBottom: 8 }}>
                  <div style={{ fontSize: 12, color: 'var(--gray-300)', marginBottom: 4 }}>{lbl}</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 6 }}>
                    {['esfera','cilindro','eje'].map(c => (
                      <label key={c} style={{ ...labelStyle, fontSize: 12 }}>{c}
                        <input name={`${p}_${c}`} type="number" step={c==='eje'?'1':'0.25'}
                          value={form[`${p}_${c}`]} onChange={set} style={{ ...inputStyle, padding: '5px 8px' }} />
                      </label>
                    ))}
                  </div>
                </div>
              ))}
              <label style={{ ...labelStyle, fontSize: 12 }}>Adición (ADD)
                <input name="adicion" type="number" step="0.25" value={form.adicion} onChange={set}
                  style={{ ...inputStyle, padding: '5px 8px', width: '33%' }} />
              </label>
            </div>

            <label style={{ ...labelStyle, marginTop: 10 }}>Notas internas
              <textarea name="notas" value={form.notas} onChange={set} rows={2}
                style={{ ...inputStyle, resize: 'vertical' }} />
            </label>

            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={() => { setModal(false); setError(null) }} style={btnSecundario}>Cancelar</button>
              <button onClick={handleCrear} disabled={loadingForm} style={btnPrimario}>
                {loadingForm ? 'Guardando...' : 'Crear orden'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const container  = { maxWidth: 980, margin: '0 auto', padding: '32px 24px' }
const titulo     = { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--navy)', marginBottom: 0 }
const card       = { background: 'var(--white)', border: '1px solid #e5e7eb', borderRadius: 'var(--radius-lg)', padding: 16 }
const inputStyle = { padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', fontSize: 14, width: '100%', boxSizing: 'border-box' }
const labelStyle = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 500, marginBottom: 6 }
const btnPrimario   = { padding: '8px 16px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500, fontSize: 14 }
const btnSecundario = { padding: '8px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 14 }
const btnListo      = { padding: '5px 10px', background: 'rgba(29,78,122,0.1)', color: 'var(--info)', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }
const btnEntregado  = { padding: '5px 10px', background: 'rgba(26,107,74,0.1)', color: 'var(--success)', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }
const btnReactivar  = { padding: '5px 10px', background: 'rgba(184,151,74,0.1)', color: '#7a5c1e', border: 'none', borderRadius: 5, cursor: 'pointer', fontSize: 12 }
const btnEliminar   = { padding: '5px 10px', background: 'transparent', color: 'var(--danger)', border: 'none', cursor: 'pointer', fontSize: 12 }
const errorStyle = { background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 14, marginBottom: 12 }
const overlay    = { position: 'fixed', inset: 0, background: 'rgba(13,27,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }
const modalBox   = { background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: 24, width: '90%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }
const dropdown   = { position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--white)', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', zIndex: 10, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxHeight: 180, overflowY: 'auto' }
const dropItem   = { padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid #f3f4f6', fontSize: 14 }
