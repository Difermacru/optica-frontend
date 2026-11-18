import { useState } from 'react'
import { useAuth, fetchAuth } from '../context/AuthContext'
import { IconoVisto } from '../components/Iconos'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export default function PerfilPage() {
  const { usuario } = useAuth()
  const [form, setForm] = useState({ password_actual: '', password_nuevo: '', confirmar: '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [exito, setExito] = useState(false)

  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setExito(false)

    if (form.password_nuevo !== form.confirmar) {
      return setError('Las contraseñas nuevas no coinciden')
    }
    if (form.password_nuevo.length < 6) {
      return setError('La contraseña debe tener al menos 6 caracteres')
    }

    setLoading(true)
    try {
      await fetchAuth(`${BASE}/auth/me/password`, {
        method: 'PUT',
        body: JSON.stringify({
          password_actual: form.password_actual,
          password_nuevo: form.password_nuevo,
        }),
      })
      setExito(true)
      setForm({ password_actual: '', password_nuevo: '', confirmar: '' })
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const ROL_LABEL = { admin: 'Administrador', optometrista: 'Optometrista', vendedor: 'Vendedor' }

  return (
    <div style={container}>
      <h2 style={titulo}>Mi perfil</h2>

      {/* Datos del usuario */}
      <div style={card}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 20 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'linear-gradient(135deg, #0d1b2a, #1a2e44)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#b8974a', fontSize: 22, fontWeight: 700, fontFamily: 'Georgia, serif',
          }}>
            {usuario?.nombre?.charAt(0).toUpperCase()}
          </div>
          <div>
            <div style={{ fontFamily: 'Georgia, serif', fontSize: 20, fontWeight: 600, color: '#0d1b2a' }}>
              {usuario?.nombre}
            </div>
            <div style={{ fontSize: 12, color: '#b8974a', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              {ROL_LABEL[usuario?.rol] || usuario?.rol}
            </div>
            <div style={{ fontSize: 13, color: '#6b7280', marginTop: 2 }}>{usuario?.email}</div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <Campo label="Nombre" valor={usuario?.nombre} />
          <Campo label="Email" valor={usuario?.email} />
          <Campo label="Rol" valor={ROL_LABEL[usuario?.rol]} />
        </div>
      </div>

      {/* Cambio de contraseña */}
      <div style={card}>
        <h3 style={subtitulo}>Cambiar contraseña</h3>

        {exito && (
          <div style={{ background: 'rgba(26,107,74,0.08)', border: '1px solid rgba(26,107,74,0.2)', color: '#1a6b4a', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
            <IconoVisto size={14} /> Contraseña actualizada correctamente
          </div>
        )}
        {error && (
          <div style={{ background: 'rgba(192,57,43,0.08)', border: '1px solid rgba(192,57,43,0.2)', color: '#c0392b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14, maxWidth: 400 }}>
          <label style={labelStyle}>
            Contraseña actual
            <input
              name="password_actual" type="password"
              value={form.password_actual} onChange={set}
              required style={inputStyle}
            />
          </label>
          <label style={labelStyle}>
            Nueva contraseña
            <input
              name="password_nuevo" type="password"
              value={form.password_nuevo} onChange={set}
              required minLength={6} style={inputStyle}
              placeholder="Mínimo 6 caracteres"
            />
          </label>
          <label style={labelStyle}>
            Confirmar nueva contraseña
            <input
              name="confirmar" type="password"
              value={form.confirmar} onChange={set}
              required style={inputStyle}
            />
          </label>
          <button type="submit" disabled={loading} style={btnGold}>
            {loading ? 'Actualizando...' : 'Actualizar contraseña'}
          </button>
        </form>
      </div>
    </div>
  )
}

function Campo({ label, valor }) {
  return (
    <div>
      <div style={{ fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 14, color: '#0d1b2a', fontWeight: 500 }}>{valor || '—'}</div>
    </div>
  )
}

const container  = { maxWidth: 720, margin: '0 auto', padding: '32px 24px' }
const titulo     = { fontFamily: 'Georgia, serif', fontSize: 26, fontWeight: 600, color: '#0d1b2a', marginBottom: 24 }
const subtitulo  = { fontFamily: 'Georgia, serif', fontSize: 18, fontWeight: 600, color: '#0d1b2a', marginBottom: 16 }
const card       = { background: '#fff', border: '1px solid #ede9e2', borderRadius: 12, padding: 24, marginBottom: 16, boxShadow: '0 1px 3px rgba(13,27,42,0.08)' }
const inputStyle = { padding: '9px 12px', borderRadius: 8, border: '1px solid #c4bdb2', fontSize: 14, width: '100%', boxSizing: 'border-box' }
const labelStyle = { display: 'flex', flexDirection: 'column', gap: 5, fontSize: 12, fontWeight: 600, color: '#7d7469', letterSpacing: '0.06em', textTransform: 'uppercase' }
const btnGold    = { padding: '10px 20px', background: 'linear-gradient(135deg, #b8974a, #d4b06a)', color: '#0d1b2a', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13, letterSpacing: '0.04em' }
