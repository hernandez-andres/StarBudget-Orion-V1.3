import { useMemo } from 'react'
import { useApp } from '../context/AppContext.jsx'

function buildDailyBalance(transactions) {
    if (!transactions.length) return []

    // Sort oldest → newest
    const sorted = [...transactions].sort((a, b) => {
        const toDate = (s) => {
            const parts = s.split('-')
            if (parts.length === 3) return new Date(s) // ISO
            const [d, m, y] = s.split('/').map(Number)
            return new Date(y, m - 1, d)
        }
        return toDate(a.date) - toDate(b.date)
    })

    let running = 0
    const byDate = {}
    sorted.forEach(t => {
        running += t.amount
        byDate[t.date] = running
    })

    return Object.entries(byDate).map(([date, bal]) => ({ date, bal }))
}

export default function BalanceChart() {
    const { transactions, formatMonto } = useApp()
    const data = useMemo(() => buildDailyBalance(transactions), [transactions])

    if (data.length < 2) return null

    const W = 340, H = 160, PADDING = { top: 16, right: 12, bottom: 32, left: 56 }
    const innerW = W - PADDING.left - PADDING.right
    const innerH = H - PADDING.top - PADDING.bottom

    const values = data.map(d => d.bal)
    const minVal = Math.min(...values)
    const maxVal = Math.max(...values)
    const range = maxVal - minVal || 1

    const toX = (i) => PADDING.left + (i / (data.length - 1)) * innerW
    const toY = (v) => PADDING.top + (1 - (v - minVal) / range) * innerH

    const points = data.map((d, i) => `${toX(i)},${toY(d.bal)}`)
    const polyline = points.join(' ')

    const zeroY = toY(0)
    const gradientId = 'balGrad'
    const isPositive = data[data.length - 1].bal >= 0

    const areaPath = [
        `M ${toX(0)},${toY(data[0].bal)}`,
        ...data.slice(1).map((d, i) => `L ${toX(i + 1)},${toY(d.bal)}`),
        `L ${toX(data.length - 1)},${Math.min(zeroY, PADDING.top + innerH)}`,
        `L ${toX(0)},${Math.min(zeroY, PADDING.top + innerH)}`,
        'Z'
    ].join(' ')

    return (
        <div style={{
            background: 'rgba(255,255,255,0.07)',
            backdropFilter: 'blur(20px)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 22, padding: '18px 16px 12px',
            marginBottom: 24,
        }}>
            <p style={{ margin: '0 0 4px 4px', fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.1em', fontWeight: 600 }}>
                Evolución del balance
            </p>
            <p style={{ margin: '0 0 12px 4px', fontSize: 20, fontWeight: 700, color: isPositive ? '#4ECDC4' : '#FF6B6B' }}>
                {formatMonto(data[data.length - 1].bal)}
            </p>

            <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow: 'visible' }}>
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={isPositive ? '#4ECDC4' : '#FF6B6B'} stopOpacity="0.35" />
                        <stop offset="100%" stopColor={isPositive ? '#4ECDC4' : '#FF6B6B'} stopOpacity="0" />
                    </linearGradient>
                    <filter id="glow">
                        <feGaussianBlur stdDeviation="2" result="blur" />
                        <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
                    </filter>
                </defs>

                {/* Zero line */}
                {minVal < 0 && maxVal > 0 && (
                    <line
                        x1={PADDING.left} y1={zeroY}
                        x2={W - PADDING.right} y2={zeroY}
                        stroke="rgba(255,255,255,0.15)" strokeWidth="1" strokeDasharray="4 4"
                    />
                )}

                {/* Area fill */}
                <path d={areaPath} fill={`url(#${gradientId})`} />

                {/* Line */}
                <polyline
                    points={polyline}
                    fill="none"
                    stroke={isPositive ? '#4ECDC4' : '#FF6B6B'}
                    strokeWidth="2"
                    strokeLinejoin="round"
                    strokeLinecap="round"
                    filter="url(#glow)"
                    style={{
                        strokeDasharray: 1000,
                        strokeDashoffset: 0,
                        animation: 'drawLine 1.2s ease forwards',
                    }}
                />

                {/* Last point dot */}
                <circle
                    cx={toX(data.length - 1)} cy={toY(data[data.length - 1].bal)}
                    r="5" fill={isPositive ? '#4ECDC4' : '#FF6B6B'}
                    stroke="rgba(10,10,30,0.8)" strokeWidth="2"
                />

                {/* Y-axis labels */}
                {[minVal, maxVal].map((v, i) => (
                    <text key={i}
                        x={PADDING.left - 6} y={toY(v) + 4}
                        textAnchor="end" fontSize="9" fill="rgba(255,255,255,0.35)"
                    >
                        {v >= 0 ? `$${(v / 1000).toFixed(0)}k` : `-$${(Math.abs(v) / 1000).toFixed(0)}k`}
                    </text>
                ))}

                {/* First & last date labels */}
                <text x={PADDING.left} y={H - 4} fontSize="9" textAnchor="middle" fill="rgba(255,255,255,0.3)">
                    {data[0].date}
                </text>
                <text x={W - PADDING.right} y={H - 4} fontSize="9" textAnchor="end" fill="rgba(255,255,255,0.3)">
                    {data[data.length - 1].date}
                </text>

                <style>{`@keyframes drawLine { from { stroke-dashoffset: 1000; } to { stroke-dashoffset: 0; } }`}</style>
            </svg>
        </div>
    )
}
