import { useState } from 'react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage({ onLogin }) {
  const { login } = useAuth()
  const [form, setForm]     = useState({ email: '', password: '' })
  const [error, setError]   = useState(null)
  const [loading, setLoading] = useState(false)

  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      const u = await login(form.email, form.password)
      onLogin(u)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--navy)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Decoración de fondo */}
      <div style={{
        position: 'absolute', width: 600, height: 600,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(184,151,74,0.06) 0%, transparent 70%)',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        pointerEvents: 'none',
      }} />

      <div style={{
        width: '100%', maxWidth: 400,
        background: 'rgba(255,255,255,0.04)',
        border: '1px solid rgba(184,151,74,0.25)',
        borderRadius: 'var(--radius-xl)',
        padding: '48px 40px',
        backdropFilter: 'blur(12px)',
        boxShadow: '0 24px 64px rgba(0,0,0,0.4)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{
            width: 64, height: 64, borderRadius: '50%', margin: '0 auto 16px',
            background: 'radial-gradient(circle at 35% 35%, #7ab3e8, #1a4a7a, #0d1b2a)',
            boxShadow: '0 0 24px rgba(122,179,232,0.3)',
          }} />
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: 22,
            fontWeight: 600,
            color: 'var(--white)',
            letterSpacing: '0.06em',
            marginBottom: 4,
          }}>
            PROYECCIÓN ÓPTICA
          </div>
          <div style={{
            fontSize: 10, color: 'var(--gold)',
            letterSpacing: '0.2em', textTransform: 'uppercase',
            marginBottom: 6,
          }}>
            SALUD VISUAL
          </div>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontStyle: 'italic',
            fontSize: 13,
            color: 'rgba(255,255,255,0.4)',
          }}>
            Proyectamos tu mejor visión.
          </div>
        </div>

        {error && (
          <div style={{
            background: 'rgba(192,57,43,0.15)',
            border: '1px solid rgba(192,57,43,0.4)',
            color: '#ff8a80',
            padding: '10px 14px',
            borderRadius: 'var(--radius-md)',
            fontSize: 13,
            marginBottom: 20,
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
              Correo electrónico
            </label>
            <input
              name="email" type="email" value={form.email} onChange={set}
              placeholder="correo@proyeccionoptica.com" required
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(184,151,74,0.3)',
                color: 'var(--white)',
                borderRadius: 'var(--radius-md)',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11, color: 'var(--gold)', letterSpacing: '0.1em', textTransform: 'uppercase', display: 'block', marginBottom: 6 }}>
              Contraseña
            </label>
            <input
              name="password" type="password" value={form.password} onChange={set}
              placeholder="••••••••" required
              style={{
                background: 'rgba(255,255,255,0.06)',
                border: '1px solid rgba(184,151,74,0.3)',
                color: 'var(--white)',
                borderRadius: 'var(--radius-md)',
              }}
            />
          </div>

          <button type="submit" disabled={loading} style={{
            marginTop: 8,
            padding: '13px',
            background: loading ? 'rgba(184,151,74,0.4)' : 'linear-gradient(135deg, var(--gold), var(--gold-light))',
            color: 'var(--navy)',
            border: 'none',
            borderRadius: 'var(--radius-md)',
            fontWeight: 700,
            fontSize: 14,
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: loading ? 'none' : '0 4px 16px rgba(184,151,74,0.3)',
            transition: 'all 0.2s',
            fontFamily: 'var(--font-body)',
          }}>
            {loading ? 'Ingresando...' : 'Ingresar al sistema'}
          </button>
        </form>
      </div>
    </div>
  )
}
