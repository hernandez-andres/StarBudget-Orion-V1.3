import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'
import Confetti from '../components/Confetti.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

const coloresDisponibles = ['#4ECDC4', '#FFD93D', '#FF6B6B', '#C8C0E8', '#B7D5C8', '#FF9F43']

export default function Metas() {
  const { metas, addMeta, addAhorro, deleteMeta, categories, updateBudget, formatMonto } = useApp()
  const [tab, setTab] = useState('metas')
  const [adding, setAdding] = useState(false)
  const [abonadoMeta, setAbonadoMeta] = useState(null)
  const [montoAbono, setMontoAbono] = useState('')
  const [successMeta, setSuccessMeta] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null)
  const [confettiActive, setConfettiActive] = useState(false)
  const [editingBudget, setEditingBudget] = useState(null)
  const [budgetValue, setBudgetValue] = useState('')
  const [form, setForm] = useState({ name: '', target: '', current: '', icon: '🎯', color: '#4ECDC4' })

  const add = () => {
    if (!form.name || !form.target) return
    addMeta({
      name: form.name,
      target: parseFloat(form.target),
      current: parseFloat(form.current) || 0,
      icon: form.icon,
      color: form.color
    })
    setForm({ name: '', target: '', current: '', icon: '🎯', color: '#4ECDC4' })
    setAdding(false)
  }

  const handleAbono = (meta) => {
    const monto = parseFloat(montoAbono)
    if (!monto || monto <= 0) return
    const nuevoCurrent = Math.min(meta.current + monto, meta.target)
    const metaAlcanzada = nuevoCurrent >= meta.target
    addAhorro(meta, monto)
    setSuccessMeta(meta.name)
    setAbonadoMeta(null)
    setMontoAbono('')
    setTimeout(() => setSuccessMeta(null), 3000)
    if (metaAlcanzada) setTimeout(() => setConfettiActive(true), 400)
  }

  const handleDeleteMeta = (i) => {
    if (confirmDelete === i) {
      deleteMeta(i)
      setConfirmDelete(null)
    } else {
      setConfirmDelete(i)
      setTimeout(() => setConfirmDelete(null), 3000)
    }
  }

  const handleSaveBudget = (catName) => {
    if (!budgetValue || isNaN(budgetValue)) return
    updateBudget(catName, parseFloat(budgetValue))
    setEditingBudget(null)
    setBudgetValue('')
  }

  const totalAhorrado = metas.reduce((sum, g) => sum + g.current, 0)
  const totalMetas = metas.reduce((sum, g) => sum + g.target, 0)

  return (
    <div style={{ padding: '0 20px 100px' }}>

      <Confetti active={confettiActive} onDone={() => setConfettiActive(false)} />

      {/* Header */}
      <div style={{ paddingTop: 24, marginBottom: 24 }}>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Finanzas
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>Metas y Presupuestos</h1>
          {tab === 'metas' && (
            <button onClick={() => setAdding(!adding)} style={{
              ...glass,
              border: '1px solid rgba(255,255,255,0.15)',
              color: '#fff', borderRadius: 14, padding: '9px 18px',
              fontSize: 13, fontWeight: 600, cursor: 'pointer'
            }}>+ Nueva</button>
          )}
        </div>
      </div>

      {/* Tabs */}
      <div style={{ ...glass, borderRadius: 16, padding: 4, display: 'flex', marginBottom: 24, gap: 4 }}>
        {['metas', 'presupuestos'].map(t => (
          <button key={t} onClick={() => { setTab(t); setAdding(false) }} style={{
            flex: 1, border: 'none', cursor: 'pointer',
            borderRadius: 12, padding: '10px',
            fontSize: 13, fontWeight: 600,
            background: tab === t ? 'rgba(255,255,255,0.15)' : 'transparent',
            color: tab === t ? '#ffffff' : 'rgba(255,255,255,0.4)',
            transition: 'all 0.2s ease',
          }}>
            {t === 'metas' ? '🎯 Metas' : '📊 Presupuestos'}
          </button>
        ))}
      </div>

      {/* ── TAB METAS ── */}
      {tab === 'metas' && (
        <>
          {successMeta && (
            <div style={{
              background: 'rgba(78,205,196,0.2)', border: '1px solid rgba(78,205,196,0.4)',
              borderRadius: 16, padding: '14px 18px', marginBottom: 20,
              display: 'flex', alignItems: 'center', gap: 10
            }}>
              <span style={{ fontSize: 20 }}>⭐</span>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#4ECDC4' }}>
                ¡Abono registrado en "{successMeta}"! Se descontó de tu balance.
              </p>
            </div>
          )}

          {metas.length > 0 && (
            <div style={{ ...glass, borderRadius: 20, padding: '20px 22px', marginBottom: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
                <div>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Total ahorrado</p>
                  <p style={{ fontSize: 24, fontWeight: 700, color: '#4ECDC4', margin: 0 }}>{formatMonto(totalAhorrado)}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Meta total</p>
                  <p style={{ fontSize: 24, fontWeight: 700, color: '#ffffff', margin: 0 }}>{formatMonto(totalMetas)}</p>
                </div>
              </div>
              <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
                <div style={{
                  width: `${Math.min(Math.round((totalAhorrado / totalMetas) * 100), 100)}%`,
                  height: '100%', borderRadius: 99, background: '#4ECDC4',
                  transition: 'width 0.8s ease'
                }} />
              </div>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', margin: '8px 0 0', textAlign: 'right' }}>
                {Math.min(Math.round((totalAhorrado / totalMetas) * 100), 100)}% del total
              </p>
            </div>
          )}

          {adding && (
            <div style={{ ...glass, borderRadius: 20, padding: 20, marginBottom: 20 }}>
              <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
                <input
                  placeholder='🎯'
                  value={form.icon}
                  onChange={e => setForm({ ...form, icon: e.target.value })}
                  style={{
                    width: 60, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 12, padding: '12px', fontSize: 20,
                    textAlign: 'center', outline: 'none'
                  }}
                />
                <input
                  placeholder='Nombre de la meta'
                  value={form.name}
                  onChange={e => setForm({ ...form, name: e.target.value })}
                  style={{
                    flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
              <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                <input
                  type='number' placeholder='Meta' value={form.target}
                  onChange={e => setForm({ ...form, target: e.target.value })}
                  style={{
                    flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none'
                  }}
                />
                <input
                  type='number' placeholder='Ahorrado' value={form.current}
                  onChange={e => setForm({ ...form, current: e.target.value })}
                  style={{
                    flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                    background: 'rgba(255,255,255,0.07)', color: '#fff',
                    borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none'
                  }}
                />
              </div>
              <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Color</p>
              <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                {coloresDisponibles.map(color => (
                  <div key={color} onClick={() => setForm({ ...form, color })} style={{
                    width: 28, height: 28, borderRadius: '50%', background: color, cursor: 'pointer',
                    border: form.color === color ? '3px solid #fff' : '3px solid transparent',
                    transition: 'border 0.2s ease'
                  }} />
                ))}
              </div>
              <button onClick={add} style={{
                width: '100%', background: 'rgba(255,255,255,0.15)', color: '#fff',
                border: '1px solid rgba(255,255,255,0.2)', borderRadius: 12,
                padding: 13, fontSize: 14, fontWeight: 600, cursor: 'pointer'
              }}>Guardar meta</button>
            </div>
          )}

          {metas.length === 0 && !adding && (
            <div style={{ ...glass, borderRadius: 20, padding: '40px 20px', textAlign: 'center' }}>
              <p style={{ fontSize: 40, marginBottom: 12 }}>🎯</p>
              <p style={{ color: '#ffffff', fontSize: 16, fontWeight: 600, margin: '0 0 8px' }}>Sin metas aún</p>
              <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: 0 }}>Crea tu primera meta de ahorro</p>
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {metas.map((g, i) => {
              const pct = Math.min(Math.round((g.current / g.target) * 100), 100)
              const remaining = g.target - g.current
              const isAbonando = abonadoMeta === g.name
              const alcanzada = pct >= 100

              return (
                <div key={i} style={{
                  ...glass, borderRadius: 22, padding: '22px',
                  border: alcanzada ? '1px solid rgba(255,211,61,0.4)' :
                    confirmDelete === i ? '1px solid rgba(255,107,107,0.4)' :
                      '1px solid rgba(255,255,255,0.12)',
                  transition: 'border 0.3s ease',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                    <span style={{ fontSize: 28 }}>{g.icon}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#ffffff' }}>{g.name}</p>
                      <p style={{ margin: 0, fontSize: 12, color: alcanzada ? '#FFD93D' : 'rgba(255,255,255,0.4)' }}>
                        {alcanzada ? '¡Meta alcanzada! 🎉' : `Faltan ${formatMonto(remaining)}`}
                      </p>
                    </div>
                    <span style={{ fontSize: 20, fontWeight: 700, color: alcanzada ? '#FFD93D' : g.color }}>{pct}%</span>
                  </div>

                  <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 8, overflow: 'hidden', marginBottom: 10 }}>
                    <div style={{
                      width: `${pct}%`, height: '100%', borderRadius: 99,
                      background: alcanzada ? '#FFD93D' : g.color,
                      transition: 'width 0.8s ease',
                      boxShadow: alcanzada ? '0 0 12px rgba(255,211,61,0.5)' : 'none',
                    }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14 }}>
                    <span style={{ fontSize: 13, fontWeight: 600, color: '#ffffff' }}>{formatMonto(g.current)}</span>
                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>Meta: {formatMonto(g.target)}</span>
                  </div>

                  {!alcanzada && (
                    <>
                      {!isAbonando ? (
                        <button onClick={() => setAbonadoMeta(g.name)} style={{
                          width: '100%', padding: '11px',
                          background: `${g.color}22`, border: `1px solid ${g.color}66`,
                          borderRadius: 12, color: g.color,
                          fontSize: 13, fontWeight: 700, cursor: 'pointer', marginBottom: 8,
                        }}>⭐ Abonar a esta meta</button>
                      ) : (
                        <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                          <input
                            type='number' placeholder='Monto a abonar' value={montoAbono}
                            onChange={e => setMontoAbono(e.target.value)} autoFocus
                            style={{
                              flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                              background: 'rgba(255,255,255,0.07)', color: '#fff',
                              borderRadius: 12, padding: '11px 14px', fontSize: 14, outline: 'none'
                            }}
                          />
                          <button onClick={() => handleAbono(g)} style={{
                            padding: '11px 16px', background: `${g.color}33`,
                            border: `1px solid ${g.color}66`, borderRadius: 12, color: g.color,
                            fontSize: 13, fontWeight: 700, cursor: 'pointer',
                          }}>✓</button>
                          <button onClick={() => { setAbonadoMeta(null); setMontoAbono('') }} style={{
                            padding: '11px 14px', background: 'rgba(255,255,255,0.05)',
                            border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12,
                            color: 'rgba(255,255,255,0.4)', fontSize: 13, cursor: 'pointer',
                          }}>✕</button>
                        </div>
                      )}
                    </>
                  )}

                  <button onClick={() => handleDeleteMeta(i)} style={{
                    width: '100%', padding: '9px',
                    background: confirmDelete === i ? 'rgba(255,107,107,0.15)' : 'rgba(255,107,107,0.05)',
                    border: confirmDelete === i ? '1px solid rgba(255,107,107,0.5)' : '1px solid rgba(255,107,107,0.15)',
                    borderRadius: 12,
                    color: confirmDelete === i ? '#FF6B6B' : 'rgba(255,107,107,0.4)',
                    fontSize: 12, cursor: 'pointer', transition: 'all 0.2s ease',
                  }}>
                    {confirmDelete === i ? '¿Eliminar esta meta? Toca de nuevo para confirmar' : 'Eliminar meta'}
                  </button>
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* ── TAB PRESUPUESTOS ── */}
      {tab === 'presupuestos' && (
        <>
          <div style={{ ...glass, borderRadius: 20, overflow: 'hidden', marginBottom: 20 }}>
            {categories.map((cat, i) => (
              <div key={cat.name}>
                {i > 0 && <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />}
                <div style={{ padding: '14px 18px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 22 }}>{cat.icon}</span>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>{cat.name}</p>
                      {editingBudget !== cat.name && (
                        <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.35)' }}>
                          {cat.budget > 0 ? formatMonto(cat.budget) : 'Sin presupuesto'}
                        </p>
                      )}
                    </div>
                    {editingBudget === cat.name ? (
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <input
                          type='number' placeholder='Monto' value={budgetValue}
                          onChange={e => setBudgetValue(e.target.value)} autoFocus
                          onKeyDown={e => e.key === 'Enter' && handleSaveBudget(cat.name)}
                          style={{
                            width: 110, border: '1px solid rgba(78,205,196,0.4)',
                            background: 'rgba(78,205,196,0.08)', color: '#fff',
                            borderRadius: 10, padding: '8px 12px', fontSize: 13, outline: 'none'
                          }}
                        />
                        <button onClick={() => handleSaveBudget(cat.name)} style={{
                          background: 'rgba(78,205,196,0.2)', border: '1px solid rgba(78,205,196,0.4)',
                          borderRadius: 8, padding: '8px 12px', color: '#4ECDC4',
                          fontSize: 13, fontWeight: 700, cursor: 'pointer'
                        }}>✓</button>
                        <button onClick={() => { setEditingBudget(null); setBudgetValue('') }} style={{
                          background: 'transparent', border: 'none',
                          color: 'rgba(255,255,255,0.3)', fontSize: 18, cursor: 'pointer', padding: '4px'
                        }}>✕</button>
                      </div>
                    ) : (
                      <button
                        onClick={() => { setEditingBudget(cat.name); setBudgetValue(cat.budget > 0 ? String(cat.budget) : '') }}
                        style={{
                          background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)',
                          borderRadius: 8, padding: '6px 12px', color: 'rgba(255,255,255,0.5)',
                          fontSize: 12, cursor: 'pointer'
                        }}
                      >
                        {cat.budget > 0 ? 'Editar' : '+ Agregar'}
                      </button>
                    )}
                  </div>

                  {cat.budget > 0 && editingBudget !== cat.name && (
                    <div style={{ marginTop: 10 }}>
                      <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 99, height: 4, overflow: 'hidden' }}>
                        <div style={{
                          width: `${Math.min(Math.round((cat.spent / cat.budget) * 100), 100)}%`,
                          height: '100%', borderRadius: 99,
                          background: cat.spent > cat.budget ? '#FF6B6B' : cat.color,
                          transition: 'width 0.5s ease'
                        }} />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 4 }}>
                        <span style={{ fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>
                          Gastado: {formatMonto(cat.spent)}
                        </span>
                        <span style={{ fontSize: 10, color: cat.spent > cat.budget ? '#FF6B6B' : 'rgba(255,255,255,0.3)' }}>
                          {Math.min(Math.round((cat.spent / cat.budget) * 100), 100)}%
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Info */}
          <div style={{
            background: 'rgba(78,205,196,0.08)', border: '1px solid rgba(78,205,196,0.2)',
            borderRadius: 16, padding: '14px 16px',
            display: 'flex', alignItems: 'flex-start', gap: 10,
          }}>
            <span style={{ fontSize: 16 }}>💡</span>
            <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.5)', lineHeight: 1.6 }}>
              Los presupuestos te ayudan a controlar cuánto gastas en cada categoría.
              Recibirás alertas en el Dashboard cuando los superes.
            </p>
          </div>
        </>
      )}

    </div>
  )
}