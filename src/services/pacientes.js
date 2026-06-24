import { fetchAuth } from '../context/AuthContext'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

// Retorna { ok, data, pagination } completo para soportar paginación
export const getPacientes = async (search = '', page = 1) => {
  const token = localStorage.getItem('token')
  const res = await fetch(
    `${BASE}/pacientes?search=${encodeURIComponent(search)}&page=${page}`,
    { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } }
  )
  const json = await res.json()
  if (!res.ok) throw new Error(json.error || 'Error al cargar pacientes')
  return json
}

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
  fetchAuth(`${BASE}/pacientes/${pacienteId}/graduaciones`, {
    method: 'POST',
    body: JSON.stringify(body),
  })

export const deleteGraduacion = (pacienteId, graduacionId) =>
  fetchAuth(`${BASE}/pacientes/${pacienteId}/graduaciones/${graduacionId}`, { method: 'DELETE' })
