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
