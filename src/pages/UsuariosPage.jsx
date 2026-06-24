import { useState, useEffect } from 'react'
import { fetchAuth } from '../context/AuthContext'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'
const EMPTY = { nombre: '', email: '', password: '', rol: 'vendedor', activo: true }

export default function UsuariosPage() {
  const [usuarios, setUsuarios] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [seleccionado, setSeleccionado] = useState(null)
  const [loadingForm, setLoadingForm] = useState(false)

  const cargar = async () => {
    setLoading(true)
    try {
      const data = await fetchAuth(`${BASE}/auth/usuarios`)
      setUsuarios(data)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { cargar() }, [])

  const set = (e) => {
    const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value
    setForm(f => ({ ...f, [e.target.name]: val }))
  }

  const abrirNuevo = () => { setForm(EMPTY); setModal('nuevo') }
  const abrirEditar = (u) => { setSeleccionado(u); setForm({ ...u, password: '' }); setModal('editar') }

  const handleGuardar = async () => {
    setLoadingForm(true)
    try {
      if (modal === 'nuevo') {
        await fetchAuth(`${BASE}/auth/usuarios`, {
          method: 'POST',
          body: JSON.stringify(form),
        })
      } else {
        await fetchAuth(`${BASE}/auth/usuarios/${seleccionado.id}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        })
      }
      setModal(null)
      cargar()
    } catch (e) { setError(e.message) }
    finally { setLoadingForm(false) }
  }

  const ROL_COLOR = {
    admin:         { bg: '#ede9fe', text: '#6d28d9' },
    optometrista:  { bg: 'rgba(29,78,122,0.1)', text: 'var(--info)' },
    vendedor:      { bg: 'rgba(26,107,74,0.1)', text: 'var(--success)' },
  }

  return (
    <div style={container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={titulo}>Usuarios</h2>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Nuevo usuario</button>
      </div>

      {error && <p style={errorStyle}>{error}</p>}
      {loading && <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Cargando...</p>}

      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
        <thead>
          <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid #e5e7eb' }}>
            {['Nombre', 'Email', 'Rol', 'Estado', 'Acciones'].map(h => (
              <th key={h} style={th}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {usuarios.map(u => {
            const rc = ROL_COLOR[u.rol] || {}
            return (
              <tr key={u.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                <td style={td}><strong>{u.nombre}</strong></td>
                <td style={td}>{u.email}</td>
                <td style={td}>
                  <span style={{ ...chip, background: rc.bg, color: rc.text }}>
                    {u.rol}
                  </span>
                </td>
                <td style={td}>
                  <span style={{ color: u.activo ? 'var(--success)' : 'var(--danger)', fontSize: 13 }}>
                    {u.activo ? 'Activo' : 'Inactivo'}
                  </span>
                </td>
                <td style={td}>
                  <button onClick={() => abrirEditar(u)} style={btnSmall}>Editar</button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      {(modal === 'nuevo' || modal === 'editar') && (
        <div style={overlay}>
          <div style={modalBox}>
            <h3 style={{ marginBottom: 16, fontWeight: 500 }}>
              {modal === 'nuevo' ? 'Nuevo usuario' : 'Editar usuario'}
            </h3>
            <div style={{ display: 'grid', gap: 12 }}>
              <label style={labelStyle}>
                Nombre *
                <input name="nombre" value={form.nombre} onChange={set} style={inputStyle} />
              </label>
              <label style={labelStyle}>
                Email *
                <input name="email" type="email" value={form.email} onChange={set} style={inputStyle} />
              </label>
              {modal === 'nuevo' && (
                <label style={labelStyle}>
                  Contraseña *
                  <input name="password" type="password" value={form.password} onChange={set} style={inputStyle} />
                </label>
              )}
              <label style={labelStyle}>
                Rol
                <select name="rol" value={form.rol} onChange={set} style={inputStyle}>
                  <option value="admin">Administrador</option>
                  <option value="optometrista">Optometrista</option>
                  <option value="vendedor">Vendedor</option>
                </select>
              </label>
              {modal === 'editar' && (
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 14 }}>
                  <input name="activo" type="checkbox" checked={form.activo} onChange={set} />
                  Usuario activo
                </label>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={() => setModal(null)} style={btnSecundario}>Cancelar</button>
              <button onClick={handleGuardar} disabled={loadingForm} style={btnPrimario}>
                {loadingForm ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const container = { maxWidth: 920, margin: '0 auto', padding: '32px 24px' }
const titulo = { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--navy)', marginBottom: 0 }
const th = { padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: 'var(--gray-700)' }
const td = { padding: '10px 12px', verticalAlign: 'middle' }
const chip = { fontSize: 12, padding: '2px 8px', borderRadius: 'var(--radius-lg)', fontWeight: 500 }
const inputStyle = { padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', fontSize: 14, width: '100%', boxSizing: 'border-box' }
const labelStyle = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 500 }
const btnPrimario = { padding: '8px 16px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500, fontSize: 14 }
const btnSecundario = { padding: '8px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 14 }
const btnSmall = { padding: '4px 8px', background: 'var(--gray-50)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }
const errorStyle = { background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 14, marginBottom: 12 }
const overlay = { position: 'fixed', inset: 0, background: 'rgba(13,27,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }
const modalBox = { background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: 24, width: '90%', maxWidth: 420 }
