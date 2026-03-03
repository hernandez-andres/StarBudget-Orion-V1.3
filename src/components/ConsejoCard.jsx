import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import { getConsejoContextual } from './Consejos.jsx'

export default function ConsejoCard() {
  const { transactions, categories, formatMonto } = useApp()
  const [visible, setVisible] = useState(false)

  const totalIncome = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0)

  const totalSpent = transactions
    .filter(t => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0)

  const balance = totalIncome - totalSpent
  const pct = totalIncome > 0 ? Math.min(Math.round((totalSpent / totalIncome) * 100), 100) : 0

  const consejo = getConsejoContextual({ pct, balance, totalIncome, categories })

  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), 300)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div style={{
      background: `linear-gradient(135deg, ${consejo.color}15, ${consejo.color}08)`,
      border: `1px solid ${consejo.color}33`,
      borderRadius: 20, padding: '18px 20px',
      marginBottom: 24,
      opacity: visible ? 1 : 0,
      transform: visible ? 'translateY(0)' : 'translateY(10px)',
      transition: 'all 0.5s ease',
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{
          width: 40, height: 40, borderRadius: 12, flexShrink: 0,
          background: `${consejo.color}20`,
          border: `1px solid ${consejo.color}40`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 20,
        }}>
          {consejo.icon}
        </div>
        <div style={{ flex: 1 }}>
          <p style={{
            margin: '0 0 4px', fontSize: 13, fontWeight: 700,
            color: consejo.color,
          }}>
            {consejo.titulo}
          </p>
          <p style={{
            margin: 0, fontSize: 12,
            color: 'rgba(255,255,255,0.55)',
            lineHeight: 1.6,
          }}>
            {consejo.texto}
          </p>
        </div>
      </div>
    </div>
  )
}