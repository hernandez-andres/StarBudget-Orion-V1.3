import { useEffect, useState } from 'react'
import logo from '../assets/StarBudget-logo.png'

function randomBetween(min, max) {
  return Math.random() * (max - min) + min
}

const STARS = Array.from({ length: 60 }, () => ({
  x: randomBetween(0, 100),
  y: randomBetween(0, 100),
  size: randomBetween(1, 3),
  delay: randomBetween(0, 4),
  duration: randomBetween(2, 5),
}))

export default function Splash({ onFinish }) {
  const [phase, setPhase] = useState(0)
  // phases:
  // 0 → todo invisible
  // 1 → logo aparece
  // 2 → subtítulo aparece
  // 3 → barra de progreso
  // 4 → fade out

  useEffect(() => {
    const t1 = setTimeout(() => setPhase(1), 300)   // logo aparece
    const t2 = setTimeout(() => setPhase(2), 1200)  // subtítulo aparece
    const t3 = setTimeout(() => setPhase(3), 1800)  // barra de progreso
    const t4 = setTimeout(() => setPhase(4), 3000)  // fade out
    const t5 = setTimeout(() => onFinish(), 3600)   // ir a Welcome

    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      clearTimeout(t3)
      clearTimeout(t4)
      clearTimeout(t5)
    }
  }, [])

  return (
    <div style={{
      position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 390, height: '100vh',
      background: 'linear-gradient(160deg, #0a0a1a 0%, #0d1117 50%, #0a0f1a 100%)',
      display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
      zIndex: 999,
      opacity: phase === 4 ? 0 : 1,
      transition: 'opacity 0.6s ease',
      overflow: 'hidden',
    }}>

      <style>{`
        @keyframes twinkleSplash {
          0%, 100% { opacity: 0.1; transform: scale(0.8); }
          50% { opacity: 1; transform: scale(1.2); }
        }
        @keyframes logoIn {
          0% { opacity: 0; transform: scale(0.3) rotate(-10deg); }
          60% { transform: scale(1.08) rotate(2deg); }
          100% { opacity: 1; transform: scale(1) rotate(0deg); }
        }
        @keyframes rotateStar {
          0% { transform: scale(1) rotate(0deg); }
          100% { transform: scale(1) rotate(360deg); }
        }
        @keyframes subtitleIn {
          0% { opacity: 0; transform: translateY(16px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes progressBar {
          0% { width: 0%; }
          100% { width: 100%; }
        }
        @keyframes shootingSplash {
          0% { transform: rotate(135deg) translateX(0); opacity: 1; }
          100% { transform: rotate(135deg) translateX(500px); opacity: 0; }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
      `}</style>

      {/* Estrellas de fondo */}
      {STARS.map((star, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${star.x}%`, top: `${star.y}%`,
          width: star.size, height: star.size,
          borderRadius: '50%', background: '#ffffff',
          animation: `twinkleSplash ${star.duration}s ${star.delay}s ease-in-out infinite`,
        }} />
      ))}

      {/* Estrella fugaz */}
      {phase >= 2 && (
        <div style={{
          position: 'absolute',
          left: '15%', top: '20%',
          width: 100, height: 2,
          borderRadius: 99,
          background: 'linear-gradient(to left, rgba(255,255,255,0) 0%, rgba(78,205,196,0.6) 50%, #4ECDC4 100%)',
          transformOrigin: 'left center',
          animation: 'shootingSplash 1.2s ease-out forwards',
        }} />
      )}

      {/* Logo */}
      <div style={{
        animation: phase >= 1
          ? 'logoIn 0.8s cubic-bezier(0.34, 1.56, 0.64, 1) forwards'
          : 'none',
        opacity: phase >= 1 ? 1 : 0,
        marginBottom: 24,
        position: 'relative',
      }}>
        {/* Brillo giratorio detrás del logo */}
        {phase >= 1 && (
          <div style={{
            position: 'absolute', top: '50%', left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 220, height: 220,
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(78,205,196,0.15) 0%, transparent 70%)',
            animation: 'rotateStar 8s linear infinite',
          }} />
        )}
        <img
          src={logo}
          alt='StarBudget'
          style={{
            width: 220,
            height: 220,
            objectFit: 'contain',
            position: 'relative',
            zIndex: 1,
            filter: 'drop-shadow(0 0 20px rgba(78,205,196,0.4))',
          }}
        />
      </div>

      {/* Subtítulo */}
      <p style={{
        fontFamily: "'DM Sans', sans-serif",
        fontSize: 16,
        color: 'rgba(255,255,255,0.6)',
        letterSpacing: '0.2em',
        textTransform: 'uppercase',
        margin: '0 0 48px',
        animation: phase >= 2 ? 'subtitleIn 0.6s ease forwards' : 'none',
        opacity: phase >= 2 ? 1 : 0,
        background: phase >= 2
          ? 'linear-gradient(90deg, rgba(255,255,255,0.4) 0%, #4ECDC4 40%, #FFD93D 60%, rgba(255,255,255,0.4) 100%)'
          : 'none',
        backgroundSize: '200% auto',
        WebkitBackgroundClip: phase >= 2 ? 'text' : 'unset',
        WebkitTextFillColor: phase >= 2 ? 'transparent' : 'unset',
        animation: phase >= 2 ? 'subtitleIn 0.6s ease forwards, shimmer 3s linear infinite' : 'none',
      }}>
        Tu universo financiero
      </p>

      {/* Barra de progreso */}
      <div style={{
        width: 180, height: 3,
        background: 'rgba(255,255,255,0.1)',
        borderRadius: 99, overflow: 'hidden',
        opacity: phase >= 3 ? 1 : 0,
        transition: 'opacity 0.3s ease',
      }}>
        <div style={{
          height: '100%', borderRadius: 99,
          background: 'linear-gradient(90deg, #4ECDC4, #FFD93D)',
          animation: phase >= 3 ? 'progressBar 1.2s ease forwards' : 'none',
        }} />
      </div>

    </div>
  )
}