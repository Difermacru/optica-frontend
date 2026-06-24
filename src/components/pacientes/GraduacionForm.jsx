import { useState } from 'react'

const EMPTY = {
  fecha: new Date().toISOString().split('T')[0],
  od_esfera: '', od_cilindro: '', od_eje: '', od_avl: '', od_avc: '',
  oi_esfera: '', oi_cilindro: '', oi_eje: '', oi_avl: '', oi_avc: '',
  adicion: '', dip: '', observaciones: ''
}

export default function GraduacionForm({ onSubmit, onCancel, loading }) {
  const [form, setForm] = useState(EMPTY)
  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  return (
    <form onSubmit={(e) => { e.preventDefault(); onSubmit(form) }}
      style={{ display: 'grid', gap: 16 }}>
      <label style={labelStyle}>
        Fecha del examen
        <input name="fecha" type="date" value={form.fecha} onChange={set} style={inputStyle} />
      </label>

      {[['OD (ojo derecho)', 'od'], ['OI (ojo izquierdo)', 'oi']].map(([label, p]) => (
        <fieldset key={p} style={{ border: '1px solid #e5e7eb', borderRadius: 'var(--radius-md)', padding: 12 }}>
          <legend style={{ fontWeight: 500, fontSize: 14, padding: '0 6px' }}>{label}</legend>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 8 }}>
            {['esfera', 'cilindro', 'eje', 'avl', 'avc'].map(campo => (
              <label key={campo} style={labelStyle}>
                {campo.charAt(0).toUpperCase() + campo.slice(1)}
                <input
                  name={`${p}_${campo}`}
                  value={form[`${p}_${campo}`]}
                  onChange={set}
                  type={['esfera','cilindro','eje'].includes(campo) ? 'number' : 'text'}
                  step={campo === 'eje' ? '1' : '0.25'}
                  placeholder={campo === 'eje' ? '0-180' : campo === 'avl' || campo === 'avc' ? 'ej: 20/20' : '0.00'}
                  style={inputStyle}
                />
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <label style={labelStyle}>
          Adición (ADD)
          <input name="adicion" type="number" step="0.25" value={form.adicion}
            onChange={set} placeholder="ej: 2.00" style={inputStyle} />
        </label>
        <label style={labelStyle}>
          DIP (mm)
          <input name="dip" type="number" step="0.5" value={form.dip}
            onChange={set} placeholder="ej: 62.0" style={inputStyle} />
        </label>
      </div>

      <label style={labelStyle}>
        Observaciones
        <textarea name="observaciones" value={form.observaciones} onChange={set}
          rows={3} style={{ ...inputStyle, resize: 'vertical' }} />
      </label>

      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        <button type="button" onClick={onCancel} style={btnSecundario}>Cancelar</button>
        <button type="submit" disabled={loading} style={btnPrimario}>
          {loading ? 'Guardando...' : 'Registrar graduación'}
        </button>
      </div>
    </form>
  )
}

const labelStyle = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 500 }
const inputStyle = {
  padding: '7px 9px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db',
  fontSize: 13, width: '100%', boxSizing: 'border-box'
}
const btnPrimario = {
  padding: '8px 20px', background: 'var(--navy)', color: 'var(--white)',
  border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500
}
const btnSecundario = {
  padding: '8px 16px', background: 'transparent', border: '1px solid #d1d5db',
  borderRadius: 'var(--radius-md)', cursor: 'pointer'
}
