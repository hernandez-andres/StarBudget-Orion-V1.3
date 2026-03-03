import { useState, useEffect } from 'react'
import { AppProvider, useApp } from './context/AppContext.jsx'
import StarBackground from './components/StarBackground.jsx'
import Breadcrumbs from './components/Breadcrumbs.jsx'
import Splash from './screens/Splash.jsx'
import Welcome from './screens/Welcome.jsx'
import Register from './screens/Register.jsx'
import Login from './screens/Login.jsx'
import Dashboard from './screens/Dashboard.jsx'
import Movimientos from './screens/Movimientos.jsx'
import Metas from './screens/Metas.jsx'
import Reportes from './screens/Reportes.jsx'
import Compras from './screens/Compras.jsx'
import Logros from './screens/Logros.jsx'
import Academia from './screens/Academia.jsx'
import Configuraciones from './screens/Configuraciones.jsx'
import OrionButton from './components/OrionButton.jsx'

const screens = [
  {
    name: 'Dashboard',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} width="20" height="20">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
    )
  },
  {
    name: 'Movimientos',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} width="20" height="20">
        <path d="M7 16V4m0 0L3 8m4-4l4 4" />
        <path d="M17 8v12m0 0l4-4m-4 4l-4-4" />
      </svg>
    )
  },
  {
    name: 'Metas',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} width="20" height="20">
        <circle cx="12" cy="12" r="9" />
        <circle cx="12" cy="12" r="4" />
        <line x1="12" y1="2" x2="12" y2="5" />
        <line x1="12" y1="19" x2="12" y2="22" />
        <line x1="2" y1="12" x2="5" y2="12" />
        <line x1="19" y1="12" x2="22" y2="12" />
      </svg>
    )
  },
  {
    name: 'Logros',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} width="20" height="20">
        <path d="M12 15c3.31 0 6-2.69 6-6V4H6v5c0 3.31 2.69 6 6 6z" />
        <path d="M8.21 15.89A7 7 0 0112 17a7 7 0 013.79-1.11" />
        <line x1="12" y1="17" x2="12" y2="21" />
        <line x1="8" y1="21" x2="16" y2="21" />
      </svg>
    )
  },
  {
    name: 'Academia',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} width="20" height="20">
        <path d="M12 2L2 7l10 5 10-5-10-5z" />
        <path d="M2 17l10 5 10-5" />
        <path d="M2 12l10 5 10-5" />
      </svg>
    )
  },
  {
    name: 'Reportes',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} width="20" height="20">
        <path d="M18 20V10M12 20V4M6 20v-6" />
      </svg>
    )
  },
  {
    name: 'Compras',
    icon: (active) => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={active ? 2.5 : 1.8} width="20" height="20">
        <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
        <line x1="3" y1="6" x2="21" y2="6" />
        <path d="M16 10a4 4 0 01-8 0" />
      </svg>
    )
  },
]

function StaticBackground() {
  const STARS = Array.from({ length: 60 }, (_, i) => ({
    x: (i * 17.3) % 100,
    y: (i * 13.7) % 100,
    size: 1 + (i % 3),
    delay: (i * 0.3) % 5,
    duration: 2 + (i % 4),
  }))
  return (
    <div style={{
      position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 390, height: '100dvh',
      zIndex: 0, pointerEvents: 'none', overflow: 'hidden',
      background: 'linear-gradient(160deg, #0a0a1a 0%, #0d1117 50%, #0a0f1a 100%)',
    }}>
      <style>{`
        @keyframes twinkleStatic {
          0%, 100% { opacity: 0.1; }
          50% { opacity: 0.8; }
        }
      `}</style>
      {STARS.map((s, i) => (
        <div key={i} style={{
          position: 'absolute',
          left: `${s.x}%`, top: `${s.y}%`,
          width: s.size, height: s.size,
          borderRadius: '50%', background: '#ffffff',
          animation: `twinkleStatic ${s.duration}s ${s.delay}s ease-in-out infinite`,
        }} />
      ))}
    </div>
  )
}

function PinGuard({ usuario, onUnlock }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const [shake, setShake] = useState(false)

  const handleDigit = (d) => {
    if (pin.length >= 4) return
    const newPin = pin + d
    setPin(newPin)
    if (newPin.length === 4) {
      setTimeout(() => {
        if (newPin === usuario.pin) {
          onUnlock()
        } else {
          setShake(true)
          setError(true)
          setPin('')
          setTimeout(() => { setShake(false); setError(false) }, 600)
        }
      }, 200)
    }
  }

  const handleDelete = () => setPin(prev => prev.slice(0, -1))

  return (
    <div style={{
      position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
      width: '100%', maxWidth: 390, height: '100dvh',
      zIndex: 50, display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      padding: '0 40px',
    }}>
      <style>{`
        @keyframes pinShake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-10px); }
          40% { transform: translateX(10px); }
          60% { transform: translateX(-6px); }
          80% { transform: translateX(6px); }
        }
        @keyframes pinFadeIn {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>

      <div style={{
        textAlign: 'center', marginBottom: 40,
        animation: 'pinFadeIn 0.4s ease forwards',
      }}>
        <div style={{
          fontSize: 64, marginBottom: 12,
          filter: 'drop-shadow(0 0 20px rgba(78,205,196,0.4))',
        }}>
          {usuario.avatar}
        </div>
        <p style={{ fontSize: 22, fontWeight: 700, color: '#ffffff', margin: '0 0 4px' }}>
          {usuario.nombre}
        </p>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', margin: 0 }}>
          Ingresa tu PIN para continuar
        </p>
      </div>

      <div style={{
        display: 'flex', gap: 16, marginBottom: 40,
        animation: shake ? 'pinShake 0.5s ease' : 'none',
      }}>
        {[0, 1, 2, 3].map(i => (
          <div key={i} style={{
            width: 16, height: 16, borderRadius: '50%',
            background: i < pin.length ? (error ? '#FF6B6B' : '#4ECDC4') : 'rgba(255,255,255,0.2)',
            border: `2px solid ${i < pin.length ? (error ? '#FF6B6B' : '#4ECDC4') : 'rgba(255,255,255,0.3)'}`,
            transition: 'all 0.15s ease',
            boxShadow: i < pin.length ? `0 0 10px ${error ? 'rgba(255,107,107,0.6)' : 'rgba(78,205,196,0.6)'}` : 'none',
          }} />
        ))}
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)',
        gap: 12, width: '100%', maxWidth: 280,
        animation: 'pinFadeIn 0.4s 0.1s ease both',
      }}>
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '⌫'].map((d, i) => (
          <button key={i}
            onClick={() => d === '⌫' ? handleDelete() : d !== '' && handleDigit(String(d))}
            style={{
              height: 68, borderRadius: 18, fontSize: d === '⌫' ? 20 : 22,
              fontWeight: 600, cursor: d === '' ? 'default' : 'pointer',
              background: d === '' ? 'transparent' : d === '⌫' ? 'rgba(255,107,107,0.1)' : 'rgba(255,255,255,0.08)',
              border: d === '' ? 'none' : d === '⌫' ? '1px solid rgba(255,107,107,0.2)' : '1px solid rgba(255,255,255,0.1)',
              color: d === '⌫' ? '#FF6B6B' : '#ffffff',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.15s ease',
            }}
          >
            {d}
          </button>
        ))}
      </div>

      {error && (
        <p style={{
          marginTop: 20, fontSize: 13, color: '#FF6B6B',
          fontWeight: 600, animation: 'pinFadeIn 0.2s ease forwards',
        }}>
          PIN incorrecto, intenta de nuevo
        </p>
      )}
    </div>
  )
}

function AppShell({ usuarioActivo, onLogout, onUpdateUsuario }) {
  const [screen, setScreen] = useState('Dashboard')
  const [showConfig, setShowConfig] = useState(false)
  const { darkMode } = useApp()

  // Toggle body class for light/dark theme
  useEffect(() => {
    if (darkMode) {
      document.body.classList.remove('light-mode')
    } else {
      document.body.classList.add('light-mode')
    }
    return () => document.body.classList.remove('light-mode')
  }, [darkMode])

  const renderScreen = () => {
    const breadcrumbNav = screen !== 'Dashboard' ? <Breadcrumbs current={screen} onNavigate={setScreen} /> : null
    
    switch (screen) {
      case 'Dashboard': return <Dashboard onOpenConfig={() => setShowConfig(true)} usuario={usuarioActivo} />
      case 'Movimientos': return <>
        <div style={{ padding: '0 20px' }}>
          {breadcrumbNav}
        </div>
        <Movimientos />
      </>
      case 'Metas': return <>
        <div style={{ padding: '0 20px' }}>
          {breadcrumbNav}
        </div>
        <Metas />
      </>
      case 'Logros': return <>
        <div style={{ padding: '0 20px' }}>
          {breadcrumbNav}
        </div>
        <Logros usuario={usuarioActivo} />
      </>
      case 'Academia': return <>
        <div style={{ padding: '0 20px' }}>
          {breadcrumbNav}
        </div>
        <Academia />
      </>
      case 'Reportes': return <>
        <div style={{ padding: '0 20px' }}>
          {breadcrumbNav}
        </div>
        <Reportes />
      </>
      case 'Compras': return <>
        <div style={{ padding: '0 20px' }}>
          {breadcrumbNav}
        </div>
        <Compras />
      </>
    }
  }

  return (
    <>
      <StarBackground />

      {showConfig && (
        <div onClick={() => setShowConfig(false)} style={{
          position: 'fixed', top: 0, left: 0,
          width: '100%', height: '100dvh',
          background: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          zIndex: 99,
        }} />
      )}

      {showConfig && (
        <div style={{
          position: 'fixed', top: 0, left: '50%', transform: 'translateX(-50%)',
          width: '100%', maxWidth: 390, height: '100dvh',
          zIndex: 100, overflowY: 'auto',
        }}>
          <Configuraciones
            onClose={() => setShowConfig(false)}
            onLogout={onLogout}
            usuario={usuarioActivo}
            onUpdateUsuario={onUpdateUsuario}
          />
        </div>
      )}

      {/* Contenido principal con safe area */}
      <div style={{
        position: 'relative', zIndex: 1,
        maxWidth: 390, margin: '0 auto', minHeight: '100dvh',
        paddingTop: 'env(safe-area-inset-top)',
        filter: showConfig ? 'blur(4px)' : 'none',
        transition: 'filter 0.3s ease',
        pointerEvents: showConfig ? 'none' : 'auto',
      }}>
        <div style={{ paddingBottom: 100 }}>{renderScreen()}</div>

        {/* Navbar con safe area bottom */}
        <div style={{
          position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
          width: '100%', maxWidth: 390,
          padding: '12px 16px calc(28px + env(safe-area-inset-bottom))',
          background: 'transparent', zIndex: 10,
        }}>
          <div style={{
            display: 'flex', justifyContent: 'space-around', alignItems: 'center',
            background: 'rgba(255,255,255,0.08)',
            backdropFilter: 'blur(30px) saturate(180%)',
            WebkitBackdropFilter: 'blur(30px) saturate(180%)',
            borderRadius: 30,
            border: '1px solid rgba(255,255,255,0.15)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.2)',
            padding: '8px 4px',
          }}>
            {screens.map((s) => {
              const active = screen === s.name
              return (
                <button key={s.name} onClick={() => setScreen(s.name)} style={{
                  background: active ? 'rgba(255,255,255,0.15)' : 'transparent',
                  border: 'none', cursor: 'pointer',
                  color: active ? '#ffffff' : 'rgba(255,255,255,0.35)',
                  padding: '9px 8px', borderRadius: 18,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: active ? '0 2px 8px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.2)' : 'none',
                  transition: 'all 0.2s ease',
                }}>
                  {s.icon(active)}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Orión — botón flotante */}
      <OrionButton />
    </>
  )
}

export default function App() {
  const [appPhase, setAppPhase] = useState('splash')
  const [usuarios, setUsuarios] = useState([])
  const [usuarioActivo, setUsuarioActivo] = useState(null)
  const [pinVerificado, setPinVerificado] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('starbudget_usuarios')
    if (saved) setUsuarios(JSON.parse(saved))
  }, [])

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden === false && usuarioActivo && appPhase === 'app') {
        setPinVerificado(false)
      }
    }
    document.addEventListener('visibilitychange', handleVisibilityChange)
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange)
  }, [usuarioActivo, appPhase])

  const handleRegister = (nuevoUsuario) => {
    const updated = [...usuarios, nuevoUsuario]
    setUsuarios(updated)
    localStorage.setItem('starbudget_usuarios', JSON.stringify(updated))
    setUsuarioActivo(nuevoUsuario)
    setPinVerificado(true)
    setAppPhase('app')
  }

  const handleLogin = (usuario) => {
    setUsuarioActivo(usuario)
    setPinVerificado(true)
    setAppPhase('app')
  }

  const handleLogout = () => {
    setUsuarioActivo(null)
    setPinVerificado(false)
    setAppPhase('splash')
  }

  const handleUpdateUsuario = (datosActualizados) => {
    const updated = usuarios.map(u =>
      u.nombre === usuarioActivo.nombre ? { ...u, ...datosActualizados } : u
    )
    setUsuarios(updated)
    setUsuarioActivo(prev => ({ ...prev, ...datosActualizados }))
    localStorage.setItem('starbudget_usuarios', JSON.stringify(updated))
  }

  if (appPhase === 'splash') return (
    <><StaticBackground /><Splash onFinish={() => setAppPhase('welcome')} /></>
  )

  if (appPhase === 'welcome') return (
    <><StaticBackground />
      <Welcome
        usuarios={usuarios}
        onLogin={(u) => u ? handleLogin(u) : setAppPhase('login')}
        onRegister={() => setAppPhase('register')}
      />
    </>
  )

  if (appPhase === 'register') return (
    <><StaticBackground /><Register onRegister={handleRegister} onBack={() => setAppPhase('welcome')} /></>
  )

  if (appPhase === 'login') return (
    <><StaticBackground /><Login usuarios={usuarios} onLogin={handleLogin} onBack={() => setAppPhase('welcome')} /></>
  )

  if (appPhase === 'app' && usuarioActivo && !pinVerificado) return (
    <><StaticBackground /><PinGuard usuario={usuarioActivo} onUnlock={() => setPinVerificado(true)} /></>
  )

  return (
    <AppProvider key={usuarioActivo?.nombre} userId={usuarioActivo?.nombre}>
      <AppShell
        usuarioActivo={usuarioActivo}
        onLogout={handleLogout}
        onUpdateUsuario={handleUpdateUsuario}
      />
    </AppProvider>
  )
}