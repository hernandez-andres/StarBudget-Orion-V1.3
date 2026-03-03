import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

const subcategoriasGasto = {
  'Vivienda': ['Arriendo', 'Dividendo', 'Condominio', 'Reparaciones', 'Otros'],
  'Alimentación': ['Supermercado', 'Restaurante', 'Delivery', 'Cafetería', 'Otros'],
  'Transporte': ['Bencina', 'Metro/Bus', 'Taxi/Uber', 'Peajes', 'Estacionamiento', 'Otros'],
  'Ocio': ['Entretenimiento', 'Suscripciones', 'Deporte', 'Viajes', 'Otros'],
  'Salud': ['Médico', 'Farmacia', 'Dentista', 'Seguro médico', 'Otros'],
  'Educación': ['Matrícula', 'Mensualidad', 'Materiales', 'Cursos online', 'Libros', 'Otros'],
  'Servicios': ['Agua', 'Electricidad', 'Gas', 'Internet', 'Teléfono móvil', 'Streaming', 'Otros'],
  'Ahorros': ['Ahorro general', 'Fondo emergencia', 'Inversión', 'Otros'],
}

export default function Movimientos() {
  const {
    gastos, ingresos, categories, tiposIngreso, metas,
    addGasto, addIngreso, addAhorro,
    deleteGasto, deleteIngreso, editGasto, editIngreso,
    duplicateGasto, duplicateIngreso,
    formatMonto, setOrionRequest
  } = useApp()

  const [tab, setTab] = useState('gastos')
  const [adding, setAdding] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ desc: '', cat: '', subcat: '', amount: '', note: '' })
  const [metaSeleccionada, setMetaSeleccionada] = useState(null)
  const [montoMeta, setMontoMeta] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)
  
  // Búsqueda y filtros
  const [search, setSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [filterCat, setFilterCat] = useState('')
  const [filterDateFrom, setFilterDateFrom] = useState('')
  const [filterDateTo, setFilterDateTo] = useState('')
  const [filterAmountMin, setFilterAmountMin] = useState('')
  const [filterAmountMax, setFilterAmountMax] = useState('')

  const isGastos = tab === 'gastos'
  const currentList = isGastos ? gastos : ingresos
  const currentCats = isGastos ? categories : tiposIngreso
  const defaultCat = isGastos ? categories[0]?.name : tiposIngreso[0]?.name
  const catSeleccionada = form.cat || defaultCat
  const subcats = isGastos ? (subcategoriasGasto[catSeleccionada] || []) : []

  // Filtrar transacciones
  const filteredList = currentList.filter(t => {
    const matchSearch = search === '' || 
      t.desc.toLowerCase().includes(search.toLowerCase()) ||
      t.cat.toLowerCase().includes(search.toLowerCase())
    
    const matchCat = filterCat === '' || t.cat === filterCat
    
    const dateFrom = filterDateFrom ? new Date(filterDateFrom) : null
    const dateTo = filterDateTo ? new Date(filterDateTo) : null
    const tDate = new Date(t.date.split('/').reverse().join('-'))
    const matchDate = (!dateFrom || tDate >= dateFrom) && (!dateTo || tDate <= dateTo)
    
    const amount = t.amount
    const minA = filterAmountMin ? parseFloat(filterAmountMin) : -Infinity
    const maxA = filterAmountMax ? parseFloat(filterAmountMax) : Infinity
    const matchAmount = amount >= minA && amount <= maxA
    
    return matchSearch && matchCat && matchDate && matchAmount
  })

  const totalGastos = gastos.reduce((sum, g) => sum + g.amount, 0)
  const totalIngresos = ingresos.reduce((sum, i) => sum + i.amount, 0)
  const filteredTotal = filteredList.reduce((sum, t) => sum + t.amount, 0)

  const handleTabChange = (newTab) => {
    setTab(newTab)
    setAdding(false)
    setEditing(null)
    setForm({ desc: '', cat: '', subcat: '', amount: '', note: '' })
    setMetaSeleccionada(null)
    setMontoMeta('')
    setConfirmDelete(null)
  }

  const openEdit = (index) => {
    const item = currentList[index]
    setEditing(index)
    setForm({
      desc: item.desc,
      cat: item.cat,
      subcat: item.subcat || '',
      amount: item.amount,
      note: item.note || '',
    })
    setAdding(true)
  }

  const add = () => {
    if (!form.amount) return
    const catName = form.cat || defaultCat
    const cat = currentCats.find(c => c.name === catName)
    const descFinal = form.desc || (isGastos ? form.subcat || catName : catName)

    const newItem = {
      desc: descFinal,
      cat: catName,
      subcat: isGastos ? (form.subcat || '') : '',
      amount: parseFloat(form.amount),
      date: new Date().toLocaleDateString('es-CL'),
      icon: cat?.icon || (isGastos ? '💸' : '💰'),
      note: form.note,
    }

    if (editing !== null) {
      if (isGastos) {
        editGasto(editing, newItem)
      } else {
        editIngreso(editing, newItem)
      }
      setEditing(null)
    } else {
      if (isGastos) {
        addGasto(newItem)
      } else {
        addIngreso(newItem)
        if (metaSeleccionada && montoMeta) {
          const meta = metas.find(m => m.name === metaSeleccionada)
          if (meta) addAhorro(meta, parseFloat(montoMeta))
        }
      }
    }

    setForm({ desc: '', cat: '', subcat: '', amount: '', note: '' })
    setMetaSeleccionada(null)
    setMontoMeta('')
    setAdding(false)
  }

  const handleDelete = (index) => {
    if (confirmDelete === index) {
      isGastos ? deleteGasto(index) : deleteIngreso(index)
      setConfirmDelete(null)
    } else {
      setConfirmDelete(index)
      setTimeout(() => setConfirmDelete(null), 3000)
    }
  }

  const handleDuplicate = (index) => {
    if (isGastos) {
      duplicateGasto(index)
    } else {
      duplicateIngreso(index)
    }
  }

  return (
    <div style={{ padding: '0 20px 100px' }}>

      {/* Header */}
      <div style={{ paddingTop: 24, marginBottom: 28 }}>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {new Date().toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })}
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>Movimientos</h1>
          <button onClick={() => setAdding(!adding)} style={{
            ...glass, border: '1px solid rgba(255,255,255,0.15)',
            color: '#fff', borderRadius: 14, padding: '9px 18px',
            fontSize: 13, fontWeight: 600, cursor: 'pointer'
          }}>+ Nuevo</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ ...glass, borderRadius: 16, padding: 4, display: 'flex', marginBottom: 24, gap: 4 }}>
        {['gastos', 'ingresos'].map(t => (
          <button key={t} onClick={() => handleTabChange(t)} style={{
            flex: 1, border: 'none', cursor: 'pointer',
            borderRadius: 12, padding: '10px', fontSize: 13, fontWeight: 600,
            background: tab === t ? 'rgba(255,255,255,0.15)' : 'transparent',
            color: tab === t ? '#ffffff' : 'rgba(255,255,255,0.4)',
            transition: 'all 0.2s ease',
          }}>
            {t === 'gastos' ? '💸 Gastos' : '💰 Ingresos'}
          </button>
        ))}
      </div>

      {/* Búsqueda */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 10 }}>
          <input
            type='text'
            placeholder='Buscar transacciones...'
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{
              flex: 1, border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.07)', color: '#fff',
              borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none'
            }}
          />
          <button 
            onClick={() => setShowFilters(!showFilters)}
            style={{
              width: 44, height: 44,
              border: showFilters ? '1px solid rgba(78,205,196,0.4)' : '1px solid rgba(255,255,255,0.1)',
              background: showFilters ? 'rgba(78,205,196,0.15)' : 'rgba(255,255,255,0.07)',
              color: showFilters ? '#4ECDC4' : 'rgba(255,255,255,0.4)',
              borderRadius: 12, cursor: 'pointer', fontSize: 16,
              transition: 'all 0.2s ease'
            }}
          >
            ⚙️
          </button>
        </div>

        {/* Filtros avanzados */}
        {showFilters && (
          <div style={{...glass, borderRadius: 16, padding: 16, marginTop: 12}}>
            <p style={{ fontSize: 12, fontWeight: 600, color: '#4ECDC4', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
              Filtros avanzados
            </p>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>Categoría</label>
                <select
                  value={filterCat}
                  onChange={e => setFilterCat(e.target.value)}
                  style={{
                    width: '100%', border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 8, padding: '8px 10px', fontSize: 12, outline: 'none'
                  }}
                >
                  <option value=''>Todas</option>
                  {currentCats.map(c => (
                    <option key={c.name} value={c.name} style={{background: '#1a1a2e'}}>
                      {c.icon} {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>Desde</label>
                <input
                  type='date'
                  value={filterDateFrom}
                  onChange={e => setFilterDateFrom(e.target.value)}
                  style={{
                    width: '100%', border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 8, padding: '8px 10px', fontSize: 12, outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>Hasta</label>
                <input
                  type='date'
                  value={filterDateTo}
                  onChange={e => setFilterDateTo(e.target.value)}
                  style={{
                    width: '100%', border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 8, padding: '8px 10px', fontSize: 12, outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>Monto mín</label>
                <input
                  type='number'
                  value={filterAmountMin}
                  onChange={e => setFilterAmountMin(e.target.value)}
                  placeholder='0'
                  style={{
                    width: '100%', border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 8, padding: '8px 10px', fontSize: 12, outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', display: 'block', marginBottom: 6 }}>Monto máx</label>
                <input
                  type='number'
                  value={filterAmountMax}
                  onChange={e => setFilterAmountMax(e.target.value)}
                  placeholder='∞'
                  style={{
                    width: '100%', border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 8, padding: '8px 10px', fontSize: 12, outline: 'none'
                  }}
                />
              </div>
            </div>

            <button
              onClick={() => {
                setFilterCat('')
                setFilterDateFrom('')
                setFilterDateTo('')
                setFilterAmountMin('')
                setFilterAmountMax('')
              }}
              style={{
                width: '100%', border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)',
                borderRadius: 8, padding: '8px', fontSize: 11, cursor: 'pointer', fontWeight: 600
              }}
            >
              Limpiar filtros
            </button>
          </div>
        )}
      </div>

      {/* Resumen */}
      <div style={{
        ...glass, borderRadius: 20, padding: '20px 22px', marginBottom: 24,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
            {filteredList.length !== currentList.length ? `Mostrando ${filteredList.length}` : 'Total'}
          </p>
          <p style={{ fontSize: 28, fontWeight: 700, margin: 0, color: isGastos ? '#FF6B6B' : '#4ECDC4' }}>
            {isGastos ? '-' : '+'}{formatMonto(isGastos ? filteredTotal : filteredTotal)}
          </p>
          {filteredList.length !== currentList.length && (
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '4px 0 0' }}>
              (Total: {isGastos ? '-' : '+'}{formatMonto(isGastos ? totalGastos : totalIngresos)})
            </p>
          )}
        </div>
        <span style={{ fontSize: 36 }}>{isGastos ? '💸' : '💰'}</span>
      </div>

      {/* Formulario */}
      {adding && (
        <div style={{ ...glass, borderRadius: 20, padding: 20, marginBottom: 20 }}>
          <p style={{ fontSize: 12, fontWeight: 600, color: '#4ECDC4', margin: '0 0 14px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
            {editing !== null ? 'Editar transacción' : 'Nueva transacción'}
          </p>

          {/* Categoría */}
          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
            Categoría
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {currentCats.map(c => (
              <button
                key={c.name}
                onClick={() => setForm({ ...form, cat: c.name, subcat: '' })}
                style={{
                  padding: '7px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600,
                  cursor: 'pointer', transition: 'all 0.2s ease',
                  background: catSeleccionada === c.name ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.06)',
                  border: catSeleccionada === c.name ? '1px solid rgba(255,255,255,0.4)' : '1px solid rgba(255,255,255,0.08)',
                  color: catSeleccionada === c.name ? '#ffffff' : 'rgba(255,255,255,0.5)',
                }}
              >
                {c.icon} {c.name}
              </button>
            ))}
          </div>

          {/* Subcategoría */}
          {isGastos && subcats.length > 0 && (
            <>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>
                Tipo de gasto
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
                {subcats.map(sub => (
                  <button
                    key={sub}
                    onClick={() => setForm({ ...form, subcat: sub, desc: sub })}
                    style={{
                      padding: '7px 14px', borderRadius: 99, fontSize: 12, fontWeight: 600,
                      cursor: 'pointer', transition: 'all 0.2s ease',
                      background: form.subcat === sub ? 'rgba(78,205,196,0.2)' : 'rgba(255,255,255,0.04)',
                      border: form.subcat === sub ? '1px solid rgba(78,205,196,0.5)' : '1px solid rgba(255,255,255,0.06)',
                      color: form.subcat === sub ? '#4ECDC4' : 'rgba(255,255,255,0.4)',
                    }}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </>
          )}

          {/* Descripción y monto */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
            <input
              placeholder='Descripción'
              value={form.desc}
              onChange={e => setForm({ ...form, desc: e.target.value })}
              style={{
                flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none'
              }}
            />
            <input
              type='number' placeholder='Monto' value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
              style={{
                width: 110, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none'
              }}
            />
          </div>

          {/* Nota */}
          <textarea
            placeholder='Nota (opcional - contexto adicional)'
            value={form.note}
            onChange={e => setForm({ ...form, note: e.target.value })}
            style={{
              width: '100%', border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.07)', color: '#fff',
              borderRadius: 12, padding: '12px 14px', fontSize: 13, outline: 'none',
              minHeight: 60, marginBottom: 10, resize: 'none',
              fontFamily: 'inherit'
            }}
          />

          {/* Abonar a meta */}
          {!isGastos && metas.length > 0 && (
            <div style={{
              background: 'rgba(255,211,61,0.08)', border: '1px solid rgba(255,211,61,0.2)',
              borderRadius: 14, padding: '14px', marginBottom: 10,
            }}>
              <p style={{ margin: '0 0 10px', fontSize: 12, color: '#FFD93D', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                ⭐ Abonar parte a una meta
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <select
                  value={metaSeleccionada || ''}
                  onChange={e => setMetaSeleccionada(e.target.value || null)}
                  style={{
                    flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 10, padding: '10px 12px', fontSize: 13, outline: 'none'
                  }}
                >
                  <option value='' style={{ background: '#1a1a2e' }}>Sin meta</option>
                  {metas.filter(m => m.current < m.target).map(m => (
                    <option key={m.name} value={m.name} style={{ background: '#1a1a2e' }}>
                      {m.icon} {m.name}
                    </option>
                  ))}
                </select>
                {metaSeleccionada && (
                  <input
                    type='number' placeholder='Monto' value={montoMeta}
                    onChange={e => setMontoMeta(e.target.value)}
                    style={{
                      width: 100, border: '1px solid rgba(255,211,61,0.3)',
                      background: 'rgba(255,211,61,0.08)', color: '#FFD93D',
                      borderRadius: 10, padding: '10px 12px', fontSize: 13, outline: 'none'
                    }}
                  />
                )}
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={add} style={{
              flex: 1,
              background: isGastos ? 'rgba(255,107,107,0.2)' : 'rgba(78,205,196,0.2)',
              color: isGastos ? '#FF6B6B' : '#4ECDC4',
              border: `1px solid ${isGastos ? 'rgba(255,107,107,0.4)' : 'rgba(78,205,196,0.4)'}`,
              borderRadius: 12, padding: 13, fontSize: 14, fontWeight: 600, cursor: 'pointer'
            }}>
              {editing !== null ? 'Guardar cambios' : (isGastos ? 'Guardar gasto' : 'Guardar ingreso')}
            </button>
            <button onClick={() => { setAdding(false); setEditing(null); setForm({ desc: '', cat: '', subcat: '', amount: '', note: '' }) }} style={{
              flex: 1,
              background: 'rgba(255,255,255,0.05)',
              color: 'rgba(255,255,255,0.4)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12, padding: 13, fontSize: 14, fontWeight: 600, cursor: 'pointer'
            }}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Lista */}
      {filteredList.length === 0 ? (
        <div style={{ ...glass, borderRadius: 16, padding: '30px', textAlign: 'center' }}>
          <p style={{ fontSize: 32, marginBottom: 12 }}>{isGastos ? '💸' : '💰'}</p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, margin: 0 }}>
            {search || filterCat || filterDateFrom ? 'No hay resultados' : (isGastos ? 'No hay gastos registrados' : 'No hay ingresos registrados')}
          </p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filteredList.map((t, origIdx) => {
            const i = currentList.indexOf(t)
            return (
              <div key={i} style={{
                ...glass, display: 'flex', alignItems: 'flex-start', gap: 10,
                borderRadius: 16, padding: '14px 16px',
                border: confirmDelete === i ? '1px solid rgba(255,107,107,0.4)' : '1px solid rgba(255,255,255,0.12)',
                transition: 'border 0.2s ease',
              }}>
                <div style={{
                  width: 42, height: 42, borderRadius: 12,
                  background: isGastos ? 'rgba(255,107,107,0.15)' : 'rgba(78,205,196,0.15)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, flexShrink: 0
                }}>{t.icon}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>
                    {t.desc}
                  </p>
                  <p style={{ margin: '4px 0 0', fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                    {t.cat}{t.subcat ? ` · ${t.subcat}` : ''} · {t.date}
                  </p>
                  {t.note && (
                    <p style={{ margin: '6px 0 0', fontSize: 12, color: 'rgba(78,205,196,0.6)', fontStyle: 'italic' }}>
                      💭 {t.note}
                    </p>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, flexShrink: 0, alignItems: 'flex-end' }}>
                  <span style={{ fontSize: 14, fontWeight: 700, color: isGastos ? '#FF6B6B' : '#4ECDC4' }}>
                    {isGastos ? '-' : '+'}{formatMonto(t.amount)}
                  </span>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button
                      onClick={() => openEdit(i)}
                      style={{
                        background: 'rgba(78,205,196,0.1)', border: '1px solid rgba(78,205,196,0.3)',
                        color: '#4ECDC4', borderRadius: 8, padding: '5px 7px',
                        fontSize: 12, cursor: 'pointer', transition: 'all 0.2s ease',
                      }}
                      title="Editar"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDuplicate(i)}
                      style={{
                        background: 'rgba(78,205,196,0.1)', border: '1px solid rgba(78,205,196,0.3)',
                        color: '#4ECDC4', borderRadius: 8, padding: '5px 7px',
                        fontSize: 12, cursor: 'pointer', transition: 'all 0.2s ease',
                      }}
                      title="Duplicar"
                    >
                      📋
                    </button>
                    <button
                      onClick={() => setOrionRequest(`Hazme un roast sarcástico y directo sobre este gasto que acabo de hacer: Compré "${t.desc}" en la categoría ${t.cat} por un monto de ${formatMonto(t.amount)} el día ${t.date}.`)}
                      style={{
                        background: 'rgba(78,205,196,0.1)', border: '1px solid rgba(78,205,196,0.3)',
                        color: '#4ECDC4', borderRadius: 8, padding: '5px 7px',
                        fontSize: 12, cursor: 'pointer', transition: 'all 0.2s ease',
                      }}
                      title="Opinión de Orión"
                    >
                      🔎
                    </button>
                    <button
                      onClick={() => handleDelete(i)}
                      style={{
                        background: confirmDelete === i ? 'rgba(255,107,107,0.2)' : 'transparent',
                        border: confirmDelete === i ? '1px solid rgba(255,107,107,0.4)' : 'none',
                        color: confirmDelete === i ? '#FF6B6B' : 'rgba(255,255,255,0.2)',
                        borderRadius: 8, padding: confirmDelete === i ? '5px 7px' : '5px 7px',
                        fontSize: confirmDelete === i ? 11 : 14,
                        cursor: 'pointer', transition: 'all 0.2s ease', fontWeight: confirmDelete === i ? 600 : 400,
                      }}
                    >
                      {confirmDelete === i ? '¿Sí?' : '×'}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

    </div>
  )
}
