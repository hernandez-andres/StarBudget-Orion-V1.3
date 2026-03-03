import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import FinanceTicker from '../components/FinanceTicker.jsx'
import DailyStats from '../components/DailyStats.jsx'
import ConsejoCard from '../components/ConsejoCard.jsx'
import ResumenMensual from '../components/ResumenMensual.jsx'
import StreakWidget from '../components/StreakWidget.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

function getSaludo() {
  const hora = new Date().getHours()
  if (hora >= 6 && hora < 12) return 'Buenos días'
  if (hora >= 12 && hora < 20) return 'Buenas tardes'
  return 'Buenas noches'
}

export default function Dashboard({ onOpenConfig, usuario }) {
  const { transactions, categories, formatMonto, streak } = useApp()
  const [alertas, setAlertas] = useState([])
  const [visibleItems, setVisibleItems] = useState([])
  const [showResumen, setShowResumen] = useState(false)

  const totalIncome = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0)

  const totalSpent = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)

  const balance = totalIncome - totalSpent
  const pct = totalIncome > 0 ? Math.min(Math.round((totalSpent / totalIncome) * 100), 100) : 0

  useEffect(() => {
    const nuevasAlertas = categories.filter(c => c.budget > 0 && c.spent > c.budget)
    setAlertas(nuevasAlertas)
  }, [categories])

  useEffect(() => {
    setVisibleItems([])
    const timer = setTimeout(() => {
      transactions.forEach((_, i) => {
        setTimeout(() => {
          setVisibleItems(prev => [...prev, i])
        }, i * 60)
      })
    }, 100)
    return () => clearTimeout(timer)
  }, [transactions.length])

  return (
    <div style={{ padding: '0 20px 100px' }}>

      <style>{`
        @keyframes slideIn {
          0% { opacity: 0; transform: translateY(12px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes alertPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.7; }
        }
        @keyframes fadeInScale {
          0% { opacity: 0; transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }
      `}</style>

      {/* Header */}
      <div style={{
        paddingTop: 24, marginBottom: 20,
        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
        animation: 'fadeInScale 0.4s ease forwards',
      }}>
        <div>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            {getSaludo()}
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>
            {usuario?.avatar} {usuario?.nombre || 'StarBudget'}
          </h1>
        </div>
        <button onClick={onOpenConfig} style={{
          ...glass,
          border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 12, width: 40, height: 40,
          fontSize: 18, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          marginTop: 20
        }}>⚙️</button>
      </div>

      {/* Ticker */}
      <FinanceTicker />

      {/* Estadísticas diarias */}
      <div style={{ marginBottom: 24 }}>
        <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', margin: '0 0 12px', letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          📊 Tu día
        </p>
        <DailyStats />
      </div>

      {/* Streak */}
      <StreakWidget streak={streak} />

      {/* Alertas de presupuesto */}
      {alertas.length > 0 && (
        <div style={{ marginBottom: 20, animation: 'fadeInScale 0.4s ease forwards' }}>
          {alertas.map((cat, i) => (
            <div key={i} style={{
              background: 'rgba(255,107,107,0.12)',
              border: '1px solid rgba(255,107,107,0.35)',
              borderRadius: 14, padding: '12px 16px', marginBottom: 8,
              display: 'flex', alignItems: 'center', gap: 10,
              animation: 'alertPulse 2s ease infinite',
            }}>
              <span style={{ fontSize: 18 }}>🚨</span>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: '#FF6B6B' }}>
                  {cat.icon} {cat.name} — ¡Presupuesto superado!
                </p>
                <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,107,107,0.7)' }}>
                  Gastaste {formatMonto(cat.spent)} de {formatMonto(cat.budget)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Balance Card */}
      <div style={{
        ...glass, borderRadius: 24, padding: '28px 28px 24px', marginBottom: 24,
        animation: 'fadeInScale 0.4s 0.1s ease both',
      }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 8 }}>
          Balance disponible
        </p>
        <h2 style={{ color: '#ffffff', fontSize: 38, fontWeight: 700, margin: '0 0 20px' }}>
          {formatMonto(balance)}
        </h2>
        <div style={{ display: 'flex', gap: 20 }}>
          <div>
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>Ingresos</p>
            <p style={{ color: '#4ECDC4', fontSize: 16, fontWeight: 600, margin: 0 }}>
              +{formatMonto(totalIncome)}
            </p>
          </div>
          <div style={{ width: 1, background: 'rgba(255,255,255,0.1)' }} />
          <div>
            <p style={{ color: 'rgba(255,255,255,0.3)', fontSize: 11, textTransform: 'uppercase', marginBottom: 4 }}>Gastos</p>
            <p style={{ color: '#FF6B6B', fontSize: 16, fontWeight: 600, margin: 0 }}>
              -{formatMonto(totalSpent)}
            </p>
          </div>
        </div>

        {/* Botón de Resumen Mensual */}
        <button onClick={() => setShowResumen(true)} style={{
          width: '100%', marginTop: 24, padding: '14px', borderRadius: 16,
          background: 'linear-gradient(135deg, rgba(78,205,196,0.2) 0%, rgba(255,107,107,0.2) 100%)',
          border: '1px solid rgba(255,255,255,0.1)', color: '#fff', fontSize: 14, fontWeight: 700,
          cursor: 'pointer', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8,
          transition: 'transform 0.2s ease', WebkitTapHighlightColor: 'transparent'
        }}>
          ✨ Ver tu Resumen mensual Financiero
        </button>
      </div>

      {/* Progreso */}
      {totalIncome > 0 && (
        <div style={{
          ...glass, borderRadius: 20, padding: '20px 22px', marginBottom: 24,
          animation: 'fadeInScale 0.4s 0.15s ease both',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: '#ffffff' }}>Presupuesto mensual</span>
            <span style={{ fontSize: 13, color: pct > 90 ? '#FF6B6B' : 'rgba(255,255,255,0.4)' }}>{pct}% usado</span>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 8, overflow: 'hidden' }}>
            <div style={{
              width: `${pct}%`, height: '100%', borderRadius: 99,
              background: pct > 90 ? '#FF6B6B' : pct > 70 ? '#FFA500' : '#4ECDC4',
              transition: 'width 0.8s ease',
            }} />
          </div>
        </div>
      )}

      {/* Consejo del día */}
      <ConsejoCard />

      {/* Categorías */}
      <h3 style={{
        fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.4)',
        letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14,
        animation: 'fadeInScale 0.4s 0.2s ease both',
      }}>
        Categorías
      </h3>
      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 28,
        animation: 'fadeInScale 0.4s 0.25s ease both',
      }}>
        {categories.filter(c => c.budget > 0 || c.spent > 0).map((c) => {
          const p = c.budget > 0 ? Math.min(Math.round((c.spent / c.budget) * 100), 100) : 0
          const overBudget = c.budget > 0 && c.spent > c.budget
          return (
            <div key={c.name} style={{
              ...glass, borderRadius: 18, padding: '16px',
              border: overBudget ? '1px solid rgba(255,107,107,0.4)' : '1px solid rgba(255,255,255,0.12)',
              transition: 'border 0.3s ease',
            }}>
              <div style={{ fontSize: 22, marginBottom: 8 }}>{c.icon}</div>
              <p style={{ fontSize: 13, fontWeight: 600, color: '#ffffff', margin: '0 0 2px' }}>{c.name}</p>
              <p style={{ fontSize: 11, color: overBudget ? '#FF6B6B' : 'rgba(255,255,255,0.4)', margin: '0 0 10px' }}>
                {formatMonto(c.spent)}{c.budget > 0 ? ` / ${formatMonto(c.budget)}` : ''}
              </p>
              {c.budget > 0 && (
                <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 4, overflow: 'hidden' }}>
                  <div style={{
                    width: `${p}%`, height: '100%', borderRadius: 99,
                    background: overBudget ? '#FF6B6B' : c.color,
                    transition: 'width 0.8s ease',
                  }} />
                </div>
              )}
            </div>
          )
        })}
        {categories.filter(c => c.budget > 0 || c.spent > 0).length === 0 && (
          <div style={{
            ...glass, borderRadius: 18, padding: '20px',
            gridColumn: '1 / -1', textAlign: 'center',
          }}>
            <p style={{ fontSize: 24, marginBottom: 8 }}>🎯</p>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', margin: 0 }}>
              Configura presupuestos en Metas y presupuestos
            </p>
          </div>
        )}
      </div>

      {/* Transacciones recientes */}
      <h3 style={{
        fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.4)',
        letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14,
      }}>
        Recientes
      </h3>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {transactions.length === 0 ? (
          <div style={{ ...glass, borderRadius: 16, padding: '30px', textAlign: 'center' }}>
            <p style={{ fontSize: 32, marginBottom: 12 }}>💸</p>
            <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14, margin: 0 }}>
              No hay transacciones aún
            </p>
          </div>
        ) : (
          transactions.slice(0, 10).map((t, i) => (
            <div key={i} style={{
              ...glass, display: 'flex', alignItems: 'center', gap: 14,
              borderRadius: 16, padding: '14px 16px',
              opacity: visibleItems.includes(i) ? 1 : 0,
              animation: visibleItems.includes(i) ? 'slideIn 0.3s ease forwards' : 'none',
            }}>
              <div style={{
                width: 42, height: 42, borderRadius: 12,
                background: t.amount > 0 ? 'rgba(78,205,196,0.15)' : 'rgba(255,107,107,0.15)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 18, flexShrink: 0
              }}>{t.icon}</div>
              <div style={{ flex: 1 }}>
                <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>{t.desc}</p>
                <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{t.cat} · {t.date}</p>
              </div>
              <span style={{ fontSize: 15, fontWeight: 700, color: t.amount > 0 ? '#4ECDC4' : '#FF6B6B' }}>
                {t.amount > 0 ? '+' : '-'}{formatMonto(t.amount)}
              </span>
            </div>
          ))
        )}
      </div>

      {showResumen && <ResumenMensual onClose={() => setShowResumen(false)} />}

    </div>
  )
}