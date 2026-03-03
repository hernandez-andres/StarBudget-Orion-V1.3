import { useState } from 'react'
import consejos from '../components/Consejos.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

const categorias = [
  { key: 'ahorro', nombre: 'Ahorro', icon: '⭐', color: '#4ECDC4' },
  { key: 'gastos', nombre: 'Gastos', icon: '💸', color: '#FF6B6B' },
  { key: 'inversion', nombre: 'Inversión', icon: '📈', color: '#FFD93D' },
  { key: 'mentalidad', nombre: 'Mentalidad', icon: '🧠', color: '#C8C0E8' },
]

export default function Academia() {
  const [catActiva, setCatActiva] = useState('ahorro')
  const [expandido, setExpandido] = useState(null)

  const consejosActivos = consejos[catActiva] || []
  const catInfo = categorias.find(c => c.key === catActiva)

  return (
    <div style={{ padding: '0 20px 100px' }}>

      <style>{`
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(12px); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Header */}
      <div style={{ paddingTop: 24, marginBottom: 28 }}>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Aprende y crece
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>Academia Estelar ⭐</h1>
      </div>

      {/* Intro card */}
      <div style={{
        ...glass, borderRadius: 20, padding: '18px 20px', marginBottom: 24,
        background: 'linear-gradient(135deg, rgba(78,205,196,0.1), rgba(200,192,232,0.08))',
        border: '1px solid rgba(78,205,196,0.2)',
      }}>
        <p style={{ margin: 0, fontSize: 13, color: 'rgba(255,255,255,0.6)', lineHeight: 1.7 }}>
          Aquí encontrarás consejos financieros prácticos para ayudarte a tomar mejores decisiones con tu dinero. 
          El conocimiento es la mejor inversión 🚀
        </p>
      </div>

      {/* Selector de categoría */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 28 }}>
        {categorias.map(cat => (
          <button
            key={cat.key}
            onClick={() => { setCatActiva(cat.key); setExpandido(null) }}
            style={{
              padding: '14px 16px', borderRadius: 16, cursor: 'pointer',
              background: catActiva === cat.key ? `${cat.color}20` : 'rgba(255,255,255,0.05)',
              border: catActiva === cat.key ? `1px solid ${cat.color}50` : '1px solid rgba(255,255,255,0.08)',
              display: 'flex', alignItems: 'center', gap: 10,
              transition: 'all 0.2s ease',
            }}
          >
            <span style={{ fontSize: 20 }}>{cat.icon}</span>
            <span style={{
              fontSize: 13, fontWeight: 600,
              color: catActiva === cat.key ? cat.color : 'rgba(255,255,255,0.5)',
            }}>
              {cat.nombre}
            </span>
          </button>
        ))}
      </div>

      {/* Título categoría activa */}
      <h3 style={{
        fontSize: 13, fontWeight: 600,
        color: catInfo?.color || 'rgba(255,255,255,0.4)',
        letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14,
      }}>
        {catInfo?.icon} {catInfo?.nombre} — {consejosActivos.length} consejos
      </h3>

      {/* Lista de consejos */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {consejosActivos.map((consejo, i) => {
          const abierto = expandido === i
          return (
            <div
              key={i}
              onClick={() => setExpandido(abierto ? null : i)}
              style={{
                ...glass, borderRadius: 18, overflow: 'hidden',
                cursor: 'pointer',
                border: abierto ? `1px solid ${catInfo?.color}40` : '1px solid rgba(255,255,255,0.1)',
                background: abierto ? `${catInfo?.color}08` : 'rgba(255,255,255,0.05)',
                transition: 'all 0.2s ease',
                animation: `fadeUp 0.3s ${i * 0.06}s ease both`,
              }}
            >
              {/* Header del consejo */}
              <div style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{
                  width: 40, height: 40, borderRadius: 12, flexShrink: 0,
                  background: abierto ? `${catInfo?.color}20` : 'rgba(255,255,255,0.07)',
                  border: `1px solid ${abierto ? catInfo?.color + '40' : 'rgba(255,255,255,0.1)'}`,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 18, transition: 'all 0.2s ease',
                }}>
                  {consejo.icon}
                </div>
                <p style={{
                  flex: 1, margin: 0, fontSize: 14, fontWeight: 700,
                  color: abierto ? catInfo?.color : '#ffffff',
                  transition: 'color 0.2s ease',
                }}>
                  {consejo.titulo}
                </p>
                <span style={{
                  fontSize: 12, color: 'rgba(255,255,255,0.3)',
                  transform: abierto ? 'rotate(180deg)' : 'rotate(0deg)',
                  transition: 'transform 0.3s ease',
                  display: 'inline-block',
                }}>▼</span>
              </div>

              {/* Contenido expandido */}
              {abierto && (
                <div style={{
                  padding: '0 18px 18px',
                  borderTop: `1px solid ${catInfo?.color}20`,
                  paddingTop: 14,
                }}>
                  <p style={{
                    margin: 0, fontSize: 13,
                    color: 'rgba(255,255,255,0.65)',
                    lineHeight: 1.7,
                  }}>
                    {consejo.texto}
                  </p>
                </div>
              )}
            </div>
          )
        })}
      </div>

    </div>
  )
}