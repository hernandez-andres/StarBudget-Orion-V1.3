import { useState, useEffect } from 'react'
import logo from '../assets/StarBudget-logo.png'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

export default function Welcome({ usuarios, onLogin, onRegister }) {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    setTimeout(() => setVisible(true), 100)
  }, [])

  const isFirstTime = usuarios.length === 0

  return (
    <div style={{
      position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 390, height: '100vh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '0 28px', zIndex: 10,
      opacity: visible ? 1 : 0,
      transition: 'opacity 0.5s ease',
    }}>

      <style>{`
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(78,205,196,0.4); }
          50% { box-shadow: 0 0 0 12px rgba(78,205,196,0); }
        }
      `}</style>

      {/* Logo */}
      <div style={{
        animation: 'fadeUp 0.6s ease forwards',
        marginBottom: 16,
      }}>
        <img
          src={logo}
          alt='StarBudget'
          style={{
            width: 120, height: 120,
            objectFit: 'contain',
            filter: 'drop-shadow(0 0 16px rgba(78,205,196,0.4))',
          }}
        />
      </div>

      {/* Título */}
      <div style={{ textAlign: 'center', marginBottom: 8, animation: 'fadeUp 0.6s 0.1s ease both' }}>
        <h1 style={{
          fontSize: 32, fontWeight: 800, color: '#ffffff', margin: 0,
          background: 'linear-gradient(90deg, #4ECDC4, #FFD93D)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          StarBudget
        </h1>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', margin: '6px 0 0', letterSpacing: '0.15em', textTransform: 'uppercase' }}>
          Tu universo financiero
        </p>
      </div>

      {/* Mensaje primera vez */}
      {isFirstTime && (
        <div style={{
          ...glass, borderRadius: 18, padding: '16px 20px',
          marginBottom: 32, marginTop: 16, textAlign: 'center',
          animation: 'fadeUp 0.6s 0.2s ease both',
          border: '1px solid rgba(78,205,196,0.25)',
        }}>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.7)', margin: 0, lineHeight: 1.6 }}>
            👨‍👩‍👧‍👦 StarBudget soporta <span style={{ color: '#4ECDC4', fontWeight: 700 }}>múltiples cuentas</span> — crea perfiles para ti y tu familia, cada uno con sus propios datos y PIN de seguridad.
          </p>
        </div>
      )}

      {/* Usuarios existentes */}
      {!isFirstTime && (
        <div style={{
          width: '100%', marginBottom: 28, marginTop: 20,
          animation: 'fadeUp 0.6s 0.2s ease both',
        }}>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14, textAlign: 'center' }}>
            ¿Quién eres?
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
            {usuarios.map((u, i) => (
              <div
                key={i}
                onClick={() => onLogin(u)}
                style={{
                  ...glass, borderRadius: 20, padding: '16px 20px',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                  cursor: 'pointer', minWidth: 90,
                  border: '1px solid rgba(78,205,196,0.2)',
                  transition: 'all 0.2s ease',
                  animation: `pulse 2s ${i * 0.3}s ease infinite`,
                }}
              >
                <span style={{ fontSize: 36 }}>{u.avatar}</span>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#ffffff' }}>{u.nombre}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Botones */}
      <div style={{
        width: '100%', display: 'flex', flexDirection: 'column', gap: 12,
        animation: 'fadeUp 0.6s 0.3s ease both',
      }}>
        <button onClick={onRegister} style={{
          width: '100%', padding: '16px',
          background: 'linear-gradient(135deg, rgba(78,205,196,0.3), rgba(78,205,196,0.1))',
          border: '1px solid rgba(78,205,196,0.4)',
          borderRadius: 18, color: '#4ECDC4',
          fontSize: 15, fontWeight: 700, cursor: 'pointer',
          letterSpacing: '0.05em',
          boxShadow: '0 4px 20px rgba(78,205,196,0.15)',
        }}>
          + Crear nueva cuenta
        </button>

        {!isFirstTime && (
          <button onClick={() => onLogin(null)} style={{
            width: '100%', padding: '16px',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 18, color: 'rgba(255,255,255,0.6)',
            fontSize: 15, fontWeight: 600, cursor: 'pointer',
          }}>
            Iniciar sesión
          </button>
        )}
      </div>

      {/* Versión */}
      <p style={{
        position: 'absolute', bottom: 32,
        fontSize: 11, color: 'rgba(255,255,255,0.2)',
        letterSpacing: '0.1em',
      }}>
        StarBudget v2.0
      </p>

    </div>
  )
}