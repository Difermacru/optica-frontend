import { createContext, useContext, useState, useEffect, useCallback } from 'react'

const AuthContext = createContext(null)

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem('token')
    const u     = localStorage.getItem('usuario')
    if (token && u) {
      try { setUsuario(JSON.parse(u)) } catch { logout() }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res  = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.error || 'Credenciales incorrectas')
    localStorage.setItem('token',   data.data.token)
    localStorage.setItem('usuario', JSON.stringify(data.data.usuario))
    setUsuario(data.data.usuario)
    return data.data.usuario
  }

  const logout = useCallback(() => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
  }, [])

  return (
    <AuthContext.Provider value={{ usuario, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)

/**
 * Helper para fetch autenticado.
 * - Adjunta el token JWT automáticamente.
 * - Si el servidor responde 401 (token expirado/inválido), limpia la sesión
 *   y redirige al login recargando la página.
 * - Retorna data.data directamente.
 */
export const fetchAuth = async (url, options = {}) => {
  const token = localStorage.getItem('token')

  const res = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  })

  // Token expirado → limpiar sesión y recargar
  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    window.location.reload()
    return
  }

  const data = await res.json()
  if (!res.ok) throw new Error(data.error || 'Error en la solicitud')
  return data.data
}
