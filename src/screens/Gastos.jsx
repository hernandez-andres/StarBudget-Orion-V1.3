import { useState } from 'react'
import { useApp } from '../context/AppContext.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

export default function Gastos() {
  const { gastos, categories, addGasto } = useApp()
  const [form, setForm] = useState({ desc: '', cat: 'Alimentación', amount: '' })
  const [adding, setAdding] = useState(false)

  const add = () => {
    if (!form.desc || !form.amount) return
    const cat = categories.find(c => c.name === form.cat)
    addGasto({
      desc: form.desc,
      cat: form.cat,
      amount: parseFloat(form.amount),
      date: 'Hoy',
      icon: cat?.icon || '💸'
    })
    setForm({ desc: '', cat: 'Alimentación', amount: '' })
    setAdding(false)
  }

  const total = gastos.reduce((sum, t) => sum + t.amount, 0)

  return (
    <div style={{ padding: '0 20px 100px' }}>

      {/* Header */}
      <div style={{ paddingTop: 24, marginBottom: 28 }}>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Febrero 2026
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>Mis Gastos</h1>
          <button onClick={() => setAdding(!adding)} style={{
            ...glass,
            border: '1px solid rgba(255,255,255,0.15)',
            color: '#fff', borderRadius: 14, padding: '9px 18px',
            fontSize: 13, fontWeight: 600, cursor: 'pointer'
          }}>+ Nuevo</button>
        </div>
      </div>

      {/* Total */}
      <div style={{
        ...glass, borderRadius: 20, padding: '20px 22px', marginBottom: 24,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center'
      }}>
        <div>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
            Total gastado
          </p>
          <p style={{ fontSize: 28, fontWeight: 700, color: '#FF6B6B', margin: 0 }}>
            -${total.toLocaleString('es-CL')}
          </p>
        </div>
        <span style={{ fontSize: 36 }}>💸</span>
      </div>

      {/* Formulario */}
      {adding && (
        <div style={{ ...glass, borderRadius: 20, padding: 20, marginBottom: 20 }}>
          <input
            placeholder='Descripción'
            value={form.desc}
            onChange={e => setForm({ ...form, desc: e.target.value })}
            style={{
              width: '100%', border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.07)', color: '#fff',
              borderRadius: 12, padding: '12px 14px', fontSize: 14,
              marginBottom: 10, boxSizing: 'border-box', outline: 'none'
            }}
          />
          <div style={{ display: 'flex', gap: 10, marginBottom: 10 }}>
            <select
              value={form.cat}
              onChange={e => setForm({ ...form, cat: e.target.value })}
              style={{
                flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none'
              }}
            >
              {categories.map(c => (
                <option key={c.name} style={{ background: '#1a1a2e' }}>{c.name}</option>
              ))}
            </select>
            <input
              type='number'
              placeholder='Monto'
              value={form.amount}
              onChange={e => setForm({ ...form, amount: e.target.value })}
              style={{
                width: 110, border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 12, padding: '12px 14px', fontSize: 14, outline: 'none'
              }}
            />
          </div>
          <button onClick={add} style={{
            width: '100%', background: 'rgba(255,255,255,0.15)', color: '#fff',
            border: '1px solid rgba(255,255,255,0.2)', borderRadius: 12,
            padding: 13, fontSize: 14, fontWeight: 600, cursor: 'pointer'
          }}>Guardar gasto</button>
        </div>
      )}

      {/* Categorías con gasto real */}
      <h3 style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
        Por categoría
      </h3>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28 }}>
        {categories.map((c) => {
          const p = Math.min(Math.round((c.spent / c.budget) * 100), 100)
          return (
            <div key={c.name} style={{ ...glass, borderRadius: 18, padding: '16px' }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>{c.icon}</div>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#ffffff', margin: '0 0 2px' }}>{c.name}</p>
              <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', margin: '0 0 10px' }}>
                ${c.spent.toLocaleString('es-CL')} / ${c.budget.toLocaleString('es-CL')}
              </p>
              <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 4, overflow: 'hidden' }}>
                <div style={{
                  width: `${p}%`, height: '100%', borderRadius: 99,
                  background: p > 80 ? '#FF6B6B' : c.color
                }} />
              </div>
            </div>
          )
        })}
      </div>

      {/* Lista de gastos */}
      <h3 style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
        Todos los gastos
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {gastos.map((t, i) => (
          <div key={i} style={{
            ...glass, display: 'flex', alignItems: 'center', gap: 14,
            borderRadius: 16, padding: '14px 16px'
          }}>
            <div style={{
              width: 42, height: 42, borderRadius: 12,
              background: 'rgba(255,255,255,0.1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, flexShrink: 0
            }}>{t.icon}</div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>{t.desc}</p>
              <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{t.cat} · {t.date}</p>
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, color: '#FF6B6B' }}>
              -${t.amount.toLocaleString('es-CL')}
            </span>
          </div>
        ))}
      </div>

    </div>
  )
}