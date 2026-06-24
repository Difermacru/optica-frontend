import { useState, useEffect } from 'react'

const EMPTY = {
  rut: '', nombre: '', apellido: '',
  telefono: '', email: '', fecha_nacimiento: ''
}

export default function PacienteForm({ inicial = null, onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(inicial || EMPTY)

  useEffect(() => {
    setForm(inicial || EMPTY)
  }, [inicial])

  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = (e) => {
    e.preventDefault()
    onSubmit(form)
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <label style={labelStyle}>
          RUT *
          <input name="rut" value={form.rut} onChange={set} required
            placeholder="12345678-9" style={inputStyle} disabled={!!inicial} />
        </label>
        <label style={labelStyle}>
          Fecha de nacimiento
          <input name="fecha_nacimiento" type="date" value={form.fecha_nacimiento}
            onChange={set} style={inputStyle} />
        </label>
        <label style={labelStyle}>
          Nombre *
          <input name="nombre" value={form.nombre} onChange={set}
            required style={inputStyle} />
        </label>
        <label style={labelStyle}>
          Apellido *
          <input name="apellido" value={form.apellido} onChange={set}
            required style={inputStyle} />
        </label>
        <label style={labelStyle}>
          Teléfono
          <input name="telefono" value={form.telefono} onChange={set}
            placeholder="+56 9 1234 5678" style={inputStyle} />
        </label>
        <label style={labelStyle}>
          Email
          <input name="email" type="email" value={form.email} onChange={set} style={inputStyle} />
        </label>
      </div>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 4 }}>
        <button type="button" onClick={onCancel} style={btnSecundario}>Cancelar</button>
        <button type="submit" disabled={loading} style={btnPrimario}>
          {loading ? 'Guardando...' : inicial ? 'Actualizar' : 'Crear paciente'}
        </button>
      </div>
    </form>
  )
}

const labelStyle = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 14, fontWeight: 500 }
const inputStyle = {
  padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db',
  fontSize: 14, width: '100%', boxSizing: 'border-box'
}
const btnPrimario = {
  padding: '8px 20px', background: 'var(--navy)', color: 'var(--white)',
  border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500
}
const btnSecundario = {
  padding: '8px 16px', background: 'transparent', border: '1px solid #d1d5db',
  borderRadius: 'var(--radius-md)', cursor: 'pointer'
}
