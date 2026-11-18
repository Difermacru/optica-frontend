import { useState, useEffect } from 'react'
import { getProductos, createVenta, getVentas, anularVenta, getResumenDia } from '../services/inventario'
import { getPacientes } from '../services/pacientes'
import { IconoPacientes, IconoCarrito, IconoHistorial, IconoBuscar, IconoVisto } from '../components/Iconos'

const hoy = () => new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' })

export default function VentasPage() {
  const [vista, setVista] = useState('pos')
  const [productos, setProductos] = useState([])
  const [busqProducto, setBusqProducto] = useState('')
  const [carrito, setCarrito] = useState([])
  const [descuento, setDescuento] = useState(0)
  const [metodoPago, setMetodoPago] = useState('efectivo')
  const [paciente, setPaciente] = useState(null)
  const [busqPaciente, setBusqPaciente] = useState('')
  const [pacientes, setPacientes] = useState([])
  const [mostrarPacientes, setMostrarPacientes] = useState(false)
  const [notas, setNotas] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [ventaExitosa, setVentaExitosa] = useState(null)

  const [ventas, setVentas] = useState([])
  const [resumen, setResumen] = useState(null)
  const [loadingHistorial, setLoadingHistorial] = useState(false)

  useEffect(() => {
    if (!busqProducto) { setProductos([]); return }
    const t = setTimeout(() =>
      getProductos({ search: busqProducto }).then(setProductos).catch(() => { }), 300)
    return () => clearTimeout(t)
  }, [busqProducto])

  useEffect(() => {
    if (busqPaciente.length < 2) { setPacientes([]); return }
    // La API devuelve { ok, data, pagination }: usamos data como lista de pacientes
    const t = setTimeout(() =>
      getPacientes(busqPaciente).then(r => { setPacientes(r.data ?? r); setMostrarPacientes(true) }).catch(() => { }), 300)
    return () => clearTimeout(t)
  }, [busqPaciente])

  const cargarHistorial = async () => {
    setLoadingHistorial(true)
    try {
      const [v, r] = await Promise.all([getVentas({ desde: hoy(), hasta: hoy() }), getResumenDia(hoy())])
      setVentas(v)
      setResumen(r)
    } catch (e) { setError(e.message) }
    finally { setLoadingHistorial(false) }
  }

  useEffect(() => { if (vista === 'historial') cargarHistorial() }, [vista])

  const agregarProducto = (p) => {
    setCarrito(prev => {
      const existe = prev.find(i => i.producto_id === p.id)
      if (existe) return prev.map(i => i.producto_id === p.id ? { ...i, cantidad: i.cantidad + 1 } : i)
      return [...prev, { producto_id: p.id, nombre_producto: p.nombre, precio_unit: Number(p.precio_venta), cantidad: 1 }]
    })
    setBusqProducto('')
    setProductos([])
  }

  const cambiarCantidad = (idx, val) => {
    const n = parseInt(val)
    if (n < 1) return
    setCarrito(prev => prev.map((i, j) => j === idx ? { ...i, cantidad: n } : i))
  }

  const cambiarPrecio = (idx, val) => {
    setCarrito(prev => prev.map((i, j) => j === idx ? { ...i, precio_unit: Number(val) } : i))
  }

  const quitarItem = (idx) => setCarrito(prev => prev.filter((_, j) => j !== idx))

  const subtotal = carrito.reduce((s, i) => s + i.precio_unit * i.cantidad, 0)
  const total = subtotal - Number(descuento)

  const handleVenta = async () => {
    if (carrito.length === 0) return setError('Agrega al menos un producto')
    setLoading(true)
    setError(null)
    try {
      const venta = await createVenta({
        paciente_id: paciente?.id || null,
        items: carrito,
        descuento: Number(descuento),
        metodo_pago: metodoPago,
        notas,
      })
      setVentaExitosa(venta)
      setCarrito([])
      setDescuento(0)
      setPaciente(null)
      setBusqPaciente('')
      setNotas('')
      setVista('historial')
      cargarHistorial()
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const handleAnular = async (id) => {
    if (!confirm('¿Anular esta venta? Se devolverá el stock.')) return
    try {
      await anularVenta(id)
      cargarHistorial()
    } catch (e) { setError(e.message) }
  }

  return (
    <div style={container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={titulo}>Ventas</h2>
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={() => setVista('pos')} style={vista === 'pos' ? btnPrimario : btnSecundario}><IconoCarrito size={14} /> POS</button>
          <button onClick={() => setVista('historial')} style={vista === 'historial' ? btnPrimario : btnSecundario}><IconoHistorial size={14} /> Historial</button>
        </div>
      </div>

      {error && <p style={errorStyle}>{error}</p>}

      {ventaExitosa && (
        <div style={{ background: 'rgba(26,107,74,0.1)', border: '1px solid #16a34a', borderRadius: 'var(--radius-md)', padding: 16, marginBottom: 16 }}>
          <strong style={{ color: 'var(--success)' }}><IconoVisto size={14} /> Venta #{ventaExitosa.id} registrada</strong>
          <span style={{ color: 'var(--success)', marginLeft: 8 }}>Total: ${Number(ventaExitosa.total).toLocaleString('es-CL')}</span>
          <button onClick={() => setVentaExitosa(null)} style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--success)' }}>×</button>
        </div>
      )}

      {vista === 'pos' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 16 }}>
          <div>
            <div style={{ position: 'relative', marginBottom: 16 }}>
              {/* Lupa dibujada encima del input (un SVG no se puede poner dentro del placeholder) */}
              <IconoBuscar size={14} style={{
                position: 'absolute', left: 10, top: '50%',  // A la izquierda, centrada en vertical
                transform: 'translateY(-50%)',
                color: 'var(--gray-300)',                    // Mismo gris que el placeholder
                pointerEvents: 'none',                       // Deja hacer clic en el input a través del ícono
              }} />
              <input value={busqProducto} onChange={e => setBusqProducto(e.target.value)}
                placeholder="Buscar producto para agregar..."
                style={{ ...inputStyle, width: '100%', boxSizing: 'border-box', paddingLeft: 32 }} />{/* Espacio para la lupa */}
              {productos.length > 0 && (
                <div style={dropdown}>
                  {productos.map(p => (
                    <div key={p.id} onClick={() => agregarProducto(p)} style={dropdownItem}>
                      <div><strong>{p.nombre}</strong> {p.marca && <span style={{ color: 'var(--gray-300)', fontSize: 12 }}>— {p.marca}</span>}</div>
                      <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>
                        Stock: {p.stock} | ${Number(p.precio_venta).toLocaleString('es-CL')}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {carrito.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '48px 0', color: 'var(--gray-300)' }}>
                <div><IconoCarrito size={32} /></div>
                <p>Busca un producto para agregarlo</p>
              </div>
            ) : (
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                <thead>
                  <tr style={{ borderBottom: '2px solid #e5e7eb', background: 'var(--gray-50)' }}>
                    <th style={th}>Producto</th>
                    <th style={th}>Cant.</th>
                    <th style={th}>Precio unit.</th>
                    <th style={th}>Subtotal</th>
                    <th style={th}></th>
                  </tr>
                </thead>
                <tbody>
                  {carrito.map((item, idx) => (
                    <tr key={idx} style={{ borderBottom: '1px solid #f3f4f6' }}>
                      <td style={td}>{item.nombre_producto}</td>
                      <td style={td}>
                        <input type="number" min="1" value={item.cantidad}
                          onChange={e => cambiarCantidad(idx, e.target.value)}
                          style={{ ...inputStyle, width: 60, padding: '4px 6px' }} />
                      </td>
                      <td style={td}>
                        <input type="number" value={item.precio_unit}
                          onChange={e => cambiarPrecio(idx, e.target.value)}
                          style={{ ...inputStyle, width: 100, padding: '4px 6px' }} />
                      </td>
                      <td style={td}><strong>${(item.precio_unit * item.cantidad).toLocaleString('es-CL')}</strong></td>
                      <td style={td}>
                        <button onClick={() => quitarItem(idx)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)', fontSize: 16 }}>×</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={card}>
              <div style={{ fontWeight: 500, marginBottom: 8, fontSize: 14 }}>Paciente (opcional)</div>
              {paciente ? (
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontWeight: 500, fontSize: 14 }}>{paciente.nombre} {paciente.apellido}</div>
                    <div style={{ fontSize: 12, color: 'var(--gray-500)' }}>{paciente.rut}</div>
                  </div>
                  <button onClick={() => { setPaciente(null); setBusqPaciente('') }} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--danger)' }}>×</button>
                </div>
              ) : (
                <div style={{ position: 'relative' }}>
                  <input value={busqPaciente} onChange={e => setBusqPaciente(e.target.value)}
                    placeholder="Buscar paciente..." style={inputStyle} />
                  {mostrarPacientes && pacientes.length > 0 && (
                    <div style={{ ...dropdown, zIndex: 50 }}>
                      {pacientes.map(p => (
                        <div key={p.id} onClick={() => { setPaciente(p); setBusqPaciente(''); setMostrarPacientes(false) }} style={dropdownItem}>
                          {p.nombre} {p.apellido} — <span style={{ color: 'var(--gray-300)', fontSize: 12 }}>{p.rut}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            <div style={card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: 14 }}>
                <span>Subtotal</span><span>${subtotal.toLocaleString('es-CL')}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 14 }}>
                <span>Descuento</span>
                <input type="number" min="0" value={descuento} onChange={e => setDescuento(e.target.value)}
                  style={{ ...inputStyle, width: 100, padding: '4px 8px', textAlign: 'right' }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 18, fontWeight: 600, borderTop: '2px solid #e5e7eb', paddingTop: 10 }}>
                <span>Total</span><span>${total.toLocaleString('es-CL')}</span>
              </div>
            </div>

            <div style={card}>
              <div style={{ fontWeight: 500, marginBottom: 8, fontSize: 14 }}>Método de pago</div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                {['efectivo', 'debito', 'credito', 'transferencia'].map(m => (
                  <button key={m} onClick={() => setMetodoPago(m)}
                    style={{
                      padding: '8px', borderRadius: 'var(--radius-md)', border: '1px solid',
                      borderColor: metodoPago === m ? 'var(--navy)' : 'var(--gray-300)',
                      background: metodoPago === m ? '#ede9fe' : 'var(--white)',
                      color: metodoPago === m ? 'var(--navy)' : 'var(--gray-700)',
                      cursor: 'pointer', fontSize: 13, fontWeight: metodoPago === m ? 600 : 400,
                      textTransform: 'capitalize'
                    }}>
                    {m}
                  </button>
                ))}
              </div>
            </div>

            <textarea value={notas} onChange={e => setNotas(e.target.value)}
              placeholder="Notas de la venta..." rows={2}
              style={{ ...inputStyle, resize: 'none' }} />

            <button onClick={handleVenta} disabled={loading || carrito.length === 0} style={{
              padding: '14px', background: 'linear-gradient(135deg, var(--gold), var(--gold-light))', color: 'var(--navy)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 700, fontSize: 15, letterSpacing: '0.06em', boxShadow: '0 4px 16px rgba(184,151,74,0.3)', width: '100%', opacity: carrito.length === 0 ? 0.5 : 1
            }}>
              {loading ? 'Procesando...' : `Cobrar $${total.toLocaleString('es-CL')}`}
            </button>
          </div>
        </div>
      )}

      {vista === 'historial' && (
        <div>
          {resumen && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
              <ResumenCard label="Ventas hoy" valor={resumen.total_ventas} tipo="numero" />
              <ResumenCard label="Total recaudado" valor={resumen.total_monto} tipo="monto" />
              <ResumenCard label="Efectivo" valor={resumen.efectivo} tipo="monto" />
              <ResumenCard label="Transferencia" valor={resumen.transferencia} tipo="monto" />
            </div>
          )}

          {loadingHistorial && <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Cargando...</p>}

          {ventas.map(v => (
            <div key={v.id} style={{ ...card, marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <strong>Venta #{v.id}</strong>
                  <span style={{ marginLeft: 10, fontSize: 13, color: 'var(--gray-500)' }}>{v.created_at?.slice(0, 16).replace('T', ' ')}</span>
                  {v.estado === 'anulada' && <span style={{ marginLeft: 8, color: 'var(--danger)', fontSize: 12 }}>ANULADA</span>}
                </div>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <strong>${Number(v.total).toLocaleString('es-CL')}</strong>
                  <span style={{ fontSize: 12, color: 'var(--gray-500)', textTransform: 'capitalize' }}>{v.metodo_pago}</span>
                  {v.estado === 'completada' && (
                    <button onClick={() => handleAnular(v.id)} style={{ ...btnSmall, color: 'var(--danger)' }}>Anular</button>
                  )}
                </div>
              </div>
              {v.nombre && <div style={{ fontSize: 13, color: 'var(--gray-500)', marginTop: 4 }}><IconoPacientes size={13} /> {v.nombre} {v.apellido}</div>}
            </div>
          ))}

          {!loadingHistorial && ventas.length === 0 && (
            <p style={{ color: 'var(--gray-300)', textAlign: 'center', marginTop: 40 }}>Sin ventas hoy.</p>
          )}
        </div>
      )}
    </div>
  )
}

function ResumenCard({ label, valor, tipo }) {
  return (
    <div style={card}>
      <div style={{ fontSize: 12, color: 'var(--gray-300)', marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 20, fontWeight: 600 }}>
        {tipo === 'monto' ? `$${Number(valor).toLocaleString('es-CL')}` : valor}
      </div>
    </div>
  )
}

const container = { maxWidth: 1150, margin: '0 auto', padding: '32px 24px' }
const titulo = { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--navy)', marginBottom: 0 }
const card = { background: 'var(--white)', border: '1px solid #e5e7eb', borderRadius: 'var(--radius-lg)', padding: 16 }
const inputStyle = { padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', fontSize: 14, width: '100%', boxSizing: 'border-box' }
const btnPrimario = { padding: '8px 16px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500, fontSize: 14 }
const btnSecundario = { padding: '8px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 14 }
const btnSmall = { padding: '4px 8px', background: 'var(--gray-50)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }
const th = { padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600 }
const td = { padding: '10px 12px', verticalAlign: 'middle' }
const errorStyle = { background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 14, marginBottom: 12 }
const dropdown = { position: 'absolute', top: '100%', left: 0, right: 0, background: 'var(--white)', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', zIndex: 10, boxShadow: '0 4px 12px rgba(0,0,0,0.1)', maxHeight: 220, overflowY: 'auto' }
const dropdownItem = { padding: '10px 12px', cursor: 'pointer', borderBottom: '1px solid #f3f4f6', fontSize: 14 }
