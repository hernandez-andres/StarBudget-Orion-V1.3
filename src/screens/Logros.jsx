import { useApp } from '../context/AppContext.jsx'
import { LOGROS, calcularLogros, calcularNivel } from '../components/Logros.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

export default function Logros({ usuario }) {
  const { transactions, metas, shoppingHistory } = useApp()
  const desbloqueados = calcularLogros({ transactions, metas, shoppingHistory })
  const nivel = calcularNivel({ transactions, metas, shoppingHistory })
  const pctNivel = Math.min(Math.round((desbloqueados.length / nivel.siguiente) * 100), 100)

  const categorias = [...new Set(LOGROS.map(l => l.categoria))]

  return (
    <div style={{ padding: '0 20px 100px' }}>

      <style>{`
        @keyframes logro-pop {
          0% { transform: scale(0.8); opacity: 0; }
          60% { transform: scale(1.05); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      {/* Header */}
      <div style={{ paddingTop: 24, marginBottom: 28 }}>
        <p style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', marginBottom: 4, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
          Tu progreso
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff' }}>Logros</h1>
      </div>

      {/* Card de nivel */}
      <div style={{
        ...glass, borderRadius: 24, padding: '24px', marginBottom: 28,
        border: `1px solid ${nivel.color}44`,
        background: `linear-gradient(135deg, rgba(255,255,255,0.07), ${nivel.color}11)`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 16 }}>
          <div style={{
            width: 64, height: 64, borderRadius: 20,
            background: `${nivel.color}22`,
            border: `2px solid ${nivel.color}66`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 32,
          }}>
            {nivel.icon}
          </div>
          <div style={{ flex: 1 }}>
            <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.4)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>
              {usuario?.nombre || 'Explorador'} · Nivel {nivel.nivel}
            </p>
            <p style={{ margin: 0, fontSize: 20, fontWeight: 800, color: nivel.color }}>
              {nivel.nombre}
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0, fontSize: 28, fontWeight: 800, color: '#ffffff' }}>
              {desbloqueados.length}
            </p>
            <p style={{ margin: 0, fontSize: 11, color: 'rgba(255,255,255,0.4)' }}>
              de {LOGROS.length}
            </p>
          </div>
        </div>

        <div style={{ background: 'rgba(255,255,255,0.1)', borderRadius: 99, height: 8, overflow: 'hidden', marginBottom: 8 }}>
          <div style={{
            width: `${pctNivel}%`, height: '100%', borderRadius: 99,
            background: nivel.color,
            transition: 'width 1s ease',
            boxShadow: `0 0 8px ${nivel.color}88`,
          }} />
        </div>
        <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.4)', margin: 0, textAlign: 'right' }}>
          {desbloqueados.length} / {nivel.siguiente} para el siguiente nivel
        </p>
      </div>

      {/* Logros por categoría */}
      {categorias.map(cat => {
        const logrosDeCategoria = LOGROS.filter(l => l.categoria === cat)
        const desbloqueadosCat = logrosDeCategoria.filter(l => desbloqueados.includes(l.id))

        return (
          <div key={cat} style={{ marginBottom: 28 }}>
            <h3 style={{
              fontSize: 13, fontWeight: 600, color: cat === 'anti-logros' ? '#FF6B6B' : 'rgba(255,255,255,0.4)',
              letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14,
              display: 'flex', alignItems: 'center', gap: 8
            }}>
              {cat === 'ingresos' ? '💰' :
                cat === 'gastos' ? '💸' :
                  cat === 'metas' ? '🎯' :
                    cat === 'ahorro' ? '⭐' :
                      cat === 'anti-logros' ? '💀' :
                        cat === 'compras' ? '🛒' : '📊'} {cat === 'anti-logros' ? 'Anti-Logros' : cat}
              <span style={{ fontSize: 11, color: cat === 'anti-logros' ? 'rgba(255,107,107,0.5)' : 'rgba(255,255,255,0.25)', fontWeight: 400 }}>
                {desbloqueadosCat.length}/{logrosDeCategoria.length}
              </span>
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {logrosDeCategoria.map(logro => {
                const desbloqueado = desbloqueados.includes(logro.id)
                const isBad = logro.isNegative

                const borderColor = isBad ? 'rgba(255,107,107,0.4)' : 'rgba(255,211,61,0.3)'
                const bgColor = isBad ? 'rgba(255,107,107,0.1)' : 'rgba(255,211,61,0.05)'
                const iconBgColor = isBad ? 'rgba(255,107,107,0.2)' : 'rgba(255,211,61,0.15)'
                const checkBgColor = isBad ? '#FF6B6B' : '#FFD93D'
                const textColor = isBad ? '#FF6B6B' : '#ffffff'

                return (
                  <div key={logro.id} style={{
                    ...glass, borderRadius: 16, padding: '14px 16px',
                    display: 'flex', alignItems: 'center', gap: 14,
                    border: desbloqueado ? `1px solid ${borderColor}` : '1px solid rgba(255,255,255,0.06)',
                    background: desbloqueado ? bgColor : 'rgba(255,255,255,0.03)',
                    opacity: desbloqueado ? 1 : 0.5,
                    animation: desbloqueado ? 'logro-pop 0.4s ease forwards' : 'none',
                  }}>
                    <div style={{
                      width: 44, height: 44, borderRadius: 14, flexShrink: 0,
                      background: desbloqueado ? iconBgColor : 'rgba(255,255,255,0.05)',
                      border: desbloqueado ? `1px solid ${borderColor}` : '1px solid rgba(255,255,255,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 22,
                      filter: desbloqueado ? 'none' : 'grayscale(1)',
                    }}>
                      {logro.icon}
                    </div>
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: desbloqueado ? textColor : 'rgba(255,255,255,0.4)' }}>
                        {logro.nombre}
                      </p>
                      <p style={{ margin: 0, fontSize: 12, color: desbloqueado && isBad ? 'rgba(255,107,107,0.8)' : 'rgba(255,255,255,0.3)' }}>
                        {logro.desc}
                      </p>
                    </div>
                    {desbloqueado && !isBad && (
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: checkBgColor,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, flexShrink: 0, color: '#000',
                      }}>✓</div>
                    )}
                    {desbloqueado && isBad && (
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: checkBgColor,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 12, flexShrink: 0, color: '#fff', fontWeight: 'bold'
                      }}>!</div>
                    )}
                    {!desbloqueado && (
                      <div style={{
                        width: 24, height: 24, borderRadius: '50%',
                        background: 'rgba(255,255,255,0.05)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontSize: 14, flexShrink: 0, color: 'rgba(255,255,255,0.2)',
                      }}>🔒</div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )
      })}

    </div>
  )
}