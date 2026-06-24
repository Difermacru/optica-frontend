// ============================================================
// REEMPLAZA el contenido de estos archivos en src/services/
// ============================================================

// ── pacientes.js ─────────────────────────────────────────────
/*
import { fetchAuth } from '../context/AuthContext'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export const getPacientes = (search = '') =>
  fetchAuth(`${BASE}/pacientes?search=${encodeURIComponent(search)}`)

export const getPaciente = (id) =>
  fetchAuth(`${BASE}/pacientes/${id}`)

export const createPaciente = (body) =>
  fetchAuth(`${BASE}/pacientes`, { method: 'POST', body: JSON.stringify(body) })

export const updatePaciente = (id, body) =>
  fetchAuth(`${BASE}/pacientes/${id}`, { method: 'PUT', body: JSON.stringify(body) })

export const deletePaciente = (id) =>
  fetchAuth(`${BASE}/pacientes/${id}`, { method: 'DELETE' })

export const getGraduaciones = (pacienteId) =>
  fetchAuth(`${BASE}/pacientes/${pacienteId}/graduaciones`)

export const createGraduacion = (pacienteId, body) =>
  fetchAuth(`${BASE}/pacientes/${pacienteId}/graduaciones`, { method: 'POST', body: JSON.stringify(body) })

export const deleteGraduacion = (pacienteId, graduacionId) =>
  fetchAuth(`${BASE}/pacientes/${pacienteId}/graduaciones/${graduacionId}`, { method: 'DELETE' })
*/

// ── citas.js ──────────────────────────────────────────────────
/*
import { fetchAuth } from '../context/AuthContext'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export const getCitasDelDia = (fecha) =>
  fetchAuth(`${BASE}/citas?fecha=${fecha}`)

export const getCitasPorRango = (desde, hasta) =>
  fetchAuth(`${BASE}/citas/rango?desde=${desde}&hasta=${hasta}`)

export const createCita = (body) =>
  fetchAuth(`${BASE}/citas`, { method: 'POST', body: JSON.stringify(body) })

export const updateCita = (id, body) =>
  fetchAuth(`${BASE}/citas/${id}`, { method: 'PUT', body: JSON.stringify(body) })

export const cambiarEstado = (id, estado) =>
  fetchAuth(`${BASE}/citas/${id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado }) })

export const deleteCita = (id) =>
  fetchAuth(`${BASE}/citas/${id}`, { method: 'DELETE' })
*/

// ── inventario.js ─────────────────────────────────────────────
/*
import { fetchAuth } from '../context/AuthContext'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export const getCategorias = () =>
  fetchAuth(`${BASE}/productos/categorias`)

export const getProductos = ({ search = '', categoria_id = '', stock_bajo = false } = {}) =>
  fetchAuth(`${BASE}/productos?search=${encodeURIComponent(search)}&categoria_id=${categoria_id}&stock_bajo=${stock_bajo}`)

export const createProducto = (body) =>
  fetchAuth(`${BASE}/productos`, { method: 'POST', body: JSON.stringify(body) })

export const updateProducto = (id, body) =>
  fetchAuth(`${BASE}/productos/${id}`, { method: 'PUT', body: JSON.stringify(body) })

export const deleteProducto = (id) =>
  fetchAuth(`${BASE}/productos/${id}`, { method: 'DELETE' })

export const ajustarStock = (id, cantidad) =>
  fetchAuth(`${BASE}/productos/${id}/stock`, { method: 'PATCH', body: JSON.stringify({ cantidad }) })

export const getVentas = ({ desde = '', hasta = '', paciente_id = '' } = {}) =>
  fetchAuth(`${BASE}/ventas?desde=${desde}&hasta=${hasta}&paciente_id=${paciente_id}`)

export const getVenta = (id) =>
  fetchAuth(`${BASE}/ventas/${id}`)

export const createVenta = (body) =>
  fetchAuth(`${BASE}/ventas`, { method: 'POST', body: JSON.stringify(body) })

export const anularVenta = (id) =>
  fetchAuth(`${BASE}/ventas/${id}/anular`, { method: 'PATCH' })

export const getResumenDia = (fecha) =>
  fetchAuth(`${BASE}/ventas/resumen?fecha=${fecha}`)
*/
