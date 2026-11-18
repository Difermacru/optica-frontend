import { useState, useEffect } from 'react'
import { getVentaParaImprimir } from '../../services/mejoras'
import { IconoImprimir } from '../Iconos'
// Emblema del logo (P + lente)
import emblema from '../../assets/logo-emblema.png'

export default function BoletaImprimir({ ventaId, onClose }) {
  const [venta, setVenta]     = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  // FIX: useEffect, no useState
  useEffect(() => {
    setLoading(true)
    setError(null)
    getVentaParaImprimir(ventaId)
      .then(setVenta)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false))
  }, [ventaId])

  if (loading) return (
    <div style={overlay}>
      <div style={modalBox}>
        <p style={{ textAlign: 'center', color: 'var(--gray-300)', padding: 40 }}>Cargando boleta...</p>
      </div>
    </div>
  )

  if (error) return (
    <div style={overlay}>
      <div style={modalBox}>
        <p style={{ color: 'var(--danger)', marginBottom: 12 }}>Error: {error}</p>
        <button onClick={onClose} style={btnSecundario}>Cerrar</button>
      </div>
    </div>
  )

  if (!venta) return null

  return (
    <div style={overlay}>
      <div style={{ ...modalBox, maxWidth: 480 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }} className="no-print">
          <button onClick={onClose} style={btnSecundario}>← Volver</button>
          <button onClick={() => window.print()} style={btnPrimario}><IconoImprimir size={14} /> Imprimir</button>
        </div>

        <div id="boleta" style={{ fontFamily: 'monospace', fontSize: 13, lineHeight: 1.6 }}>
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              {/* Emblema del logo al lado del nombre */}
              <img src={emblema} alt="" style={{ height: 22, width: 'auto', verticalAlign: 'middle', marginRight: 6 }} />
              Proyección Óptica
            </div>
            <div style={{ fontSize: 11, color: 'var(--gray-500)' }}>Boleta de Venta N° {venta.id}</div>
          </div>

          <Linea />

          <div style={{ marginBottom: 8 }}>
            <Row label="Fecha"  value={venta.fecha?.slice(0, 10)} />
            <Row label="Hora"   value={venta.created_at?.slice(11, 16)} />
            {venta.nombre && <Row label="Cliente" value={`${venta.nombre} ${venta.apellido}`} />}
            {venta.rut    && <Row label="RUT"     value={venta.rut} />}
          </div>

          <Linea />

          <div style={{ marginBottom: 8 }}>
            {venta.detalle?.map((item, i) => (
              <div key={i} style={{ marginBottom: 6 }}>
                <div style={{ fontWeight: 600 }}>{item.nombre_producto}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--gray-500)' }}>
                  <span>{item.cantidad} × ${Number(item.precio_unit).toLocaleString('es-CL')}</span>
                  <span>${Number(item.subtotal).toLocaleString('es-CL')}</span>
                </div>
              </div>
            ))}
          </div>

          <Linea />

          <Row label="Subtotal" value={`$${Number(venta.subtotal).toLocaleString('es-CL')}`} />
          {Number(venta.descuento) > 0 && (
            <Row label="Descuento" value={`-$${Number(venta.descuento).toLocaleString('es-CL')}`} />
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: 16, marginTop: 6 }}>
            <span>TOTAL</span>
            <span>${Number(venta.total).toLocaleString('es-CL')}</span>
          </div>
          <Row label="Pago" value={venta.metodo_pago?.toUpperCase()} />

          <Linea />
          <div style={{ textAlign: 'center', fontSize: 11, color: 'var(--gray-300)', marginTop: 8 }}>
            ¡Gracias por su compra!
          </div>
        </div>
      </div>

      <style>{`
        @media print {
          body > *:not(#root) { display: none; }
          .no-print { display: none !important; }
          #boleta { font-size: 12px; }
        }
      `}</style>
    </div>
  )
}

function Linea() {
  return <div style={{ borderTop: '1px dashed #d1d5db', margin: '8px 0' }} />
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 2 }}>
      <span style={{ color: 'var(--gray-500)' }}>{label}:</span>
      <span>{value}</span>
    </div>
  )
}

const overlay       = { position: 'fixed', inset: 0, background: 'rgba(13,27,42,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)' }
const modalBox      = { background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: 24, width: '90%', maxWidth: 520, maxHeight: '90vh', overflowY: 'auto' }
const btnPrimario   = { padding: '8px 16px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500 }
const btnSecundario = { padding: '8px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', cursor: 'pointer' }
