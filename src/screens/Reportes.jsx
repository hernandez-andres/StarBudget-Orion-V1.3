import { useApp } from '../context/AppContext.jsx'
import BalanceChart from '../components/BalanceChart.jsx'
import InsightsCard from '../components/InsightsCard.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

function GraficoTorta({ categories }) {
  const total = categories.reduce((sum, c) => sum + c.spent, 0)
  if (total === 0) return null

  let startAngle = -90
  const slices = categories
    .filter(c => c.spent > 0)
    .map(c => {
      const pct = c.spent / total
      const angle = pct * 360
      const slice = { ...c, startAngle, angle, pct }
      startAngle += angle
      return slice
    })

  const polarToCartesian = (cx, cy, r, angle) => {
    const rad = (angle * Math.PI) / 180
    return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
  }

  const size = 200
  const cx = size / 2
  const cy = size / 2
  const r = 80
  const innerR = 50

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 20 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        {slices.map((slice, i) => {
          const start = polarToCartesian(cx, cy, r, slice.startAngle)
          const end = polarToCartesian(cx, cy, r, slice.startAngle + slice.angle)
          const startIn = polarToCartesian(cx, cy, innerR, slice.startAngle)
          const endIn = polarToCartesian(cx, cy, innerR, slice.startAngle + slice.angle)
          const largeArc = slice.angle > 180 ? 1 : 0

          const d = [
            `M ${startIn.x} ${startIn.y}`,
            `L ${start.x} ${start.y}`,
            `A ${r} ${r} 0 ${largeArc} 1 ${end.x} ${end.y}`,
            `L ${endIn.x} ${endIn.y}`,
            `A ${innerR} ${innerR} 0 ${largeArc} 0 ${startIn.x} ${startIn.y}`,
            'Z'
          ].join(' ')

          return (
            <path
              key={i}
              d={d}
              fill={slice.color}
              opacity={0.85}
              stroke='rgba(0,0,0,0.3)'
              strokeWidth={1}
            />
          )
        })}
        <text x={cx} y={cy - 6} textAnchor='middle' fill='rgba(255,255,255,0.5)' fontSize={10}>
          Total
        </text>
        <text x={cx} y={cy + 10} textAnchor='middle' fill='#ffffff' fontSize={12} fontWeight='bold'>
          {slices.length} categ.
        </text>
      </svg>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
        {slices.map((slice, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: slice.color, flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: 'rgba(255,255,255,0.6)' }}>
              {slice.icon} {slice.name} {Math.round(slice.pct * 100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

function getUltimos5Meses(transactions) {
  const meses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
  const ahora = new Date()
  const resultado = []

  for (let i = 4; i >= 0; i--) {
    const fecha = new Date(ahora.getFullYear(), ahora.getMonth() - i, 1)
    const mes = fecha.getMonth()
    const anio = fecha.getFullYear()

    const gastosMes = transactions
      .filter(t => {
        if (t.amount >= 0) return false
        const partes = t.date.split('-')
        if (partes.length === 3) {
          const tMes = parseInt(partes[1]) - 1
          const tAnio = parseInt(partes[0])
          return tMes === mes && tAnio === anio
        }
        if (t.date === 'Hoy' && i === 0) return true
        if (t.date === 'Ayer' && i === 0) return true
        return false
      })
      .reduce((sum, t) => sum + Math.abs(t.amount), 0)

    resultado.push({ month: meses[mes], amount: gastosMes, anio })
  }

  return resultado
}

export default function Reportes() {
  const { categories, transactions, formatMonto } = useApp()

  const totalSpent = categories.reduce((sum, c) => sum + c.spent, 0)
  const totalIncome = transactions
    .filter(t => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0)
  const balance = totalIncome - totalSpent
  const pct = totalIncome > 0 ? Math.min(Math.round((totalSpent / totalIncome) * 100), 100) : 0

  const monthlyData = getUltimos5Meses(transactions)
  const maxAmount = Math.max(...monthlyData.map(d => d.amount), 1)

  // Dynamic font size for large numbers
  const montoFontSize = (value) => {
    const abs = Math.abs(value)
    if (abs >= 10_000_000) return 13
    if (abs >= 1_000_000) return 16
    return 22
  }

  return (
    <div style={{ padding: '0 20px 100px' }}>

      {/* Header */}
      <div style={{ paddingTop: 24, marginBottom: 28 }}>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          {new Date().toLocaleDateString('es-CL', { month: 'long', year: 'numeric' })}
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>Reportes</h1>
      </div>

      {/* Resumen ingresos vs gastos */}
      <div style={{ ...glass, borderRadius: 24, padding: '24px', marginBottom: 24 }}>
        <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 12, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16 }}>
          Ingresos vs Gastos
        </p>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
          <div>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>Ingresos</p>
            <p style={{ fontSize: montoFontSize(totalIncome), fontWeight: 700, color: '#4ECDC4', margin: 0, lineHeight: 1.2 }}>
              +{formatMonto(totalIncome)}
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>Balance</p>
            <p style={{ fontSize: montoFontSize(balance), fontWeight: 700, color: balance >= 0 ? '#4ECDC4' : '#FF6B6B', margin: 0, lineHeight: 1.2 }}>
              {balance >= 0 ? '+' : ''}{formatMonto(balance)}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', marginBottom: 4 }}>Gastos</p>
            <p style={{ fontSize: montoFontSize(totalSpent), fontWeight: 700, color: '#FF6B6B', margin: 0, lineHeight: 1.2 }}>
              -{formatMonto(totalSpent)}
            </p>
          </div>
        </div>

        {totalIncome > 0 && (
          <>
            <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 99, height: 10, overflow: 'hidden' }}>
              <div style={{
                width: `${pct}%`, height: '100%', borderRadius: 99,
                background: pct > 90 ? '#FF6B6B' : pct > 70 ? '#FFA500' : '#4ECDC4',
                transition: 'width 0.8s ease'
              }} />
            </div>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '8px 0 0', textAlign: 'right' }}>
              {pct}% del ingreso gastado
            </p>
          </>
        )}
      </div>

      {/* Balance line chart */}
      <BalanceChart />

      {/* Insights de hábitos */}
      <InsightsCard />

      {/* Gráfico de torta */}
      {totalSpent > 0 && (
        <div style={{ ...glass, borderRadius: 22, padding: '22px', marginBottom: 24 }}>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 20 }}>
            Distribución de gastos
          </p>
          <GraficoTorta categories={categories} />
        </div>
      )}

      {/* Gráfico de barras — datos reales */}
      <div style={{ ...glass, borderRadius: 22, padding: '22px 20px', marginBottom: 24 }}>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 24 }}>
          Últimos 5 meses
        </p>
        {maxAmount === 1 ? (
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>Sin datos suficientes aún</p>
          </div>
        ) : (
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 10, height: 150, justifyContent: 'space-around' }}>
            {monthlyData.map((d, idx) => {
              const isCurrentMonth = idx === 4
              return (
                <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8, flex: 1 }}>
                  <span style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.5)', textAlign: 'center' }}>
                    {d.amount > 0 ? formatMonto(d.amount / 1000) + 'k' : '—'}
                  </span>
                  <div style={{
                    width: '100%', borderRadius: '8px 8px 0 0',
                    background: isCurrentMonth ? '#4ECDC4' : 'rgba(255,255,255,0.12)',
                    height: d.amount > 0 ? `${(d.amount / maxAmount) * 110}px` : '4px',
                    minHeight: 4,
                    transition: 'height 0.6s ease',
                    opacity: d.amount > 0 ? 1 : 0.3,
                  }} />
                  <span style={{
                    fontSize: 12,
                    color: isCurrentMonth ? '#4ECDC4' : 'rgba(255,255,255,0.4)',
                    fontWeight: isCurrentMonth ? 700 : 400
                  }}>
                    {d.month}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Desglose por categoría */}
      {totalSpent > 0 && (
        <>
          <h3 style={{ fontSize: 14, fontWeight: 600, color: 'rgba(255,255,255,0.4)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
            Por categoría
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {categories.filter(c => c.spent > 0).map((c) => {
              const pctCat = totalSpent > 0 ? Math.round((c.spent / totalSpent) * 100) : 0
              const overBudget = c.budget > 0 && c.spent > c.budget
              return (
                <div key={c.name} style={{
                  ...glass, borderRadius: 16, padding: '14px 16px',
                  border: overBudget ? '1px solid rgba(255,107,107,0.3)' : '1px solid rgba(255,255,255,0.12)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                    <span style={{ fontSize: 20 }}>{c.icon}</span>
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>{c.name}</span>
                    {overBudget && (
                      <span style={{ fontSize: 10, color: '#FF6B6B', fontWeight: 700, background: 'rgba(255,107,107,0.15)', padding: '2px 8px', borderRadius: 99 }}>
                        ¡Límite superado!
                      </span>
                    )}
                    <span style={{ fontSize: 14, fontWeight: 700, color: '#ffffff' }}>{formatMonto(c.spent)}</span>
                    <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', width: 32, textAlign: 'right' }}>{pctCat}%</span>
                  </div>
                  <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 6, overflow: 'hidden' }}>
                    <div style={{
                      width: `${pctCat}%`, height: '100%', borderRadius: 99,
                      background: overBudget ? '#FF6B6B' : c.color,
                      transition: 'width 0.6s ease'
                    }} />
                  </div>
                  {c.budget > 0 && (
                    <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '6px 0 0', textAlign: 'right' }}>
                      Presupuesto: {formatMonto(c.budget)}
                    </p>
                  )}
                </div>
              )
            })}
          </div>
        </>
      )}

      {/* Estado vacío */}
      {totalSpent === 0 && (
        <div style={{ ...glass, borderRadius: 20, padding: '40px 20px', textAlign: 'center' }}>
          <p style={{ fontSize: 40, marginBottom: 12 }}>📊</p>
          <p style={{ color: '#ffffff', fontSize: 16, fontWeight: 600, margin: '0 0 8px' }}>Sin datos aún</p>
          <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: 13, margin: 0 }}>
            Agrega gastos para ver tus reportes
          </p>
        </div>
      )}

    </div>
  )
}