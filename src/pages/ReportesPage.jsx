import { useState, useEffect } from 'react'
import { getReporteVentas, getControlAnual } from '../services/mejoras'
import { IconoVentas, IconoControl, IconoCheck, IconoAlerta } from '../components/Iconos'

const hoy    = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' })
const primerDiaMes = () => hoy().slice(0, 7) + '-01'
const fmt    = (n) => `$${Number(n || 0).toLocaleString('es-CL')}`

export default function ReportesPage() {
  const [desde, setDesde]     = useState(primerDiaMes())
  const [hasta, setHasta]     = useState(hoy())
  const [reporte, setReporte] = useState(null)
  const [control, setControl] = useState([])
  const [tab, setTab]         = useState('ventas')
  const [loading, setLoading] = useState(false)
  const [error, setError]     = useState(null)

  const cargarVentas = async () => {
    setLoading(true)
    setError(null)
    try { setReporte(await getReporteVentas({ desde, hasta })) }
    catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const cargarControl = async () => {
    setLoading(true)
    setError(null)
    try { setControl(await getControlAnual()) }
    catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  useEffect(() => { if (tab === 'ventas')  cargarVentas()  }, [tab])
  useEffect(() => { if (tab === 'control') cargarControl() }, [tab])

  const maxMonto = reporte?.por_dia?.length
    ? Math.max(...reporte.por_dia.map(d => Number(d.monto_total)))
    : 0

  return (
    <div style={container}>
      <h2 style={titulo}>Reportes</h2>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 0, borderBottom: '2px solid #e5e7eb', marginBottom: 20 }}>
        {[
          { id: 'ventas',  label: <><IconoVentas size={14} /> Ventas</> },
          { id: 'control', label: <><IconoControl size={14} /> Control anual</> },
        ].map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            padding: '10px 20px', border: 'none', cursor: 'pointer', fontSize: 14, fontWeight: 500,
            background: 'transparent', color: tab === t.id ? 'var(--navy)' : 'var(--gray-500)',
            borderBottom: tab === t.id ? '2px solid #6366f1' : '2px solid transparent',
            marginBottom: -2,
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {error && <p style={errorStyle}>{error}</p>}

      {/* ── TAB VENTAS ── */}
      {tab === 'ventas' && (
        <div>
          {/* Filtro de fechas */}
          <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end', marginBottom: 20, flexWrap: 'wrap' }}>
            <label style={labelStyle}>Desde
              <input type="date" value={desde} onChange={e => setDesde(e.target.value)} style={inputStyle} />
            </label>
            <label style={labelStyle}>Hasta
              <input type="date" value={hasta} onChange={e => setHasta(e.target.value)} style={inputStyle} />
            </label>
            <button onClick={cargarVentas} disabled={loading} style={btnPrimario}>
              {loading ? 'Cargando...' : 'Aplicar'}
            </button>
            {/* Accesos rápidos */}
            {[
              { label: 'Este mes', d: primerDiaMes(), h: hoy() },
              { label: 'Hoy',      d: hoy(),          h: hoy() },
            ].map(r => (
              <button key={r.label}
                onClick={() => { setDesde(r.d); setHasta(r.h) }}
                style={btnSecundario}>{r.label}
              </button>
            ))}
          </div>

          {reporte && (
            <>
              {/* Tarjetas resumen */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 24 }}>
                <TarjetaKPI label="Ventas realizadas" valor={reporte.resumen.total_ventas} tipo="numero" />
                <TarjetaKPI label="Total recaudado"   valor={reporte.resumen.monto_total}  tipo="monto" />
                <TarjetaKPI label="Ticket promedio"   valor={reporte.resumen.ticket_promedio} tipo="monto" />
                <TarjetaKPI label="Venta máxima"      valor={reporte.resumen.venta_maxima} tipo="monto" />
                <TarjetaKPI label="Total descuentos"  valor={reporte.resumen.total_descuentos} tipo="monto" color="#dc2626" />
                <TarjetaKPI label="Clientes distintos" valor={reporte.resumen.clientes_distintos} tipo="numero" />
              </div>

              {/* Métodos de pago */}
              {reporte.por_dia.length > 0 && (
                <div style={card}>
                  <h3 style={subtitulo}>Ventas por día</h3>
                  {/* Gráfico de barras simple */}
                  <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 140, marginBottom: 8 }}>
                    {reporte.por_dia.map(d => {
                      const pct = maxMonto > 0 ? (Number(d.monto_total) / maxMonto) * 100 : 0
                      return (
                        <div key={d.fecha} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
                          <div style={{ fontSize: 10, color: 'var(--gray-300)' }}>{fmt(d.monto_total)}</div>
                          <div title={`${d.fecha}: ${fmt(d.monto_total)}`}
                            style={{ width: '100%', height: `${Math.max(pct, 4)}%`, background: 'var(--navy)', borderRadius: '4px 4px 0 0', minHeight: 4 }} />
                          <div style={{ fontSize: 10, color: 'var(--gray-500)', writingMode: 'vertical-lr', transform: 'rotate(180deg)' }}>
                            {d.fecha.slice(5)}
                          </div>
                        </div>
                      )
                    })}
                  </div>
                </div>
              )}

              {/* Top productos */}
              {reporte.productos_top.length > 0 && (
                <div style={card}>
                  <h3 style={subtitulo}>Productos más vendidos</h3>
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                    <thead>
                      <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid #e5e7eb' }}>
                        <th style={th}>#</th>
                        <th style={th}>Producto</th>
                        <th style={th}>Unidades</th>
                        <th style={th}>Ventas</th>
                        <th style={th}>Total</th>
                      </tr>
                    </thead>
                    <tbody>
                      {reporte.productos_top.map((p, i) => (
                        <tr key={p.nombre_producto} style={{ borderBottom: '1px solid #f3f4f6' }}>
                          <td style={td}><strong style={{ color: i < 3 ? 'var(--navy)' : 'var(--gray-300)' }}>#{i + 1}</strong></td>
                          <td style={td}>{p.nombre_producto}</td>
                          <td style={td}>{p.unidades}</td>
                          <td style={td}>{p.num_ventas}</td>
                          <td style={td}><strong>{fmt(p.monto_total)}</strong></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {reporte.por_dia.length === 0 && (
                <p style={{ color: 'var(--gray-300)', textAlign: 'center', marginTop: 40 }}>
                  Sin ventas en el período seleccionado.
                </p>
              )}
            </>
          )}
        </div>
      )}

      {/* ── TAB CONTROL ANUAL ── */}
      {tab === 'control' && (
        <div>
          <p style={{ fontSize: 14, color: 'var(--gray-500)', marginBottom: 16 }}>
            Pacientes cuyo último control fue hace más de 12 meses o que nunca han tenido graduación registrada.
          </p>

          {loading && <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Cargando...</p>}

          {!loading && control.length === 0 && (
            <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--gray-300)' }}>
              <div style={{ marginBottom: 8 }}><IconoCheck size={32} style={{ color: '#000' }} />{/* Ícono en negro */}</div>
              <p>¡Todos los pacientes tienen su control al día!</p>
            </div>
          )}

          {control.length > 0 && (
            <>
              <div style={{ background: 'rgba(184,151,74,0.1)', border: '1px solid #fde047', borderRadius: 'var(--radius-md)', padding: 12, marginBottom: 16, fontSize: 14, color: '#7a5c1e' }}>
                <IconoAlerta size={14} /> <strong>{control.length} pacientes</strong> necesitan control visual
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid #e5e7eb' }}>
                    {['Paciente', 'RUT', 'Teléfono', 'Último control', 'Días sin control'].map(h => (
                      <th key={h} style={th}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {control.map(p => (
                    <tr key={p.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={td}><strong>{p.nombre} {p.apellido}</strong></td>
                      <td style={td}>{p.rut}</td>
                      <td style={td}>{p.telefono || '—'}</td>
                      <td style={td}>{p.ultima_graduacion?.slice(0, 10) || <span style={{ color: 'var(--danger)' }}>Sin registro</span>}</td>
                      <td style={td}>
                        <span style={{
                          color: p.dias_desde_control > 730 ? 'var(--danger)' : '#d97706',
                          fontWeight: 600
                        }}>
                          {p.ultima_graduacion ? `${p.dias_desde_control} días` : '—'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </>
          )}
        </div>
      )}
    </div>
  )
}

function TarjetaKPI({ label, valor, tipo, color = 'var(--navy)' }) {
  return (
    <div style={card}>
      <div style={{ fontSize: 12, color: 'var(--gray-300)', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 22, fontWeight: 700, color }}>
        {tipo === 'monto' ? fmt(valor) : Number(valor || 0).toLocaleString('es-CL')}
      </div>
    </div>
  )
}

const container  = { maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }
const titulo     = { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--navy)', marginBottom: 24 }
const subtitulo  = { fontFamily: 'var(--font-display)', fontSize: 18, fontWeight: 600, color: 'var(--navy)', marginBottom: 12 }
const card       = { background: 'var(--white)', border: '1px solid #e5e7eb', borderRadius: 'var(--radius-lg)', padding: 16, marginBottom: 16 }
const inputStyle = { padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', fontSize: 14 }
const labelStyle = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 500 }
const btnPrimario   = { padding: '8px 16px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500, fontSize: 14, alignSelf: 'flex-end' }
const btnSecundario = { padding: '8px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 14, alignSelf: 'flex-end' }
const th = { padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: 'var(--gray-700)' }
const td = { padding: '10px 12px', verticalAlign: 'middle' }
const errorStyle = { background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 14, marginBottom: 12 }
