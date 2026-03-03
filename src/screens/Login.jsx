import { useState } from 'react'
import logo from '../assets/StarBudget-logo.png'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

export default function Login({ usuarios, onLogin, onBack }) {
  const [usuarioSeleccionado, setUsuarioSeleccionado] = useState(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const [shake, setShake] = useState(false)

  const handleSelectUsuario = (u) => {
    setUsuarioSeleccionado(u)
    setPin('')
    setError('')
  }

  const handlePinInput = (digit) => {
    if (pin.length >= 4) return
    const newPin = pin + digit
    setPin(newPin)

    if (newPin.length === 4) {
      setTimeout(() => {
        if (newPin === usuarioSeleccionado.pin) {
          onLogin(usuarioSeleccionado)
        } else {
          setShake(true)
          setError('PIN incorrecto, intenta de nuevo')
          setPin('')
          setTimeout(() => setShake(false), 500)
        }
      }, 200)
    }
  }

  const handlePinDelete = () => {
    setPin(prev => prev.slice(0, -1))
    setError('')
  }

  return (
    <div style={{
      position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 390, height: '100vh',
      overflowY: 'auto', zIndex: 10, padding: '0 24px 40px',
      boxSizing: 'border-box',
    }}>

      <style>{`
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-10px); }
          40% { transform: translateX(10px); }
          60% { transform: translateX(-10px); }
          80% { transform: translateX(10px); }
        }
        @keyframes pinPop {
          0% { transform: scale(0.8); }
          50% { transform: scale(1.15); }
          100% { transform: scale(1); }
        }
      `}</style>

      {/* Header */}
      <div style={{ paddingTop: 24, marginBottom: 28, display: 'flex', alignItems: 'center', gap: 14 }}>
        <button
          onClick={usuarioSeleccionado ? () => { setUsuarioSeleccionado(null); setPin(''); setError('') } : onBack}
          style={{
            ...glass, border: '1px solid rgba(255,255,255,0.15)',
            borderRadius: 12, width: 40, height: 40,
            fontSize: 18, cursor: 'pointer', color: '#fff',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            flexShrink: 0,
          }}>←</button>
        <div>
          <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', margin: 0, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            Bienvenido de vuelta
          </p>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#ffffff', margin: 0 }}>
            {usuarioSeleccionado ? `Hola, ${usuarioSeleccionado.nombre}` : '¿Quién eres?'}
          </h1>
        </div>
      </div>

      {/* Selección de usuario */}
      {!usuarioSeleccionado && (
        <div style={{ animation: 'fadeUp 0.4s ease forwards' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {usuarios.map((u, i) => (
              <div
                key={i}
                onClick={() => handleSelectUsuario(u)}
                style={{
                  ...glass, borderRadius: 20, padding: '16px 20px',
                  display: 'flex', alignItems: 'center', gap: 16,
                  cursor: 'pointer', transition: 'all 0.2s ease',
                  border: '1px solid rgba(78,205,196,0.15)',
                  animation: `fadeUp 0.4s ${i * 0.08}s ease both`,
                }}
              >
                <span style={{ fontSize: 40 }}>{u.avatar}</span>
                <div style={{ flex: 1 }}>
                  <p style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#ffffff' }}>{u.nombre}</p>
                  <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Toca para ingresar</p>
                </div>
                <span style={{ color: 'rgba(255,255,255,0.3)', fontSize: 20 }}>→</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Ingreso de PIN */}
      {usuarioSeleccionado && (
        <div style={{ animation: 'fadeUp 0.4s ease forwards' }}>

          {/* Avatar grande */}
          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              ...glass, borderRadius: '50%',
              width: 90, height: 90, margin: '0 auto 12px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 48,
              border: '1px solid rgba(78,205,196,0.3)',
              boxShadow: '0 0 30px rgba(78,205,196,0.15)',
            }}>
              {usuarioSeleccionado.avatar}
            </div>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 13, margin: 0 }}>
              Ingresa tu PIN
            </p>
          </div>

          {/* Puntos del PIN */}
          <div style={{
            display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 32,
            animation: shake ? 'shake 0.5s ease' : 'none',
          }}>
            {[0, 1, 2, 3].map(i => (
              <div key={i} style={{
                width: 52, height: 52, borderRadius: 14,
                background: pin.length > i ? 'rgba(78,205,196,0.3)' : 'rgba(255,255,255,0.07)',
                border: pin.length > i ? '1px solid rgba(78,205,196,0.5)' : '1px solid rgba(255,255,255,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, color: '#4ECDC4',
                transition: 'all 0.2s ease',
                animation: pin.length === i + 1 ? 'pinPop 0.2s ease' : 'none',
              }}>
                {pin.length > i ? '●' : ''}
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <p style={{
              color: '#FF6B6B', fontSize: 13, textAlign: 'center',
              marginBottom: 16,
            }}>
              {error}
            </p>
          )}

          {/* Teclado numérico */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
            {[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map((d, i) => (
              <button
                key={i}
                onClick={() => {
                  if (d === '') return
                  if (d === '⌫') handlePinDelete()
                  else handlePinInput(String(d))
                }}
                style={{
                  padding: '18px', borderRadius: 14, fontSize: 20, fontWeight: 600,
                  background: d === '' ? 'transparent' : 'rgba(255,255,255,0.07)',
                  border: d === '' ? 'none' : '1px solid rgba(255,255,255,0.1)',
                  color: '#ffffff', cursor: d === '' ? 'default' : 'pointer',
                  transition: 'all 0.15s ease',
                }}
              >
                {d}
              </button>
            ))}
          </div>

        </div>
      )}

    </div>
  )
}