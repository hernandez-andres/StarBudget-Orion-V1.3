import { useEffect, useState } from 'react'

const COLORS = ['#4ECDC4', '#FFD93D', '#FF6B6B', '#C8C0E8', '#FF9F43', '#ffffff', '#FF6B9D']

function randomBetween(min, max) {
  return Math.random() * (max - min) + min
}

export default function Confetti({ active, onDone }) {
  const [particles, setParticles] = useState([])

  useEffect(() => {
    if (!active) return

    const newParticles = Array.from({ length: 80 }, (_, i) => ({
      id: i,
      x: randomBetween(10, 90),
      delay: randomBetween(0, 0.8),
      duration: randomBetween(1.5, 3),
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      size: randomBetween(6, 12),
      rotation: randomBetween(0, 360),
      shape: Math.random() > 0.5 ? 'circle' : 'rect',
      drift: randomBetween(-30, 30),
    }))

    setParticles(newParticles)

    const timer = setTimeout(() => {
      setParticles([])
      onDone?.()
    }, 4000)

    return () => clearTimeout(timer)
  }, [active])

  if (!active && particles.length === 0) return null

  return (
    <div style={{
      position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 390, height: '100vh',
      pointerEvents: 'none', zIndex: 999, overflow: 'hidden',
    }}>
      <style>{`
        @keyframes confettiFall {
          0% {
            transform: translateY(-20px) rotate(0deg);
            opacity: 1;
          }
          80% { opacity: 1; }
          100% {
            transform: translateY(110vh) rotate(720deg);
            opacity: 0;
          }
        }
        @keyframes confettiDrift {
          0% { margin-left: 0; }
          25% { margin-left: 20px; }
          75% { margin-left: -20px; }
          100% { margin-left: 0; }
        }
        @keyframes celebrationPopIn {
          0% { opacity: 0; transform: translate(-50%, -50%) scale(0.6); }
          60% { transform: translate(-50%, -50%) scale(1.05); }
          100% { opacity: 1; transform: translate(-50%, -50%) scale(1); }
        }
        @keyframes celebrationFadeOut {
          0% { opacity: 1; }
          80% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>

      {particles.map(p => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.x}%`,
            top: -20,
            width: p.shape === 'circle' ? p.size : p.size * 0.6,
            height: p.shape === 'circle' ? p.size : p.size * 1.4,
            borderRadius: p.shape === 'circle' ? '50%' : 2,
            background: p.color,
            animation: `confettiFall ${p.duration}s ${p.delay}s ease-in forwards,
                        confettiDrift ${p.duration * 0.7}s ${p.delay}s ease-in-out infinite`,
          }}
        />
      ))}

      {/* Mensaje central */}
      <div style={{
        position: 'absolute', top: '35%', left: '50%',
        transform: 'translate(-50%, -50%)',
        textAlign: 'center',
        animation: 'celebrationPopIn 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards, celebrationFadeOut 4s ease forwards',
      }}>
        <div style={{
          background: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(20px)',
          borderRadius: 24, padding: '20px 32px',
          border: '1px solid rgba(255,211,61,0.4)',
        }}>
          <p style={{ fontSize: 48, margin: '0 0 8px' }}>🎉</p>
          <p style={{ fontSize: 18, fontWeight: 800, color: '#FFD93D', margin: '0 0 4px' }}>
            ¡Meta alcanzada!
          </p>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.6)', margin: 0 }}>
            El universo celebra tus ahorros ⭐
          </p>
        </div>
      </div>
    </div>
  )
}