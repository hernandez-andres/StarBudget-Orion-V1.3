import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

const ICONOS_LISTA = ['🛒','🥦','🥩','🍞','🧴','💊','🏠','🐾','👕','📦','🎁','🧹']
const COLORES_LISTA = ['#4ECDC4','#FFD93D','#FF6B6B','#C8C0E8','#FF9F43','#B7D5C8','#FF6B9D','#C0DCE8']

export default function Compras() {
  const {
    shoppingLists, shoppingHistory,
    createShoppingList, deleteShoppingList, updateShoppingList,
    addShoppingItem, toggleShoppingItem,
    removeShoppingItem, clearBoughtItems,
    addShoppingTrip, formatMonto,
  } = useApp()

  const [tab, setTab] = useState('listas')
  const [listaActiva, setListaActiva] = useState(null)
  const [creandoLista, setCreandoLista] = useState(false)
  const [newListNombre, setNewListNombre] = useState('')
  const [newListIcon, setNewListIcon] = useState('🛒')
  const [newListColor, setNewListColor] = useState('#4ECDC4')
  const [newItem, setNewItem] = useState('')
  const [newPrice, setNewPrice] = useState('')
  const [finalizado, setFinalizado] = useState(false)
  const [historialAbierto, setHistorialAbierto] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)

  const lista = shoppingLists.find(l => l.id === listaActiva)
  const pending = lista ? lista.items.filter(i => !i.done) : []
  const bought = lista ? lista.items.filter(i => i.done) : []
  const total = bought.reduce((sum, i) => sum + (i.price || 0), 0)

  const handleCrearLista = () => {
    if (!newListNombre.trim()) return
    const id = createShoppingList(newListNombre.trim(), newListIcon, newListColor)
    setListaActiva(id)
    setCreandoLista(false)
    setNewListNombre('')
    setNewListIcon('🛒')
    setNewListColor('#4ECDC4')
    setTab('lista')
  }

  const handleAddItem = () => {
    if (!newItem.trim() || !listaActiva) return
    addShoppingItem(listaActiva, {
      name: newItem.trim(),
      price: parseFloat(newPrice) || 0,
      done: false,
    })
    setNewItem('')
    setNewPrice('')
  }

  const handleFinalizarCompra = () => {
    if (bought.length === 0 || !lista) return
    addShoppingTrip(total, bought, lista.nombre)
    clearBoughtItems(listaActiva)
    setFinalizado(true)
    setTimeout(() => setFinalizado(false), 3000)
  }

  const handleDeleteLista = (id) => {
    if (confirmDelete === id) {
      deleteShoppingList(id)
      setConfirmDelete(null)
      if (listaActiva === id) {
        setListaActiva(null)
        setTab('listas')
      }
    } else {
      setConfirmDelete(id)
      setTimeout(() => setConfirmDelete(null), 3000)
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
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>Compras</h1>
          {tab === 'listas' && (
            <button onClick={() => setCreandoLista(true)} style={{
              ...glass, border: '1px solid rgba(255,255,255,0.15)',
              color: '#fff', borderRadius: 14, padding: '9px 18px',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}>+ Lista</button>
          )}
          {tab === 'lista' && lista && (
            <button onClick={() => { setListaActiva(null); setTab('listas') }} style={{
              ...glass, border: '1px solid rgba(255,255,255,0.15)',
              color: '#fff', borderRadius: 14, padding: '9px 16px',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
            }}>← Volver</button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ ...glass, borderRadius: 16, padding: 4, display: 'flex', marginBottom: 24, gap: 4 }}>
        {[
          { key: 'listas', label: '📋 Mis listas' },
          { key: 'historial', label: '🕐 Historial' },
        ].map(t => (
          <button key={t.key} onClick={() => setTab(t.key)} style={{
            flex: 1, border: 'none', cursor: 'pointer',
            borderRadius: 12, padding: '10px',
            fontSize: 13, fontWeight: 600,
            background: tab === t.key || (tab === 'lista' && t.key === 'listas') ? 'rgba(255,255,255,0.15)' : 'transparent',
            color: tab === t.key || (tab === 'lista' && t.key === 'listas') ? '#ffffff' : 'rgba(255,255,255,0.4)',
            transition: 'all 0.2s ease',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── MODAL CREAR LISTA ── */}
      {creandoLista && (
        <div style={{ ...glass, borderRadius: 20, padding: 20, marginBottom: 24 }}>
          <p style={{ fontSize: 14, fontWeight: 700, color: '#ffffff', marginBottom: 16 }}>Nueva lista</p>

          <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
            <input
              placeholder='🛒'
              value={newListIcon}
              onChange={e => setNewListIcon(e.target.value)}
              style={{
                width: 56, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 12, padding: '12px', fontSize: 20,
                textAlign: 'center', outline: 'none',
              }}
            />
            <input
              placeholder='Nombre de la lista'
              value={newListNombre}
              onChange={e => setNewListNombre(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCrearLista()}
              autoFocus
              style={{
                flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none',
              }}
            />
          </div>

          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
            Ícono rápido
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            {ICONOS_LISTA.map(ic => (
              <button key={ic} onClick={() => setNewListIcon(ic)} style={{
                width: 36, height: 36, borderRadius: 10, fontSize: 18, cursor: 'pointer',
                background: newListIcon === ic ? 'rgba(78,205,196,0.2)' : 'rgba(255,255,255,0.05)',
                border: newListIcon === ic ? '2px solid #4ECDC4' : '2px solid rgba(255,255,255,0.08)',
              }}>{ic}</button>
            ))}
          </div>

          <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>
            Color
          </p>
          <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}>
            {COLORES_LISTA.map(c => (
              <div key={c} onClick={() => setNewListColor(c)} style={{
                width: 28, height: 28, borderRadius: '50%', background: c, cursor: 'pointer',
                border: newListColor === c ? '3px solid #fff' : '3px solid transparent',
                transition: 'border 0.2s ease',
              }} />
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handleCrearLista} style={{
              flex: 1, background: 'rgba(78,205,196,0.2)', border: '1px solid rgba(78,205,196,0.4)',
              borderRadius: 12, padding: '12px', color: '#4ECDC4',
              fontSize: 13, fontWeight: 700, cursor: 'pointer',
            }}>Crear lista</button>
            <button onClick={() => setCreandoLista(false)} style={{
              flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 12, padding: '12px', color: 'rgba(255,255,255,0.4)',
              fontSize: 13, cursor: 'pointer',
            }}>Cancelar</button>
          </div>
        </div>
      )}

      {/* ── TAB MIS LISTAS ── */}
      {(tab === 'listas') && (
        <>
          {shoppingLists.length === 0 ? (
            <div style={{ ...glass, borderRadius: 20, padding: '40px 20px', textAlign: 'center' }}>
              <p style={{ fontSize: 40, marginBottom: 12 }}>🛒</p>
              <p style={{ color: '#ffffff', fontSize: 16, fontWeight: 600, margin: '0 0 8px' }}>Sin listas aún</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: 0 }}>
                Crea tu primera lista de compras
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {shoppingLists.map(l => {
                const pendientes = l.items.filter(i => !i.done).length
                const comprados = l.items.filter(i => i.done).length
                const totalItems = l.items.length
                const pct = totalItems > 0 ? Math.round((comprados / totalItems) * 100) : 0

                return (
                  <div key={l.id} style={{
                    ...glass, borderRadius: 20, overflow: 'hidden',
                    border: `1px solid ${l.color}30`,
                  }}>
                    <div
                      onClick={() => { setListaActiva(l.id); setTab('lista') }}
                      style={{ padding: '16px 18px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 14 }}
                    >
                      <div style={{
                        width: 48, height: 48, borderRadius: 14, flexShrink: 0,
                        background: `${l.color}20`,
                        border: `1px solid ${l.color}40`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 24,
                      }}>
                        {l.icon}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#ffffff', marginBottom: 4 }}>
                          {l.nombre}
                        </p>
                        {totalItems > 0 ? (
                          <>
                            <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 4, overflow: 'hidden', marginBottom: 4 }}>
                              <div style={{
                                width: `${pct}%`, height: '100%', borderRadius: 99,
                                background: l.color, transition: 'width 0.5s ease',
                              }} />
                            </div>
                            <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>
                              {comprados}/{totalItems} productos · {pct}%
                            </p>
                          </>
                        ) : (
                          <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>
                            Lista vacía — toca para agregar
                          </p>
                        )}
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        {pendientes > 0 && (
                          <div style={{
                            background: `${l.color}20`, border: `1px solid ${l.color}40`,
                            borderRadius: 99, padding: '3px 10px',
                            fontSize: 12, fontWeight: 700, color: l.color,
                          }}>
                            {pendientes} 📌
                          </div>
                        )}
                        {pendientes === 0 && totalItems > 0 && (
                          <div style={{
                            background: 'rgba(78,205,196,0.15)', border: '1px solid rgba(78,205,196,0.3)',
                            borderRadius: 99, padding: '3px 10px',
                            fontSize: 11, fontWeight: 700, color: '#4ECDC4',
                          }}>
                            ✓ Lista
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Botón eliminar */}
                    <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '10px 18px' }}>
                      <button
                        onClick={() => handleDeleteLista(l.id)}
                        style={{
                          background: confirmDelete === l.id ? 'rgba(255,107,107,0.15)' : 'transparent',
                          border: confirmDelete === l.id ? '1px solid rgba(255,107,107,0.4)' : 'none',
                          color: confirmDelete === l.id ? '#FF6B6B' : 'rgba(255,255,255,0.2)',
                          fontSize: 12, cursor: 'pointer', padding: '4px 10px',
                          borderRadius: 8, transition: 'all 0.2s ease',
                        }}
                      >
                        {confirmDelete === l.id ? '¿Eliminar lista? Toca de nuevo' : '🗑 Eliminar lista'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* ── TAB LISTA ACTIVA ── */}
      {tab === 'lista' && lista && (
        <>
          {/* Header de la lista */}
          <div style={{
            ...glass, borderRadius: 20, padding: '18px 20px', marginBottom: 20,
            border: `1px solid ${lista.color}30`,
            background: `linear-gradient(135deg, ${lista.color}10, rgba(255,255,255,0.04))`,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
              <span style={{ fontSize: 28 }}>{lista.icon}</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#ffffff' }}>{lista.nombre}</p>
                <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                  {pending.length} pendientes · {bought.length} comprados
                </p>
              </div>
            </div>

            {lista.items.length > 0 && (
              <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 6, overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.round((bought.length / lista.items.length) * 100)}%`,
                  height: '100%', borderRadius: 99, background: lista.color,
                  transition: 'width 0.5s ease',
                }} />
              </div>
            )}
          </div>

          {/* Notificación finalizado */}
          {finalizado && (
            <div style={{
              background: 'rgba(78,205,196,0.2)', border: '1px solid rgba(78,205,196,0.4)',
              borderRadius: 16, padding: '14px 18px', marginBottom: 20,
              display: 'flex', alignItems: 'center', gap: 10,
            }}>
              <span style={{ fontSize: 20 }}>✅</span>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#4ECDC4' }}>
                ¡Compra finalizada! Total registrado en el Dashboard.
              </p>
            </div>
          )}

          {/* Total y finalizar */}
          {total > 0 && (
            <div style={{
              ...glass, borderRadius: 20, padding: '18px 20px', marginBottom: 20,
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
            }}>
              <div>
                <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>
                  Total en carrito
                </p>
                <p style={{ color: '#ffffff', fontSize: 28, fontWeight: 700, margin: 0 }}>
                  {formatMonto(total)}
                </p>
              </div>
              <button onClick={handleFinalizarCompra} style={{
                background: 'rgba(78,205,196,0.2)', border: '1px solid rgba(78,205,196,0.4)',
                color: '#4ECDC4', borderRadius: 14, padding: '12px 16px',
                fontSize: 13, fontWeight: 700, cursor: 'pointer', lineHeight: 1.3,
              }}>
                Finalizar<br />compra
              </button>
            </div>
          )}

          {/* Input agregar */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
            <input
              placeholder='Producto...'
              value={newItem}
              onChange={e => setNewItem(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddItem()}
              style={{
                flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 14, padding: '13px 16px', fontSize: 14, outline: 'none',
              }}
            />
            <input
              type='number' placeholder='Precio' value={newPrice}
              onChange={e => setNewPrice(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleAddItem()}
              style={{
                width: 90, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 14, padding: '13px 12px', fontSize: 14, outline: 'none',
              }}
            />
            <button onClick={handleAddItem} style={{
              ...glass, color: '#fff', border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: 14, padding: '13px 20px', fontSize: 20, cursor: 'pointer',
            }}>+</button>
          </div>

          {/* Lista vacía */}
          {lista.items.length === 0 && (
            <div style={{ ...glass, borderRadius: 16, padding: '30px', textAlign: 'center' }}>
              <p style={{ fontSize: 32, marginBottom: 12 }}>{lista.icon}</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, margin: 0 }}>
                Lista vacía — agrega productos arriba
              </p>
            </div>
          )}

          {/* Pendientes */}
          {pending.length > 0 && (
            <>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
                Por comprar
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 24 }}>
                {lista.items.map((item, i) => !item.done && (
                  <div key={i} onClick={() => toggleShoppingItem(listaActiva, i)} style={{
                    ...glass, display: 'flex', alignItems: 'center', gap: 14,
                    borderRadius: 16, padding: '14px 16px', cursor: 'pointer',
                  }}>
                    <div style={{
                      width: 24, height: 24, borderRadius: 8, flexShrink: 0,
                      border: `2px solid ${lista.color}60`, background: 'transparent',
                    }} />
                    <span style={{ flex: 1, fontSize: 15, fontWeight: 500, color: '#ffffff' }}>{item.name}</span>
                    {item.price > 0 && (
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginRight: 4 }}>
                        {formatMonto(item.price)}
                      </span>
                    )}
                    <button onClick={e => { e.stopPropagation(); removeShoppingItem(listaActiva, i) }} style={{
                      background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)',
                      fontSize: 20, cursor: 'pointer', padding: 4,
                    }}>×</button>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Comprados */}
          {bought.length > 0 && (
            <>
              <h3 style={{ fontSize: 13, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12 }}>
                Comprados
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {lista.items.map((item, i) => item.done && (
                  <div key={i} onClick={() => toggleShoppingItem(listaActiva, i)} style={{
                    ...glass, display: 'flex', alignItems: 'center', gap: 14,
                    borderRadius: 16, padding: '14px 16px', cursor: 'pointer', opacity: 0.5,
                  }}>
                    <div style={{
                      width: 24, height: 24, borderRadius: 8, flexShrink: 0,
                      background: lista.color,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>
                      <span style={{ color: '#fff', fontSize: 13 }}>✓</span>
                    </div>
                    <span style={{ flex: 1, fontSize: 15, fontWeight: 500, color: '#ffffff', textDecoration: 'line-through' }}>
                      {item.name}
                    </span>
                    {item.price > 0 && (
                      <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginRight: 4 }}>
                        {formatMonto(item.price)}
                      </span>
                    )}
                    <button onClick={e => { e.stopPropagation(); removeShoppingItem(listaActiva, i) }} style={{
                      background: 'none', border: 'none', color: 'rgba(255,255,255,0.2)',
                      fontSize: 20, cursor: 'pointer', padding: 4,
                    }}>×</button>
                  </div>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {/* ── TAB HISTORIAL ── */}
      {tab === 'historial' && (
        <>
          {shoppingHistory.length === 0 ? (
            <div style={{ ...glass, borderRadius: 16, padding: '40px 20px', textAlign: 'center' }}>
              <p style={{ fontSize: 32, marginBottom: 12 }}>📋</p>
              <p style={{ color: '#ffffff', fontSize: 16, fontWeight: 600, margin: '0 0 8px' }}>Sin historial aún</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: 0 }}>
                Finaliza una compra para verla aquí
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {shoppingHistory.map((trip, i) => {
                const isOpen = historialAbierto === i
                return (
                  <div key={i} style={{ ...glass, borderRadius: 20, overflow: 'hidden' }}>
                    <div onClick={() => setHistorialAbierto(isOpen ? null : i)} style={{
                      padding: '16px 20px', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 12,
                    }}>
                      <div style={{
                        width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                        background: 'rgba(78,205,196,0.15)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
                      }}>🛒</div>
                      <div style={{ flex: 1 }}>
                        <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#ffffff' }}>
                          {trip.lista || 'Compra'} · {trip.date}
                        </p>
                        <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                          {trip.items.length} productos
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#4ECDC4' }}>
                          {formatMonto(trip.total)}
                        </p>
                        <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.3)' }}>
                          {isOpen ? '▲ cerrar' : '▼ ver'}
                        </p>
                      </div>
                    </div>
                    {isOpen && (
                      <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', padding: '12px 20px 16px' }}>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {trip.items.map((item, j) => (
                            <div key={j} style={{
                              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                              padding: '8px 12px', borderRadius: 10,
                              background: 'rgba(255,255,255,0.04)',
                            }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                <div style={{
                                  width: 18, height: 18, borderRadius: 5, background: '#4ECDC4',
                                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                                  fontSize: 10, flexShrink: 0,
                                }}>✓</div>
                                <span style={{ fontSize: 14, color: '#ffffff' }}>{item.name}</span>
                              </div>
                              {item.price > 0 && (
                                <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: 600 }}>
                                  {formatMonto(item.price)}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                        <div style={{
                          marginTop: 12, paddingTop: 12,
                          borderTop: '1px solid rgba(255,255,255,0.06)',
                          display: 'flex', justifyContent: 'space-between',
                        }}>
                          <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Total</span>
                          <span style={{ fontSize: 16, fontWeight: 700, color: '#4ECDC4' }}>
                            {formatMonto(trip.total)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </>
      )}

    </div>
  )
}