import { useState, useEffect } from 'react'
import { fetchAuth } from '../../context/AuthContext'
import { IconoImprimir } from '../Iconos'

const BASE = import.meta.env.VITE_API_URL || 'http://localhost:3000/api'

export default function RecetaImprimir({ pacienteId, graduacionId, onClose }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    Promise.all([
      fetchAuth(`${BASE}/pacientes/${pacienteId}`),
      fetchAuth(`${BASE}/pacientes/${pacienteId}/graduaciones`),
    ])
      .then(([paciente, graduaciones]) => {
        const grad = graduacionId
          ? graduaciones.find(g => g.id === graduacionId)
          : graduaciones[0]
        setData({ paciente, graduacion: grad })
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [pacienteId, graduacionId])

  if (loading) return (
    <div style={overlay}>
      <div style={modalBox}>
        <p style={{ textAlign: 'center', color: '#9ca3af', padding: 40 }}>Cargando receta...</p>
      </div>
    </div>
  )

  if (error || !data) return (
    <div style={overlay}>
      <div style={modalBox}>
        <p style={{ color: '#dc2626' }}>{error || 'No se pudo cargar la receta'}</p>
        <button onClick={onClose} style={btnOutline}>Cerrar</button>
      </div>
    </div>
  )

  const { paciente, graduacion: g } = data

  return (
    <div style={overlay}>
      <div style={{ ...modalBox, maxWidth: 520 }}>
        {/* Acciones */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }} className="no-print">
          <button onClick={onClose} style={btnOutline}>← Volver</button>
          <button onClick={() => window.print()} style={btnGold}><IconoImprimir size={14} /> Imprimir receta</button>
        </div>

        {/* Receta */}
        <div id="receta" style={{ fontFamily: 'Georgia, serif', padding: 8 }}>
          {/* Header */}
          <div style={{ textAlign: 'center', borderBottom: '2px solid #0d1b2a', paddingBottom: 16, marginBottom: 16 }}>
            <div style={{ fontSize: 20, fontWeight: 700, letterSpacing: '0.08em', color: '#0d1b2a' }}>
              PROYECCIÓN ÓPTICA
            </div>
            <div style={{ fontSize: 10, letterSpacing: '0.2em', color: '#b8974a', textTransform: 'uppercase', marginBottom: 4 }}>
              SALUD VISUAL
            </div>
            <div style={{ fontSize: 11, color: '#6b7280', fontStyle: 'italic' }}>
              Proyectamos tu mejor visión.
            </div>
            <div style={{ fontSize: 11, color: '#6b7280', marginTop: 4 }}>
              Cra 30 N° 29-61 Centro · Palmira · Tel: 316 428 3368
            </div>
            <div style={{ fontSize: 11, color: '#6b7280' }}>
              Optómetra: Isabel M. Cruz
            </div>
          </div>

          {/* Título */}
          <div style={{ textAlign: 'center', fontSize: 15, fontWeight: 700, letterSpacing: '0.1em', marginBottom: 16, color: '#0d1b2a' }}>
            RECETA ÓPTICA
          </div>

          {/* Datos del paciente */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16, fontSize: 12 }}>
            <div>
              <span style={{ color: '#6b7280' }}>Paciente: </span>
              <strong>{paciente.nombre} {paciente.apellido}</strong>
            </div>
            <div>
              <span style={{ color: '#6b7280' }}>Fecha: </span>
              <strong>{g?.fecha?.slice(0, 10) || new Date().toISOString().slice(0, 10)}</strong>
            </div>
            <div>
              <span style={{ color: '#6b7280' }}>RUT: </span>
              <strong>{paciente.rut}</strong>
            </div>
            <div>
              <span style={{ color: '#6b7280' }}>Teléfono: </span>
              <strong>{paciente.telefono || '—'}</strong>
            </div>
          </div>

          {/* Tabla de graduación */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 12, marginBottom: 16 }}>
            <thead>
              <tr style={{ background: '#0d1b2a', color: '#fff' }}>
                <th style={thRec}>OJO</th>
                <th style={thRec}>ESFERA</th>
                <th style={thRec}>CILINDRO</th>
                <th style={thRec}>EJE</th>
                <th style={thRec}>AV LEJOS</th>
                <th style={thRec}>AV CERCA</th>
              </tr>
            </thead>
            <tbody>
              <tr style={{ background: '#f9f7f4' }}>
                <td style={{ ...tdRec, fontWeight: 700, color: '#0d1b2a' }}>OD</td>
                <td style={tdRec}>{g?.od_esfera ?? '—'}</td>
                <td style={tdRec}>{g?.od_cilindro ?? '—'}</td>
                <td style={tdRec}>{g?.od_eje ? `${g.od_eje}°` : '—'}</td>
                <td style={tdRec}>{g?.od_avl ?? '—'}</td>
                <td style={tdRec}>{g?.od_avc ?? '—'}</td>
              </tr>
              <tr>
                <td style={{ ...tdRec, fontWeight: 700, color: '#0d1b2a' }}>OI</td>
                <td style={tdRec}>{g?.oi_esfera ?? '—'}</td>
                <td style={tdRec}>{g?.oi_cilindro ?? '—'}</td>
                <td style={tdRec}>{g?.oi_eje ? `${g.oi_eje}°` : '—'}</td>
                <td style={tdRec}>{g?.oi_avl ?? '—'}</td>
                <td style={tdRec}>{g?.oi_avc ?? '—'}</td>
              </tr>
            </tbody>
          </table>

          {/* ADD y DIP */}
          <div style={{ display: 'flex', gap: 24, marginBottom: 16, fontSize: 12 }}>
            {g?.adicion && (
              <div style={{ border: '1px solid #e5e7eb', borderRadius: 6, padding: '8px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 2 }}>ADICIÓN (ADD)</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#0d1b2a' }}>+{g.adicion}</div>
              </div>
            )}
            {g?.dip && (
              <div style={{ border: '1px solid #e5e7eb', borderRadius: 6, padding: '8px 16px', textAlign: 'center' }}>
                <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 2 }}>D.I.P. (mm)</div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#0d1b2a' }}>{g.dip}</div>
              </div>
            )}
          </div>

          {/* Observaciones */}
          {g?.observaciones && (
            <div style={{ border: '1px solid #e5e7eb', borderRadius: 6, padding: 12, marginBottom: 16, fontSize: 12 }}>
              <div style={{ fontSize: 10, color: '#6b7280', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.08em' }}>Observaciones</div>
              <div>{g.observaciones}</div>
            </div>
          )}

          {/* Firma */}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32, paddingTop: 16, borderTop: '1px solid #e5e7eb', fontSize: 11 }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ borderTop: '1px solid #0d1b2a', paddingTop: 4, minWidth: 160 }}>
                Isabel M. Cruz · Optómetra
              </div>
            </div>
            <div style={{ textAlign: 'center', fontSize: 10, color: '#9ca3af' }}>
              <div>Próximo control recomendado:</div>
              <div style={{ fontWeight: 600, color: '#0d1b2a' }}>1 año</div>
            </div>
          </div>

          <div style={{ textAlign: 'center', marginTop: 16, fontSize: 10, color: '#9ca3af', borderTop: '1px dashed #e5e7eb', paddingTop: 12 }}>
            Esta receta es válida por 1 año desde la fecha de emisión
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body > * { display: none !important; }
          #receta { display: block !important; font-size: 12px; }
          .no-print { display: none !important; }
        }
      `}</style>
    </div>
  )
}

const overlay  = { position: 'fixed', inset: 0, background: 'rgba(13,27,42,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }
const modalBox = { background: '#fff', borderRadius: 12, padding: 24, width: '90%', maxWidth: 580, maxHeight: '90vh', overflowY: 'auto', boxShadow: '0 24px 64px rgba(0,0,0,0.3)' }
const btnGold  = { padding: '9px 18px', background: 'linear-gradient(135deg, #b8974a, #d4b06a)', color: '#0d1b2a', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }
const btnOutline = { padding: '9px 16px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 8, cursor: 'pointer', fontSize: 13 }
const thRec = { padding: '8px 10px', textAlign: 'center', fontWeight: 600, fontSize: 11, letterSpacing: '0.06em' }
const tdRec = { padding: '10px', textAlign: 'center', border: '1px solid #e5e7eb' }
