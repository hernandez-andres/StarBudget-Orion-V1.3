import { useMemo } from 'react'
import { useApp } from '../context/AppContext.jsx'

function getDayOfWeek(dateStr) {
    // Support both d/m/yyyy and yyyy-mm-dd
    const parts = dateStr.includes('/') ? dateStr.split('/').map(Number) : null
    const date = parts ? new Date(parts[2], parts[1] - 1, parts[0]) : new Date(dateStr)
    return date.getDay() // 0=Sunday
}

const DAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

export default function InsightsCard() {
    const { transactions, categories, formatMonto } = useApp()

    const gastos = useMemo(() => transactions.filter(t => t.amount < 0), [transactions])

    const insights = useMemo(() => {
        if (gastos.length < 3) return []

        const result = []

        // Día de la semana con más gasto
        const byDay = Array(7).fill(0)
        gastos.forEach(t => {
            try { byDay[getDayOfWeek(t.date)] += Math.abs(t.amount) } catch { }
        })
        const topDayIdx = byDay.indexOf(Math.max(...byDay))
        if (byDay[topDayIdx] > 0) {
            result.push({
                icon: '📅',
                title: 'Día más caro',
                detail: `Los **${DAYS_ES[topDayIdx]}** sueles gastar más — ${formatMonto(byDay[topDayIdx])} acumulado.`,
                color: '#C8C0E8',
            })
        }

        // Categoría que creció más (vs promedio)
        const catTotals = {}
        gastos.forEach(t => {
            catTotals[t.cat] = (catTotals[t.cat] || 0) + Math.abs(t.amount)
        })
        const catEntries = Object.entries(catTotals).sort((a, b) => b[1] - a[1])
        if (catEntries.length > 0) {
            const [topCat, topTotal] = catEntries[0]
            const totalAll = Object.values(catTotals).reduce((s, v) => s + v, 0)
            const pct = Math.round((topTotal / totalAll) * 100)
            const catInfo = categories.find(c => c.name === topCat)
            result.push({
                icon: catInfo?.icon || '💸',
                title: 'Mayor agujero negro',
                detail: `**${topCat}** consume el **${pct}%** de tus gastos totales — ${formatMonto(topTotal)}.`,
                color: '#FF9F43',
            })
        }

        // Promedio diario de gasto
        const uniqueDays = new Set(gastos.map(t => t.date)).size
        if (uniqueDays > 0) {
            const totalGasto = gastos.reduce((s, t) => s + Math.abs(t.amount), 0)
            const avgDay = totalGasto / uniqueDays
            result.push({
                icon: '⚖️',
                title: 'Promedio diario',
                detail: `Gastas en promedio **${formatMonto(avgDay)}** al día. ${avgDay > 50000 ? 'Inquietante.' : 'Razonable (de momento).'}`,
                color: '#4ECDC4',
            })
        }

        return result
    }, [gastos])

    if (insights.length === 0) return null

    function renderDetail(text) {
        const parts = text.split(/\*\*(.*?)\*\*/g)
        return parts.map((p, i) =>
            i % 2 === 1
                ? <strong key={i} style={{ color: '#ffffff', fontWeight: 700 }}>{p}</strong>
                : p
        )
    }

    return (
        <div style={{ marginBottom: 24 }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600, marginBottom: 12, marginLeft: 4 }}>
                Insights de tus hábitos
            </p>
            {insights.map((ins, i) => (
                <div key={i} style={{
                    background: 'rgba(255,255,255,0.07)',
                    backdropFilter: 'blur(20px)',
                    border: `1px solid ${ins.color}33`,
                    borderRadius: 18, padding: '14px 18px',
                    marginBottom: 10,
                    display: 'flex', gap: 14, alignItems: 'flex-start',
                }}>
                    <span style={{
                        fontSize: 26, flexShrink: 0, marginTop: 2,
                        filter: `drop-shadow(0 0 6px ${ins.color}88)`,
                    }}>{ins.icon}</span>
                    <div>
                        <p style={{ margin: '0 0 4px', fontSize: 12, color: ins.color, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                            {ins.title}
                        </p>
                        <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.7)', lineHeight: 1.5 }}>
                            {renderDetail(ins.detail)}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    )
}
