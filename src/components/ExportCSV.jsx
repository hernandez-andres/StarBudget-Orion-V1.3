import { useApp } from '../context/AppContext.jsx'

export default function ExportCSV({ onDone }) {
  const { transactions, gastos, ingresos, metas, categories, moneda, formatMonto } = useApp()

  const descargar = (contenido, nombre) => {
    const blob = new Blob(['\uFEFF' + contenido], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = nombre
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportarTransacciones = () => {
    const headers = 'Fecha,Descripción,Categoría,Tipo,Monto\n'
    const filas = transactions.map(t => {
      const tipo = t.amount > 0 ? 'Ingreso' : 'Gasto'
      return `"${t.date}","${t.desc}","${t.cat}","${tipo}","${Math.abs(t.amount)}"`
    }).join('\n')
    descargar(headers + filas, `starbudget_transacciones_${new Date().toLocaleDateString('es-CL').replace(/\//g, '-')}.csv`)
    onDone?.()
  }

  const exportarResumen = () => {
    const totalIngresos = ingresos.reduce((s, i) => s + i.amount, 0)
    const totalGastos = gastos.reduce((s, g) => s + g.amount, 0)
    const balance = totalIngresos - totalGastos

    const headers = 'Categoría,Presupuesto,Gastado,Disponible,% Usado\n'
    const filas = categories.filter(c => c.name !== 'Ahorros').map(c => {
      const disponible = c.budget > 0 ? c.budget - c.spent : 0
      const pct = c.budget > 0 ? Math.round((c.spent / c.budget) * 100) : 0
      return `"${c.name}","${c.budget}","${c.spent}","${disponible}","${pct}%"`
    }).join('\n')

    const resumen = `\n\nRESUMEN GENERAL\nTotal ingresos,${totalIngresos}\nTotal gastos,${totalGastos}\nBalance,${balance}\n`
    descargar(headers + filas + resumen, `starbudget_resumen_${new Date().toLocaleDateString('es-CL').replace(/\//g, '-')}.csv`)
    onDone?.()
  }

  const exportarMetas = () => {
    const headers = 'Meta,Ícono,Meta total,Ahorrado,Pendiente,% Completado\n'
    const filas = metas.map(m => {
      const pct = Math.min(Math.round((m.current / m.target) * 100), 100)
      return `"${m.name}","${m.icon}","${m.target}","${m.current}","${m.target - m.current}","${pct}%"`
    }).join('\n')
    descargar(headers + filas, `starbudget_metas_${new Date().toLocaleDateString('es-CL').replace(/\//g, '-')}.csv`)
    onDone?.()
  }

  const glass = {
    background: 'rgba(255, 255, 255, 0.07)',
    backdropFilter: 'blur(20px) saturate(180%)',
    WebkitBackdropFilter: 'blur(20px) saturate(180%)',
    border: '1px solid rgba(255, 255, 255, 0.12)',
    boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
  }

  const opciones = [
    { label: 'Todas las transacciones', desc: `${transactions.length} movimientos registrados`, icon: '💸', action: exportarTransacciones, color: '#4ECDC4' },
    { label: 'Resumen por categoría', desc: 'Presupuestos vs gastos reales', icon: '📊', action: exportarResumen, color: '#FFD93D' },
    { label: 'Metas de ahorro', desc: `${metas.length} metas registradas`, icon: '🎯', action: exportarMetas, color: '#C8C0E8' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      {opciones.map((op, i) => (
        <button key={i} onClick={op.action} style={{
          ...glass, borderRadius: 16,
          padding: '14px 16px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 14,
          border: `1px solid ${op.color}25`,
          background: `${op.color}08`,
          width: '100%', textAlign: 'left',
        }}>
          <div style={{
            width: 42, height: 42, borderRadius: 12, flexShrink: 0,
            background: `${op.color}20`,
            border: `1px solid ${op.color}40`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20,
          }}>{op.icon}</div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: '#ffffff' }}>{op.label}</p>
            <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>{op.desc}</p>
          </div>
          <span style={{ fontSize: 16, color: op.color }}>↓</span>
        </button>
      ))}
    </div>
  )
}