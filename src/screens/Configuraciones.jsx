import { useState } from 'react'
import { useApp, starColorOptions, monedaOptions, themeOptions } from '../context/AppContext.jsx'
import ExportCSV from '../components/ExportCSV.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

const AVATARES = ['😀', '😎', '🤩', '🥳', '🦊', '🐺', '🦁', '🐯', '🐻', '🦄', '🐼', '🐨', '🦋', '🌙', '⭐', '🚀', '💎', '🔥']
const COLORES_CAT = ['#4ECDC4', '#FFD93D', '#FF6B6B', '#C8C0E8', '#FF9F43', '#B7D5C8', '#FF6B9D', '#C0DCE8', '#E8D5B7', '#B7C8E8']
const CATEGORIAS_PROTEGIDAS = ['Vivienda', 'Alimentación', 'Transporte', 'Ocio', 'Salud', 'Educación', 'Servicios', 'Ahorros']

function Toggle({ value, onChange }) {
  return (
    <div onClick={() => onChange(!value)} style={{
      width: 44, height: 26, borderRadius: 99,
      background: value ? '#4ECDC4' : 'rgba(255,255,255,0.15)',
      position: 'relative', cursor: 'pointer',
      transition: 'background 0.3s ease',
      border: '1px solid rgba(255,255,255,0.2)',
      flexShrink: 0,
    }}>
      <div style={{
        position: 'absolute', top: 3, left: value ? 20 : 3,
        width: 18, height: 18, borderRadius: '50%',
        background: '#ffffff', transition: 'left 0.3s ease',
        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
      }} />
    </div>
  )
}

export default function Configuraciones({ onClose, onLogout, usuario, onUpdateUsuario }) {
  const { darkMode, setDarkMode, starColor, setStarColor, moneda, setMoneda, theme, setTheme, categories, addCategory, deleteCategory, syncBackup, lastSync } = useApp()

  const [monedaAbierta, setMonedaAbierta] = useState(false)
  const [temaAbierto, setTemaAbierto] = useState(false)
  const [editandoPerfil, setEditandoPerfil] = useState(false)
  const [nuevoNombre, setNuevoNombre] = useState(usuario?.nombre || '')
  const [nuevoAvatar, setNuevoAvatar] = useState(usuario?.avatar || '😀')
  const [guardado, setGuardado] = useState(false)
  const [mostrarExport, setMostrarExport] = useState(false)
  const [mostrarCategorias, setMostrarCategorias] = useState(false)
  const [nuevaCatNombre, setNuevaCatNombre] = useState('')
  const [nuevaCatIcon, setNuevaCatIcon] = useState('📦')
  const [nuevaCatColor, setNuevaCatColor] = useState('#4ECDC4')
  const [confirmDeleteCat, setConfirmDeleteCat] = useState(null)
  const [agregandoCat, setAgregandoCat] = useState(false)
  const [syncStatus, setSyncStatus] = useState(null)
  const [isSyncing, setIsSyncing] = useState(false)

  const handleGuardarPerfil = () => {
    if (!nuevoNombre.trim()) return
    onUpdateUsuario({ nombre: nuevoNombre.trim(), avatar: nuevoAvatar })
    setEditandoPerfil(false)
    setGuardado(true)
    setTimeout(() => setGuardado(false), 2500)
  }

  const handleSync = () => {
    setIsSyncing(true)
    setTimeout(() => {
      const result = syncBackup()
      setSyncStatus(result)
      setIsSyncing(false)
      setTimeout(() => setSyncStatus(null), 3000)
    }, 800)
  }

  const handleAgregarCategoria = () => {
    if (!nuevaCatNombre.trim()) return
    addCategory({
      name: nuevaCatNombre.trim(),
      icon: nuevaCatIcon,
      color: nuevaCatColor,
      budget: 0,
      personalizada: true,
    })
    setNuevaCatNombre('')
    setNuevaCatIcon('📦')
    setNuevaCatColor('#4ECDC4')
    setAgregandoCat(false)
  }

  const handleDeleteCat = (catName) => {
    if (confirmDeleteCat === catName) {
      deleteCategory(catName)
      setConfirmDeleteCat(null)
    } else {
      setConfirmDeleteCat(catName)
      setTimeout(() => setConfirmDeleteCat(null), 3000)
    }
  }

  const categoriasPersonalizadas = categories.filter(c => c.personalizada)

  return (
    <div style={{ padding: '0 20px 100px' }}>

      {/* Header */}
      <div style={{ paddingTop: 24, marginBottom: 32, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
            StarBudget
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>Configuraciones</h1>
        </div>
        <button onClick={onClose} style={{
          ...glass, border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: 12, width: 40, height: 40, fontSize: 18, cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: 20,
        }}>✕</button>
      </div>

      {/* Notificación guardado */}
      {guardado && (
        <div style={{
          background: 'rgba(78,205,196,0.15)', border: '1px solid rgba(78,205,196,0.3)',
          borderRadius: 14, padding: '12px 16px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 10,
        }}>
          <span style={{ fontSize: 16 }}>✅</span>
          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#4ECDC4' }}>
            Perfil actualizado correctamente
          </p>
        </div>
      )}

      {/* Perfil */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        Perfil
      </p>
      <div style={{ ...glass, borderRadius: 20, overflow: 'hidden', marginBottom: 24 }}>
        {!editandoPerfil ? (
          <div style={{ padding: '16px 18px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span style={{ fontSize: 36 }}>{usuario?.avatar}</span>
              <div>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 700, color: '#ffffff' }}>{usuario?.nombre}</p>
                <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>Toca editar para cambiar</p>
              </div>
            </div>
            <button onClick={() => { setEditandoPerfil(true); setNuevoNombre(usuario?.nombre || ''); setNuevoAvatar(usuario?.avatar || '😀') }}
              style={{
                background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 10, padding: '7px 14px', color: 'rgba(255,255,255,0.5)',
                fontSize: 12, cursor: 'pointer', fontWeight: 600,
              }}>Editar</button>
          </div>
        ) : (
          <div style={{ padding: '18px' }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10 }}>Ícono</p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 16 }}>
              {AVATARES.map(av => (
                <button key={av} onClick={() => setNuevoAvatar(av)} style={{
                  width: 40, height: 40, borderRadius: 10, fontSize: 22, cursor: 'pointer',
                  background: nuevoAvatar === av ? 'rgba(78,205,196,0.2)' : 'rgba(255,255,255,0.05)',
                  border: nuevoAvatar === av ? '2px solid #4ECDC4' : '2px solid rgba(255,255,255,0.08)',
                  transition: 'all 0.15s ease',
                }}>{av}</button>
              ))}
            </div>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8 }}>Nombre</p>
            <input
              value={nuevoNombre}
              onChange={e => setNuevoNombre(e.target.value)}
              placeholder='Tu nombre'
              style={{
                width: '100%', border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.07)', color: '#fff',
                borderRadius: 12, padding: '12px 14px', fontSize: 14,
                outline: 'none', marginBottom: 14, boxSizing: 'border-box',
              }}
            />
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={handleGuardarPerfil} style={{
                flex: 1, background: 'rgba(78,205,196,0.2)', border: '1px solid rgba(78,205,196,0.4)',
                borderRadius: 12, padding: '11px', color: '#4ECDC4',
                fontSize: 13, fontWeight: 700, cursor: 'pointer',
              }}>Guardar</button>
              <button onClick={() => setEditandoPerfil(false)} style={{
                flex: 1, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                borderRadius: 12, padding: '11px', color: 'rgba(255,255,255,0.4)',
                fontSize: 13, cursor: 'pointer',
              }}>Cancelar</button>
            </div>
          </div>
        )}
      </div>

      {/* Apariencia */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        Apariencia
      </p>
      <div style={{ ...glass, borderRadius: 20, overflow: 'hidden', marginBottom: 24 }}>
        <div style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 18 }}>🌙</span>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>Modo oscuro</p>
          </div>
          <Toggle value={darkMode} onChange={setDarkMode} />
        </div>
        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />
        <div style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
            <span style={{ fontSize: 18 }}>⭐</span>
            <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>Color de estrellas</p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {starColorOptions.map(option => (
              <div key={option.value} onClick={() => setStarColor(option.value)}
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 5, cursor: 'pointer' }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: option.value === 'random'
                    ? 'conic-gradient(#FFD93D, #4ECDC4, #C8C0E8, #FF6B9D, #FF6B6B, #ffffff, #FFD93D)'
                    : option.value,
                  border: starColor === option.value ? '3px solid #ffffff' : '3px solid rgba(255,255,255,0.1)',
                  transition: 'border 0.2s ease',
                  boxShadow: starColor === option.value ? '0 0 10px rgba(255,255,255,0.3)' : 'none',
                }} />
                <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.4)', textAlign: 'center' }}>
                  {option.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tema */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        Tema visual
      </p>
      <div style={{ ...glass, borderRadius: 20, overflow: 'hidden', marginBottom: 24 }}>
        <div onClick={() => setTemaAbierto(!temaAbierto)} style={{
          padding: '16px 18px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 18 }}>🎨</span>
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>
                {themeOptions.find(t => t.value === theme)?.name || 'Default'}
              </p>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                Personaliza los colores de la app
              </p>
            </div>
          </div>
          <span style={{
            fontSize: 11, color: 'rgba(255,255,255,0.3)',
            transform: temaAbierto ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease', display: 'inline-block',
          }}>▼</span>
        </div>
        {temaAbierto && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '14px 18px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {themeOptions.map(t => (
              <button key={t.value} onClick={() => { setTheme(t.value); setTemaAbierto(false) }} style={{
                padding: '12px', borderRadius: 14, cursor: 'pointer',
                background: theme === t.value ? `${t.colors.primary}22` : 'rgba(255,255,255,0.05)',
                border: theme === t.value ? `2px solid ${t.colors.primary}` : '1px solid rgba(255,255,255,0.08)',
                transition: 'all 0.2s ease',
                display: 'flex', flexDirection: 'column', gap: 8, alignItems: 'center'
              }}>
                <div style={{ display: 'flex', gap: 6, justifyContent: 'center' }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: t.colors.primary }} />
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: t.colors.accent }} />
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: t.colors.danger }} />
                </div>
                <p style={{ margin: 0, fontSize: 12, fontWeight: 600, color: theme === t.value ? t.colors.primary : 'rgba(255,255,255,0.5)' }}>
                  {t.name}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Sincronización */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        Datos
      </p>
      <div style={{ ...glass, borderRadius: 20, overflow: 'hidden', marginBottom: 24 }}>
        <div style={{ padding: '16px 18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
            <span style={{ fontSize: 18 }}>💾</span>
            <div style={{ flex: 1 }}>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>Sincronizar datos</p>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                {lastSync ? `Última: ${new Date(lastSync).toLocaleDateString('es-CL')}` : 'Nunca sincronizado'}
              </p>
            </div>
          </div>
          <button onClick={handleSync} disabled={isSyncing} style={{
            width: '100%',
            background: isSyncing ? 'rgba(78,205,196,0.1)' : 'rgba(78,205,196,0.2)',
            color: '#4ECDC4',
            border: '1px solid rgba(78,205,196,0.4)',
            borderRadius: 12, padding: 12, fontSize: 13, fontWeight: 600, cursor: isSyncing ? 'default' : 'pointer',
            transition: 'all 0.2s ease',
            opacity: isSyncing ? 0.7 : 1,
          }}>
            {isSyncing ? '⏳ Sincronizando...' : '🔄 Sincronizar ahora'}
          </button>
          {syncStatus && (
            <div style={{
              marginTop: 10,
              background: syncStatus.success ? 'rgba(78,205,196,0.1)' : 'rgba(255,107,107,0.1)',
              border: syncStatus.success ? '1px solid rgba(78,205,196,0.3)' : '1px solid rgba(255,107,107,0.3)',
              color: syncStatus.success ? '#4ECDC4' : '#FF6B6B',
              borderRadius: 10, padding: '9px 12px',
              fontSize: 12, fontWeight: 600, textAlign: 'center'
            }}>
              {syncStatus.success ? '✅ Datos sincronizados' : '❌ Error en sincronización'}
            </div>
          )}
        </div>
      </div>

      {/* Moneda */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        Moneda
      </p>
      <div style={{ ...glass, borderRadius: 20, overflow: 'hidden', marginBottom: 24 }}>
        <div onClick={() => setMonedaAbierta(!monedaAbierta)} style={{
          padding: '16px 18px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 18 }}>💱</span>
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>{moneda.name}</p>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>{moneda.symbol} · {moneda.code}</p>
            </div>
          </div>
          <span style={{
            fontSize: 11, color: 'rgba(255,255,255,0.3)',
            transform: monedaAbierta ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease', display: 'inline-block',
          }}>▼</span>
        </div>
        {monedaAbierta && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            {monedaOptions.map((option, i) => (
              <div key={option.code}>
                {i > 0 && <div style={{ height: 1, background: 'rgba(255,255,255,0.04)', margin: '0 18px' }} />}
                <div onClick={() => { setMoneda(option); setMonedaAbierta(false) }} style={{
                  padding: '13px 18px', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  background: moneda.code === option.code ? 'rgba(78,205,196,0.08)' : 'transparent',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, width: 32, color: moneda.code === option.code ? '#4ECDC4' : 'rgba(255,255,255,0.4)' }}>
                      {option.symbol}
                    </span>
                    <div>
                      <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#ffffff' }}>{option.name}</p>
                      <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.3)' }}>{option.code}</p>
                    </div>
                  </div>
                  {moneda.code === option.code && <span style={{ fontSize: 14, color: '#4ECDC4' }}>✓</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Categorías personalizadas */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        Categorías personalizadas
      </p>
      <div style={{ ...glass, borderRadius: 20, overflow: 'hidden', marginBottom: 24 }}>
        <div onClick={() => setMostrarCategorias(!mostrarCategorias)} style={{
          padding: '16px 18px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 18 }}>🏷️</span>
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>Mis categorías</p>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                {categoriasPersonalizadas.length} categorías creadas
              </p>
            </div>
          </div>
          <span style={{
            fontSize: 11, color: 'rgba(255,255,255,0.3)',
            transform: mostrarCategorias ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease', display: 'inline-block',
          }}>▼</span>
        </div>

        {mostrarCategorias && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '14px 18px' }}>

            {/* Lista de categorías personalizadas */}
            {categoriasPersonalizadas.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                {categoriasPersonalizadas.map((cat, i) => (
                  <div key={cat.name} style={{
                    display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 0',
                    borderBottom: i < categoriasPersonalizadas.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                  }}>
                    <div style={{
                      width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                      background: `${cat.color}20`, border: `1px solid ${cat.color}40`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
                    }}>{cat.icon}</div>
                    <span style={{ flex: 1, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>{cat.name}</span>
                    <button onClick={() => handleDeleteCat(cat.name)} style={{
                      background: confirmDeleteCat === cat.name ? 'rgba(255,107,107,0.15)' : 'transparent',
                      border: confirmDeleteCat === cat.name ? '1px solid rgba(255,107,107,0.4)' : 'none',
                      color: confirmDeleteCat === cat.name ? '#FF6B6B' : 'rgba(255,255,255,0.25)',
                      borderRadius: 8, padding: '5px 10px',
                      fontSize: confirmDeleteCat === cat.name ? 10 : 16,
                      cursor: 'pointer', transition: 'all 0.2s ease',
                    }}>
                      {confirmDeleteCat === cat.name ? '¿Seguro?' : '×'}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Formulario nueva categoría */}
            {!agregandoCat ? (
              <button onClick={() => setAgregandoCat(true)} style={{
                width: '100%', background: 'rgba(255,255,255,0.05)',
                border: '1px dashed rgba(255,255,255,0.15)', borderRadius: 12,
                padding: '11px', color: 'rgba(255,255,255,0.4)',
                fontSize: 13, cursor: 'pointer',
              }}>+ Nueva categoría</button>
            ) : (
              <div style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 14, padding: 14 }}>
                <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
                  <input
                    placeholder='📦'
                    value={nuevaCatIcon}
                    onChange={e => setNuevaCatIcon(e.target.value)}
                    style={{
                      width: 48, border: '1px solid rgba(255,255,255,0.1)',
                      background: 'rgba(255,255,255,0.07)', color: '#fff',
                      borderRadius: 10, padding: '10px', fontSize: 18,
                      textAlign: 'center', outline: 'none',
                    }}
                  />
                  <input
                    placeholder='Nombre de categoría'
                    value={nuevaCatNombre}
                    onChange={e => setNuevaCatNombre(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAgregarCategoria()}
                    autoFocus
                    style={{
                      flex: 1, border: '1px solid rgba(255,255,255,0.1)',
                      background: 'rgba(255,255,255,0.07)', color: '#fff',
                      borderRadius: 10, padding: '10px 12px', fontSize: 13, outline: 'none',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                  {COLORES_CAT.map(c => (
                    <div key={c} onClick={() => setNuevaCatColor(c)} style={{
                      width: 24, height: 24, borderRadius: '50%', background: c, cursor: 'pointer',
                      border: nuevaCatColor === c ? '3px solid #fff' : '3px solid transparent',
                      transition: 'border 0.15s ease', flexShrink: 0,
                    }} />
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button onClick={handleAgregarCategoria} style={{
                    flex: 1, background: 'rgba(78,205,196,0.2)', border: '1px solid rgba(78,205,196,0.4)',
                    borderRadius: 10, padding: '9px', color: '#4ECDC4',
                    fontSize: 12, fontWeight: 700, cursor: 'pointer',
                  }}>Agregar</button>
                  <button onClick={() => setAgregandoCat(false)} style={{
                    flex: 1, background: 'transparent', border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 10, padding: '9px', color: 'rgba(255,255,255,0.3)',
                    fontSize: 12, cursor: 'pointer',
                  }}>Cancelar</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Exportar datos */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        Exportar datos
      </p>
      <div style={{ ...glass, borderRadius: 20, overflow: 'hidden', marginBottom: 24 }}>
        <div onClick={() => setMostrarExport(!mostrarExport)} style={{
          padding: '16px 18px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 18 }}>📤</span>
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>Exportar a CSV</p>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>
                Descarga tus datos en Excel
              </p>
            </div>
          </div>
          <span style={{
            fontSize: 11, color: 'rgba(255,255,255,0.3)',
            transform: mostrarExport ? 'rotate(180deg)' : 'rotate(0deg)',
            transition: 'transform 0.3s ease', display: 'inline-block',
          }}>▼</span>
        </div>
        {mostrarExport && (
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', padding: '14px 18px' }}>
            <ExportCSV onDone={() => setMostrarExport(false)} />
          </div>
        )}
      </div>

      {/* Cuenta */}
      <p style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>
        Cuenta
      </p>
      <div style={{ ...glass, borderRadius: 20, overflow: 'hidden' }}>
        <div style={{ padding: '16px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 18 }}>⭐</span>
            <div>
              <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#ffffff' }}>StarBudget</p>
              <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.35)' }}>v2.3</p>
            </div>
          </div>
        </div>
        <div style={{ height: 1, background: 'rgba(255,255,255,0.06)' }} />
        <div onClick={onLogout} style={{
          padding: '16px 18px', cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 12,
        }}>
          <span style={{ fontSize: 18 }}>🚪</span>
          <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#FF6B6B' }}>Cerrar sesión</p>
        </div>
      </div>

    </div>
  )
}