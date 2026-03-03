import { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import OrionAvatar from './OrionAvatar.jsx'
import Orion from '../screens/Orion.jsx'

export default function OrionButton() {
  const { orionRequest } = useApp()
  const [abierto, setAbierto] = useState(false)
  const [pulse, setPulse] = useState(true)
  const [bubble, setBubble] = useState(null)

  useEffect(() => {
    // Si la burbuja está visible y no se abre el chat, se desvanece en 6s
    if (bubble && !abierto) {
      const timer = setTimeout(() => setBubble(null), 6000)
      return () => clearTimeout(timer)
    }
  }, [bubble, abierto])

  const handleOpen = () => {
    setAbierto(true)
    setPulse(false)
    setBubble(null)
  }

  return (
    <>
      <style>{`
        @keyframes orionPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(78,205,196,0.4), 0 4px 20px rgba(0,0,0,0.4); }
          50% { box-shadow: 0 0 0 10px rgba(78,205,196,0), 0 4px 20px rgba(0,0,0,0.4); }
        }
        @keyframes orionFloat {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-4px); }
        }
        @keyframes orionSlideIn {
          0% { opacity: 0; transform: translateY(100%); }
          100% { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      {/* Burbuja y Botón flotante */}
      {!abierto && (
        <div style={{
          position: 'fixed',
          bottom: 140,
          right: 16,
          zIndex: 50,
          display: 'flex', flexDirection: 'column',
          alignItems: 'flex-end', gap: 12
        }}>
          {/* Burbuja de pensamiento (render condicional) */}
          {bubble && (
            <div
              onClick={handleOpen}
              style={{
                maxWidth: 240,
                background: 'rgba(255, 255, 255, 0.08)',
                backdropFilter: 'blur(16px) saturate(180%)',
                WebkitBackdropFilter: 'blur(16px) saturate(180%)',
                border: '1px solid rgba(255, 255, 255, 0.2)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.3)',
                borderRadius: '24px 24px 4px 24px',
                padding: '14px 18px',
                cursor: 'pointer',
                animation: 'orionSlideIn 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards',
                transformOrigin: 'bottom right',
              }}
            >
              <p style={{
                margin: 0, fontSize: 13, lineHeight: 1.5,
                color: '#fff', textAlign: 'justify',
              }}>
                {bubble.texto.replace(/\[ACCION:.*?\]/g, '')}
              </p>
              <p style={{ margin: '6px 0 0', fontSize: 10, color: 'rgba(255,255,255,0.4)', textAlign: 'right' }}>
                Toca para abrir
              </p>
            </div>
          )}

          {/* Avatar / Botón */}
          <div
            onClick={handleOpen}
            style={{
              width: 58, height: 58,
              borderRadius: '50%',
              background: 'rgba(10,10,30,0.95)',
              border: '2px solid rgba(78,205,196,0.5)',
              cursor: 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: `${pulse && !bubble ? 'orionPulse 2s ease-in-out infinite, ' : ''}orionFloat 3s ease-in-out infinite`,
              backdropFilter: 'blur(20px)',
            }}
          >
            <OrionAvatar size={44} mood={bubble ? bubble.mood : 'sarcastic'} animated={true} />
            {bubble && (
              <div style={{
                position: 'absolute', top: 0, right: 0,
                width: 14, height: 14, borderRadius: '50%',
                background: '#FF6B6B', border: '2px solid #08081a',
                animation: 'pop 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards'
              }}>
                <style>{`@keyframes pop { 0% { transform: scale(0); } 100% { transform: scale(1); } }`}</style>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Pantalla de chat */}
      <div style={{
        position: 'fixed',
        top: 0, left: 0, right: 0, bottom: 0,
        zIndex: 200,
        opacity: abierto ? 1 : 0,
        pointerEvents: abierto ? 'auto' : 'none',
        transition: 'opacity 0.35s cubic-bezier(0.32, 0.72, 0, 1)',
      }}>
        {/* Botón cerrar */}
        <button
          onClick={() => setAbierto(false)}
          style={{
            position: 'absolute',
            top: 'calc(20px + env(safe-area-inset-top))',
            right: 20,
            width: 36, height: 36, borderRadius: '50%',
            background: 'rgba(255,107,107,0.15)',
            border: '1px solid rgba(255,107,107,0.3)',
            color: '#FF6B6B', fontSize: 18,
            cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 201,
          }}
        >
          ✕
        </button>
        <Orion
          visible={abierto}
          onClose={() => setAbierto(false)}
          onBackgroundMessage={setBubble}
        />
      </div>
    </>
  )
}