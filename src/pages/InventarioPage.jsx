import { useState, useEffect, useCallback } from 'react'
import { getProductos, getCategorias, createProducto, updateProducto, deleteProducto, ajustarStock } from '../services/inventario'
import { IconoAlerta } from '../components/Iconos'

const EMPTY = { codigo: '', nombre: '', categoria_id: '', marca: '', precio_costo: '', precio_venta: '', stock: '', stock_minimo: 1 }

export default function InventarioPage() {
  const [productos, setProductos] = useState([])
  const [categorias, setCategorias] = useState([])
  const [search, setSearch] = useState('')
  const [categoriaFiltro, setCategoriaFiltro] = useState('')
  const [stockBajo, setStockBajo] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [modal, setModal] = useState(null)   // null | 'nuevo' | 'editar' | 'stock'
  const [seleccionado, setSeleccionado] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [ajuste, setAjuste] = useState('')
  const [loadingForm, setLoadingForm] = useState(false)

  useEffect(() => { getCategorias().then(setCategorias).catch(() => {}) }, [])

  const cargar = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await getProductos({ search, categoria_id: categoriaFiltro, stock_bajo: stockBajo })
      setProductos(data)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }, [search, categoriaFiltro, stockBajo])

  useEffect(() => { const t = setTimeout(cargar, 300); return () => clearTimeout(t) }, [cargar])

  const set = (e) => setForm(f => ({ ...f, [e.target.name]: e.target.value }))

  const abrirNuevo = () => { setForm(EMPTY); setModal('nuevo') }
  const abrirEditar = (p) => { setSeleccionado(p); setForm({ ...p, categoria_id: p.categoria_id || '' }); setModal('editar') }
  const abrirStock = (p) => { setSeleccionado(p); setAjuste(''); setModal('stock') }

  const handleGuardar = async () => {
    setLoadingForm(true)
    try {
      if (modal === 'nuevo') await createProducto(form)
      else await updateProducto(seleccionado.id, form)
      setModal(null)
      cargar()
    } catch (e) { setError(e.message) }
    finally { setLoadingForm(false) }
  }

  const handleAjusteStock = async () => {
    if (!ajuste || isNaN(ajuste)) return
    setLoadingForm(true)
    try {
      await ajustarStock(seleccionado.id, Number(ajuste))
      setModal(null)
      cargar()
    } catch (e) { setError(e.message) }
    finally { setLoadingForm(false) }
  }

  const handleEliminar = async (id) => {
    if (!confirm('¿Desactivar este producto?')) return
    try { await deleteProducto(id); cargar() }
    catch (e) { setError(e.message) }
  }

  const stockBajoCount = productos.filter(p => p.stock <= p.stock_minimo).length

  return (
    <div style={container}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
        <h2 style={titulo}>Inventario</h2>
        <button onClick={abrirNuevo} style={btnPrimario}>+ Nuevo producto</button>
      </div>

      {/* Filtros */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <input value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Buscar por nombre, código o marca..."
          style={{ ...inputStyle, flex: 1, minWidth: 200 }} />
        <select value={categoriaFiltro} onChange={e => setCategoriaFiltro(e.target.value)} style={inputStyle}>
          <option value="">Todas las categorías</option>
          {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
        </select>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 14, cursor: 'pointer' }}>
          <input type="checkbox" checked={stockBajo} onChange={e => setStockBajo(e.target.checked)} />
          Stock bajo ({stockBajoCount})
        </label>
      </div>

      {error && <p style={errorStyle}>{error}</p>}
      {loading && <p style={{ color: 'var(--gray-300)', fontSize: 14 }}>Cargando...</p>}

      {/* Tabla */}
      {!loading && productos.length === 0 ? (
        <p style={{ color: 'var(--gray-300)', textAlign: 'center', marginTop: 40 }}>Sin productos.</p>
      ) : (
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
            <thead>
              <tr style={{ background: 'var(--gray-50)', borderBottom: '2px solid #e5e7eb' }}>
                {['Código', 'Nombre', 'Categoría', 'Marca', 'Costo', 'Precio', 'Stock', 'Acciones'].map(h => (
                  <th key={h} style={th}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {productos.map(p => (
                <tr key={p.id} style={{ borderBottom: '1px solid #f3f4f6' }}>
                  <td style={td}>{p.codigo || '—'}</td>
                  <td style={td}><strong>{p.nombre}</strong></td>
                  <td style={td}>{p.categoria || '—'}</td>
                  <td style={td}>{p.marca || '—'}</td>
                  <td style={td}>${Number(p.precio_costo).toLocaleString('es-CL')}</td>
                  <td style={td}><strong>${Number(p.precio_venta).toLocaleString('es-CL')}</strong></td>
                  <td style={td}>
                    <span style={{ color: p.stock <= p.stock_minimo ? 'var(--danger)' : 'var(--success)', fontWeight: 500 }}>
                      {p.stock} {p.stock <= p.stock_minimo && <IconoAlerta size={13} />}
                    </span>
                  </td>
                  <td style={{ ...td, display: 'flex', gap: 4 }}>
                    <button onClick={() => abrirStock(p)} style={btnSmall}>Stock</button>
                    <button onClick={() => abrirEditar(p)} style={btnSmall}>Editar</button>
                    <button onClick={() => handleEliminar(p.id)} style={{ ...btnSmall, color: 'var(--danger)' }}>×</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal nuevo/editar */}
      {(modal === 'nuevo' || modal === 'editar') && (
        <div style={overlay}>
          <div style={modalBox}>
            <h3 style={{ marginBottom: 16, fontWeight: 500 }}>{modal === 'nuevo' ? 'Nuevo producto' : 'Editar producto'}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <Field label="Código" name="codigo" value={form.codigo} onChange={set} />
              <Field label="Nombre *" name="nombre" value={form.nombre} onChange={set} />
              <div>
                <label style={labelStyle}>Categoría
                  <select name="categoria_id" value={form.categoria_id} onChange={set} style={inputStyle}>
                    <option value="">Sin categoría</option>
                    {categorias.map(c => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                  </select>
                </label>
              </div>
              <Field label="Marca" name="marca" value={form.marca} onChange={set} />
              <Field label="Precio costo" name="precio_costo" type="number" value={form.precio_costo} onChange={set} />
              <Field label="Precio venta *" name="precio_venta" type="number" value={form.precio_venta} onChange={set} />
              <Field label="Stock inicial" name="stock" type="number" value={form.stock} onChange={set} />
              <Field label="Stock mínimo" name="stock_minimo" type="number" value={form.stock_minimo} onChange={set} />
            </div>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={() => setModal(null)} style={btnSecundario}>Cancelar</button>
              <button onClick={handleGuardar} disabled={loadingForm} style={btnPrimario}>
                {loadingForm ? 'Guardando...' : 'Guardar'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal ajuste stock */}
      {modal === 'stock' && seleccionado && (
        <div style={overlay}>
          <div style={{ ...modalBox, maxWidth: 340 }}>
            <h3 style={{ marginBottom: 8, fontWeight: 500 }}>Ajustar stock</h3>
            <p style={{ fontSize: 14, color: 'var(--gray-500)', marginBottom: 16 }}>
              {seleccionado.nombre} — Stock actual: <strong>{seleccionado.stock}</strong>
            </p>
            <label style={labelStyle}>
              Cantidad (positivo para agregar, negativo para restar)
              <input type="number" value={ajuste} onChange={e => setAjuste(e.target.value)}
                placeholder="ej: 10 o -3" style={inputStyle} />
            </label>
            <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 16 }}>
              <button onClick={() => setModal(null)} style={btnSecundario}>Cancelar</button>
              <button onClick={handleAjusteStock} disabled={loadingForm} style={btnPrimario}>Confirmar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, name, value, onChange, type = 'text' }) {
  return (
    <label style={labelStyle}>
      {label}
      <input name={name} type={type} value={value} onChange={onChange} style={inputStyle} />
    </label>
  )
}

const container = { maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }
const titulo = { fontFamily: 'var(--font-display)', fontSize: 26, fontWeight: 600, color: 'var(--navy)', marginBottom: 0 }
const inputStyle = { padding: '8px 10px', borderRadius: 'var(--radius-md)', border: '1px solid #d1d5db', fontSize: 14, width: '100%', boxSizing: 'border-box' }
const labelStyle = { display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, fontWeight: 500 }
const btnPrimario = { padding: '8px 16px', background: 'var(--navy)', color: 'var(--white)', border: 'none', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontWeight: 500, fontSize: 14 }
const btnSecundario = { padding: '8px 14px', background: 'transparent', border: '1px solid #d1d5db', borderRadius: 'var(--radius-md)', cursor: 'pointer', fontSize: 14 }
const btnSmall = { padding: '4px 8px', background: 'var(--gray-50)', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 12 }
const th = { padding: '10px 12px', textAlign: 'left', fontSize: 13, fontWeight: 600, color: 'var(--gray-700)' }
const td = { padding: '10px 12px', verticalAlign: 'middle' }
const errorStyle = { background: 'rgba(192,57,43,0.08)', color: 'var(--danger)', padding: '10px 14px', borderRadius: 'var(--radius-md)', fontSize: 14, marginBottom: 12 }
const overlay = { position: 'fixed', inset: 0, background: 'rgba(13,27,42,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100, backdropFilter: 'blur(4px)' }
const modalBox = { background: 'var(--white)', borderRadius: 'var(--radius-lg)', padding: 24, width: '90%', maxWidth: 560, maxHeight: '90vh', overflowY: 'auto' }
