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
