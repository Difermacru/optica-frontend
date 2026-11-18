import { useState, useEffect } from 'react'
import { getPacientes } from '../../services/pacientes'
import { IconoVisto } from '../Iconos'

const EMPTY = {
  paciente_id: '',
  fecha: new Date().toISOString().split('T')[0],
  hora: '09:00',
  motivo: '',
  notas: '',
}

export default function CitaForm({ inicial = null, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(inicial || EMPTY)
  const [pacientes, setPacientes] = useState([])
  const [busqueda, setBusqueda] = useState('')
  const [pacienteSeleccionado, setPacienteSeleccionado] = useState(null)
  const [mostrarLista, setMostrarLista] = useState(false)

  useEffect(() => {
    setForm(inicial || EMPTY)
  }, [inicial])

  useEffect(() => {
    if (busqueda.length < 2) { setPacientes([]); return }
    const t = setTimeout(async () => {
      try {
        const res = await getPacientes(busqueda)
        setPacientes(res.data ?? res)
        setMostrarLista(true)
      } catch {}
    }, 300)
    return () => clearTimeout(t)
  }, [busqueda])

  const seleccionarPaciente = (p) => {
    setPacienteSeleccionado(p)
    setForm(f => ({ ...f, paciente_id: p.id }))
    setBusqueda(`${p.nombre} ${p.apellido}`)
    setMostrarLista(false)
  }

  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form) }}
      style={{ display: 'grid', gap: 14 }}>

      {/* Búsqueda de paciente */}
      <div style={{ position: 'relative' }}>
        <label style={labelStyle}>
          Paciente
          <input
            value={busqueda}
            onChange={e => { setBusqueda(e.target.value); setPacienteSeleccionado(null) }}
            placeholder="Buscar por nombre o RUT..."
            style={inputStyle}
            autoComplete="off"
          />
        </label>
        {mostrarLista && pacientes.length > 0 && (
          <div style={dropdownStyle}>
            {pacientes.map(p => (
              <div key={p.id} onClick={() => seleccionarPaciente(p)} style={dropdownItem}>
                <strong>{p.nombre} {p.apellido}</strong>
                <span style={{ color: 'var(--gray-300)', fontSize: 12, marginLeft: 8 }}>{p.rut}</span>
              </div>
            ))}
          </div>
        )}
        {pacienteSeleccionado && (
          <span style={{ fontSize: 12, color: 'var(--success)', marginTop: 2, display: 'block' }}>
            <IconoVisto size={12} /> {pacienteSeleccionado.nombre} {pacienteSeleccionado.apellido} — {pacienteSeleccionado.rut}
          </span>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <label style={labelStyle}>
          Fecha *
          <input name="fecha" type="date" value={form.fecha} onChange={set}
            required style={inputStyle} />
        </label>
        <label style={labelStyle}>
          Hora *
          <input name="hora" type="time" value={form.hora} onChange={set}
            required style={inputStyle} />
        </label>
      </div>

      <label style={labelStyle}>
        Motivo de consulta
        <input name="motivo" value={form.motivo} onChange={set}
          placeholder="ej: Control anual, examen de vista..." style={inputStyle} />
      </label>

      <label style={labelStyle}>
        Notas internas
        <textarea name="notas" value={form.notas} onChange={set}
          rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
      </label>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button type="button" onClick={onCancel} style={btnSecundario}>Cancelar</button>
        <button type="submit" disabled={loading} style={btnPrimario}>
          {loading ? 'Guardando...' : inicial ? 'Actualizar cita' : 'Agendar cita'}
        </button>
      </div>
    </form>
  )
}

const labelStyle = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, fontWeight: 500 }
const inputStyle = { padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', fontSize: 14, width: '100%', boxSizing: 'border-box' }
const btnPrimario = { padding: '8px 20px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500 }
const btnSecundario = { padding: '8px 16px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', cursor: 'pointer' }
const dropdownStyle = { position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--white)', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', zIndex: 10, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxHeight: 200, overflowY: 'auto' }
const dropdownItem = { padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid #f3f4f6', fontSize: 14 }
