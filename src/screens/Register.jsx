import { useState } from 'react'
import logo from '../assets/StarBudget-logo.png'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

const avatares = [
  '😊', '😎', '🤩', '🥳', '🤓', '😇',
  '🦁', '🐯', '🦊', '🐺', '🐻', '🐼',
  '🚀', '⭐', '🌙', '🔥', '💎', '👑',
]

export default function Register({ onRegister, onBack }) {
  const [step, setStep] = useState(1)
  const [nombre, setNombre] = useState('')
  const [avatar, setAvatar] = useState('😊')
  const [pin, setPin] = useState('')
  const [pinConfirm, setPinConfirm] = useState('')
  const [error, setError] = useState('')

  const handleNextStep = () => {
    if (!nombre.trim()) {
      setError('Por favor ingresa tu nombre')
      return
    }
    setError('')
    setStep(2)
  }

  const handleRegister = () => {
    if (pin.length !== 4) {
      setError('El PIN debe tener 4 dígitos')
      return
    }
    if (pin !== pinConfirm) {
      setError('Los PINs no coinciden')
      return
    }
    setError('')
    onRegister({ nombre: nombre.trim(), avatar, pin })
  }

  const handlePinInput = (digit, isPrimary) => {
    if (isPrimary) {
      if (pin.length < 4) setPin(prev => prev + digit)
    } else {
      if (pinConfirm.length < 4) setPinConfirm(prev => prev + digit)
    }
  }

  const handlePinDelete = (isPrimary) => {
    if (isPrimary) setPin(prev => prev.slice(0, -1))
    else setPinConfirm(prev => prev.slice(0, -1))
  }

  return (
    <div style={{
      position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 390, height: '100vh',
      height: '-webkit-fill-available',
      overflowY: 'auto', zIndex: 10,
      padding: '0 24px 40px',
      // ── Fix notch iPhone ──
      paddingTop: 'env(safe-area-inset-top)',
      boxSizing: 'border-box',
    }}>

      <style>{`
        @keyframes fadeUp {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-8px); }
          75% { transform: translateX(8px); }
        }
      `}</style>

      {/* Header */}
      <div style={{
        paddingTop: 24, marginBottom: 28,
        display: 'flex', alignItems: 'center', gap: 14,
      }}>
        <button onClick={onBack} style={{
          ...glass, border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 12, width: 40, height: 40,
          fontSize: 18, cursor: 'pointer', color: '#fff',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>←</button>
        <div>
          <p style={{
            fontSize: 12, color: 'rgba(255,255,255,0.4)',
            margin: 0, letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>
            Paso {step} de 2
          </p>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: '#ffffff', margin: 0 }}>
            {step === 1 ? 'Tu perfil' : 'Crea tu PIN'}
          </h1>
        </div>
      </div>

      {/* Indicador de pasos */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 32 }}>
        {[1, 2].map(s => (
          <div key={s} style={{
            flex: 1, height: 4, borderRadius: 99,
            background: step >= s ? '#4ECDC4' : 'rgba(255,255,255,0.1)',
            transition: 'background 0.3s ease',
          }} />
        ))}
      </div>

      {step === 1 && (
        <div style={{ animation: 'fadeUp 0.4s ease forwards' }}>

          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Elige tu avatar
          </p>
          <div style={{ ...glass, borderRadius: 20, padding: '20px', marginBottom: 24 }}>
            <div style={{ textAlign: 'center', marginBottom: 16 }}>
              <span style={{ fontSize: 56 }}>{avatar}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 8 }}>
              {avatares.map(a => (
                <div
                  key={a}
                  onClick={() => setAvatar(a)}
                  style={{
                    fontSize: 24, textAlign: 'center', padding: '8px 0',
                    borderRadius: 12, cursor: 'pointer',
                    background: avatar === a ? 'rgba(78,205,196,0.2)' : 'transparent',
                    border: avatar === a ? '1px solid rgba(78,205,196,0.4)' : '1px solid transparent',
                    transition: 'all 0.2s ease',
                  }}
                >
                  {a}
                </div>
              ))}
            </div>
          </div>

          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Tu nombre
          </p>
          <input
            placeholder='¿Cómo te llamas?'
            value={nombre}
            onChange={e => setNombre(e.target.value)}
            maxLength={20}
            style={{
              width: '100%', border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.07)', color: '#fff',
              borderRadius: 16, padding: '16px 18px', fontSize: 16,
              outline: 'none', boxSizing: 'border-box', marginBottom: 8,
            }}
          />

          {error && (
            <p style={{ color: '#FF6B6B', fontSize: 13, marginBottom: 16, animation: 'shake 0.3s ease' }}>
              {error}
            </p>
          )}

          <button onClick={handleNextStep} style={{
            width: '100%', padding: '16px', marginTop: 16,
            background: 'linear-gradient(135deg, rgba(78,205,196,0.3), rgba(78,205,196,0.1))',
            border: '1px solid rgba(78,205,196,0.4)',
            borderRadius: 18, color: '#4ECDC4',
            fontSize: 15, fontWeight: 700, cursor: 'pointer',
          }}>
            Continuar →
          </button>
        </div>
      )}

      {step === 2 && (
        <div style={{ animation: 'fadeUp 0.4s ease forwards' }}>

          <div style={{
            ...glass, borderRadius: 20, padding: '20px',
            marginBottom: 28, display: 'flex', alignItems: 'center', gap: 14,
          }}>
            <span style={{ fontSize: 40 }}>{avatar}</span>
            <div>
              <p style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#ffffff' }}>{nombre}</p>
              <p style={{ margin: 0, fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>Tu nuevo perfil</p>
            </div>
          </div>

          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Crea tu PIN de 4 dígitos
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24 }}>
            {[0, 1, 2, 3].map(i => (
              <div key={i} style={{
                width: 52, height: 52, borderRadius: 14,
                background: pin.length > i ? 'rgba(78,205,196,0.3)' : 'rgba(255,255,255,0.07)',
                border: pin.length > i ? '1px solid rgba(78,205,196,0.5)' : '1px solid rgba(255,255,255,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, color: '#4ECDC4', transition: 'all 0.2s ease',
              }}>
                {pin.length > i ? '●' : ''}
              </div>
            ))}
          </div>

          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 14 }}>
            Confirma tu PIN
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginBottom: 24 }}>
            {[0, 1, 2, 3].map(i => (
              <div key={i} style={{
                width: 52, height: 52, borderRadius: 14,
                background: pinConfirm.length > i ? 'rgba(255,211,61,0.3)' : 'rgba(255,255,255,0.07)',
                border: pinConfirm.length > i ? '1px solid rgba(255,211,61,0.5)' : '1px solid rgba(255,255,255,0.12)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 24, color: '#FFD93D', transition: 'all 0.2s ease',
              }}>
                {pinConfirm.length > i ? '●' : ''}
              </div>
            ))}
          </div>

          {error && (
            <p style={{ color: '#FF6B6B', fontSize: 13, marginBottom: 16, textAlign: 'center', animation: 'shake 0.3s ease' }}>
              {error}
            </p>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10, marginBottom: 16 }}>
            {[1,2,3,4,5,6,7,8,9,'',0,'⌫'].map((d, i) => (
              <button
                key={i}
                onClick={() => {
                  if (d === '') return
                  if (d === '⌫') {
                    if (pinConfirm.length > 0) handlePinDelete(false)
                    else handlePinDelete(true)
                  } else {
                    if (pin.length < 4) handlePinInput(String(d), true)
                    else handlePinInput(String(d), false)
                  }
                }}
                style={{
                  padding: '16px', borderRadius: 14, fontSize: 18, fontWeight: 600,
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

          <button onClick={handleRegister} style={{
            width: '100%', padding: '16px',
            background: pin.length === 4 && pinConfirm.length === 4
              ? 'linear-gradient(135deg, rgba(78,205,196,0.3), rgba(78,205,196,0.1))'
              : 'rgba(255,255,255,0.05)',
            border: pin.length === 4 && pinConfirm.length === 4
              ? '1px solid rgba(78,205,196,0.4)'
              : '1px solid rgba(255,255,255,0.08)',
            borderRadius: 18,
            color: pin.length === 4 && pinConfirm.length === 4 ? '#4ECDC4' : 'rgba(255,255,255,0.3)',
            fontSize: 15, fontWeight: 700, cursor: 'pointer',
            transition: 'all 0.3s ease',
          }}>
            Crear cuenta ✨
          </button>
        </div>
      )}

    </div>
  )
}