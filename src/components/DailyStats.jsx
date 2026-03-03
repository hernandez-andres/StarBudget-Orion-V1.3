import { useApp } from '../context/AppContext.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

export default function DailyStats() {
  const { transactions, formatMonto } = useApp()
  
  // Calcular estadísticas diarias
  const today = new Date().toLocaleDateString('es-CL')
  const todayTransactions = transactions.filter(t => t.date === today)
  
  const gastoHoy = Math.abs(
    todayTransactions
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + t.amount, 0)
  )
  
  // Balance promedio diario del mes actual
  const ahora = new Date()
  const mesActual = ahora.getMonth()
  const anoActual = ahora.getFullYear()
  const diaDelMes = ahora.getDate()
  
  const transaccionesEsteMes = transactions.filter(t => {
    const d = new Date(t.date.split('/').reverse().join('-'))
    return d.getMonth() === mesActual && d.getFullYear() === anoActual
  })
  
  const gastoEsteMes = Math.abs(
    transaccionesEsteMes
      .filter(t => t.amount < 0)
      .reduce((sum, t) => sum + t.amount, 0)
  )
  
  const gastoPorDia = gastoEsteMes / diaDelMes
  
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
      {/* Gasto hoy */}
      <div style={{ ...glass, borderRadius: 16, padding: '16px' }}>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Hoy
        </p>
        <p style={{ fontSize: 20, fontWeight: 700, margin: 0, color: '#FF6B6B' }}>
          -{formatMonto(gastoHoy)}
        </p>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '4px 0 0' }}>
          {todayTransactions.length} transacción{todayTransactions.length !== 1 ? 'es' : ''}
        </p>
      </div>
      
      {/* Promedio diario */}
      <div style={{ ...glass, borderRadius: 16, padding: '16px' }}>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Promedio/día este mes
        </p>
        <p style={{ fontSize: 20, fontWeight: 700, margin: 0, color: '#FF6B6B' }}>
          -{formatMonto(gastoPorDia)}
        </p>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '4px 0 0' }}>
          De {diaDelMes} días
        </p>
      </div>
      
      {/* Proyección de mes */}
      <div style={{ ...glass, borderRadius: 16, padding: '16px' }}>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Proyección/mes
        </p>
        <p style={{ fontSize: 20, fontWeight: 700, margin: 0, color: '#FF6B6B' }}>
          -{formatMonto(gastoPorDia * 30)}
        </p>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '4px 0 0' }}>
          Si continúa así
        </p>
      </div>
      
      {/* Transacciones este mes */}
      <div style={{ ...glass, borderRadius: 16, padding: '16px' }}>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: '0 0 8px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          Este mes
        </p>
        <p style={{ fontSize: 20, fontWeight: 700, margin: 0, color: '#4ECDC4' }}>
          {transaccionesEsteMes.length}
        </p>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', margin: '4px 0 0' }}>
          transacciones
        </p>
      </div>
    </div>
  )
}
