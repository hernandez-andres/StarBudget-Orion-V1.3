import { useEffect, useState } from 'react'

export default function StreakWidget({ streak }) {
    const [show, setShow] = useState(false)

    useEffect(() => {
        const t = setTimeout(() => setShow(true), 200)
        return () => clearTimeout(t)
    }, [])

    if (streak === 0) return null

    const getLabel = () => {
        if (streak >= 30) return 'Leyenda Galáctica 🌌'
        if (streak >= 14) return 'Racha Épica 🚀'
        if (streak >= 7) return 'Semana perfecta 💎'
        if (streak >= 3) return '¡Buen ritmo! ⚡'
        return 'Comenzando 🌱'
    }

    const flameColor = streak >= 14 ? '#FF6B6B' : streak >= 7 ? '#FF9F43' : '#FFD93D'

    return (
        <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            background: `linear-gradient(135deg, rgba(255,217,61,0.1) 0%, rgba(255,107,107,0.08) 100%)`,
            border: `1px solid ${flameColor}33`,
            borderRadius: 20, padding: '14px 20px',
            marginBottom: 20,
            opacity: show ? 1 : 0,
            transform: show ? 'translateY(0)' : 'translateY(10px)',
            transition: 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)',
        }}>
            <style>{`
        @keyframes flameDance {
          0%, 100% { transform: scaleY(1) rotate(-2deg); }
          50% { transform: scaleY(1.1) rotate(3deg); }
        }
      `}</style>

            {/* Flame icon */}
            <div style={{
                fontSize: 32,
                animation: 'flameDance 1.5s ease-in-out infinite',
                filter: `drop-shadow(0 0 8px ${flameColor}88)`,
                transformOrigin: 'bottom center',
                flexShrink: 0,
            }}>
                🔥
            </div>

            {/* Streak info */}
            <div style={{ flex: 1 }}>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 2 }}>
                    <span style={{ fontSize: 28, fontWeight: 800, color: flameColor }}>{streak}</span>
                    <span style={{ fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: 500 }}>días seguidos</span>
                </div>
                <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.5)' }}>
                    {getLabel()}
                </p>
            </div>

            {/* Mini bar */}
            <div style={{
                display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4,
            }}>
                <div style={{ display: 'flex', gap: 3 }}>
                    {[...Array(Math.min(streak, 7))].map((_, i) => (
                        <div key={i} style={{
                            width: 6, height: 6, borderRadius: '50%',
                            background: i === Math.min(streak, 7) - 1 ? flameColor : `${flameColor}55`,
                            transition: 'background 0.3s ease',
                        }} />
                    ))}
                </div>
                <p style={{ margin: 0, fontSize: 10, color: 'rgba(255,255,255,0.3)' }}>
                    {streak >= 7 ? '🏆 semana' : `${7 - (streak % 7)} más para semana`}
                </p>
            </div>
        </div>
    )
}
