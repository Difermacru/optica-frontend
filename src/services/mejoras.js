import { fetchAuth } from '../context/AuthContext'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// ── Órdenes de laboratorio ────────────────────────────────
export const getOrdenes = ({ estado = '', desde = '', hasta = '' } = {}) =>
  fetchAuth(`${BASE}/ordenes?estado=${estado}&desde=${desde}&hasta=${hasta}`)

export const createOrden = (body) =>
  fetchAuth(`${BASE}/ordenes`, { method: 'POST', body: JSON.stringify(body) })

export const cambiarEstadoOrden = (id, estado, notas = '') =>
  fetchAuth(`${BASE}/ordenes/${id}/estado`, {
    method: 'PATCH',
    body: JSON.stringify({ estado, notas }),
  })

export const deleteOrden = (id) =>
  fetchAuth(`${BASE}/ordenes/${id}`, { method: 'DELETE' })

// ── Reportes ──────────────────────────────────────────────
export const getReporteVentas = ({ desde = '', hasta = '' } = {}) =>
  fetchAuth(`${BASE}/reportes/ventas?desde=${desde}&hasta=${hasta}`)

export const getControlAnual = () =>
  fetchAuth(`${BASE}/reportes/control-anual`)

export const getVentasPaciente = (pacienteId) =>
  fetchAuth(`${BASE}/reportes/paciente/${pacienteId}/ventas`)

export const getVentaParaImprimir = (ventaId) =>
  fetchAuth(`${BASE}/reportes/venta/${ventaId}/imprimir`)
