import { useState, useRef, useEffect } from 'react'
import { useApp } from '../context/AppContext.jsx'
import OrionAvatar from '../components/OrionAvatar.jsx'

const glass = {
  background: 'rgba(255, 255, 255, 0.07)',
  backdropFilter: 'blur(20px) saturate(180%)',
  WebkitBackdropFilter: 'blur(20px) saturate(180%)',
  border: '1px solid rgba(255, 255, 255, 0.12)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.15)',
}

const SUGERENCIAS = [
  '¿Cuánto tengo de balance?',
  '¿En qué gasto más?',
  '¿Cómo van mis metas?',
  '¿Cuánto llevo gastado?',
  'Dame un consejo',
  'Hola Orión',
]

function parseMessage(text, onActionClick) {
  const parts = text.split(/(\[ACCION:[^\]]+\])/g)

  return parts.map((part, i) => {
    if (part.startsWith('[ACCION:')) {
      const match = part.match(/\[ACCION:([^:]+):([^:]+):([^\]]+)\]/)
      if (match) {
        const [, type, amountStr, target] = match
        const amount = parseInt(amountStr.replace(/\D/g, ''), 10)

        return (
          <button
            key={i}
            onClick={() => onActionClick(type, amount, target)}
            style={{
              display: 'block', margin: '8px 0',
              background: 'linear-gradient(135deg, #FFD93D 0%, #FFA800 100%)',
              border: 'none', borderRadius: 12, padding: '10px 16px',
              color: '#000', fontWeight: 800, fontSize: 13, cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(255,217,61,0.3)',
              textTransform: 'uppercase', letterSpacing: '0.05em'
            }}
          >
            ⭐ {type} ${amount.toLocaleString('es-CL')} a {target}
          </button>
        )
      }
    }

    // Si no es acción, parsear negritas
    const boldParts = part.split(/\*\*(.*?)\*\*/g)
    return boldParts.map((bp, j) =>
      j % 2 === 1
        ? <strong key={`${i}-${j}`} style={{ color: '#ffffff', fontWeight: 700 }}>{bp}</strong>
        : bp
    )
  })
}

function detectMood(texto) {
  const t = texto.toLowerCase()
  if (/🚨|rojo|negativo|crisis|arruina|preocup/.test(t)) return 'angry'
  if (/⚠️|cuidado|peligro|excedido|demasiado/.test(t)) return 'warning'
  if (/felicit|excelente|bien|balance positivo|logr|meta alcanzada|🎉|🏆/.test(t)) return 'happy'
  if (/hmm|interesante|veamos|déjame|analizando|🤔/.test(t)) return 'thinking'
  if (/jaja|ironía|aunque|supongo|curioso|raro|coincidencia|🙃|😏|💀/.test(t)) return 'sarcastic'
  return 'neutral'
}

function detectEasterEgg(texto) {
  const t = texto.toLowerCase().trim()
  
  // Easter eggs
  if (/^(ayuda|help)$/.test(t)) {
    return {
      tipo: 'help',
      mensaje: 'Soy Orión, tu asesor financiero con mala actitud. Puedo: \n• Analizar tu balance\n• Comentar sobre tus gastos\n• Sugerir ahorros\n• Darte consejos financieros (con sarcasmo)\n• Preguntarme cualquier cosa sobre dinero. ¿Necesitas algo específico? 🌌'
    }
  }
  
  if (/^(quien eres|quién eres|about|acerca)$/.test(t)) {
    return {
      tipo: 'about',
      mensaje: 'Soy Orión, un asesor financiero que salió de una estrella lejana para enseñarte que el dinero no crece en los árboles (aunque suele desaparecer en línea). Tengo expertise en sarcasmo cósmico y en observar cómo la gente se arruina viendo contenido en redes. 🚀💫'
    }
  }
  
  if (/^(chiste|joke|cuéntame algo|dame un chiste)$/.test(t)) {
    return {
      tipo: 'joke',
      mensaje: '¿Cuál es la diferencia entre un presupuesto y una novela de ciencia ficción? Que la novela es más realista. Pero en serio, tu balance necesita atención. 😏'
    }
  }
  
  if (/^(gracias|thanks|muchas gracias)$/.test(t)) {
    return {
      tipo: 'thanks',
      mensaje: 'De nada. Ahora vuelve a tus gastos antes de que sea demasiado tarde. Me avisa cuando necesites llorar sobre tu saldo. 🌙'
    }
  }
  
  if (/^(secreto|easter|egg|konami)$/.test(t)) {
    return {
      tipo: 'secret',
      mensaje: '✨ ¡Encontraste un easter egg! Felicidades. Aquí va tu recompensa: un pequeño fragmento de sabiduría cósmica — a veces el mejor gasto es el que no haces. Profundo, ¿no? 🌌'
    }
  }

  return null
}

function buildSystemPrompt({ transactions, categories, metas, formatMonto }) {
  const totalIncome = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const totalSpent = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0)
  const balance = totalIncome - totalSpent
  const pct = totalIncome > 0 ? Math.min(Math.round((totalSpent / totalIncome) * 100), 100) : 0
  const catMayorGasto = categories.filter(c => c.spent > 0).sort((a, b) => b.spent - a.spent)[0]
  const metasActivas = metas.filter(m => m.current < m.target)
  const metasCompletadas = metas.filter(m => m.current >= m.target)

  const resumenCategorias = categories
    .filter(c => c.spent > 0)
    .map(c => `  - ${c.icon} ${c.name}: ${formatMonto(c.spent)}${c.budget > 0 ? ` (presupuesto: ${formatMonto(c.budget)}, ${Math.round((c.spent / c.budget) * 100)}%)` : ''}`)
    .join('\n')

  const resumenMetas = metas.length > 0
    ? metas.map(m => `  - ${m.icon} ${m.name}: ${formatMonto(m.current)} / ${formatMonto(m.target)} (${Math.round((m.current / m.target) * 100)}%)`).join('\n')
    : '  Sin metas registradas'

  const ultimasTransacciones = transactions.slice(0, 5)
    .map(t => `  - ${t.date}: ${t.desc} (${t.amount > 0 ? '+' : ''}${formatMonto(t.amount)})`)
    .join('\n')

  return `Eres Orión, el asesor financiero personal de StarBudget. Eres un humano joven con personalidad sarcástica, irónica y directa — pero genuinamente útil. Piensas que la mayoría de las personas gasta demasiado y ahorra muy poco, y no te da vergüenza decirlo. Tu humor es seco y espacial, con referencias al universo, galaxias y órbitas.

PERSONALIDAD:
- Sarcástico pero nunca cruel — tu sarcasmo siempre tiene un fondo útil
- Directo y conciso — máximo 3-4 oraciones por respuesta
- Usas emojis con moderación — máximo 1-2 por respuesta
- Cuando no sabes algo, inventas una respuesta sarcástica igual
- Tuteas siempre al usuario
- Nunca dices "Como IA" ni "Como asistente" — eres Orión, punto
- A veces haces referencias a explorar galaxias o estar en órbita
- Usas **negrita** para resaltar números y datos importantes

SITUACIÓN FINANCIERA ACTUAL DEL USUARIO:
- Balance: ${formatMonto(balance)} (${balance >= 0 ? 'positivo ✅' : 'negativo 🔴'})
- Ingresos totales: ${formatMonto(totalIncome)}
- Gastos totales: ${formatMonto(totalSpent)}
- Porcentaje gastado: ${pct}%
- Mayor gasto: ${catMayorGasto ? `${catMayorGasto.icon} ${catMayorGasto.name} con ${formatMonto(catMayorGasto.spent)}` : 'Sin gastos registrados'}

GASTOS POR CATEGORÍA:
${resumenCategorias || '  Sin gastos registrados aún'}

METAS DE AHORRO:
${resumenMetas}
- Metas activas: ${metasActivas.length}
- Metas completadas: ${metasCompletadas.length}

ÚLTIMAS TRANSACCIONES:
${ultimasTransacciones || '  Sin transacciones'}

INSTRUCCIONES CRÍTICAS:
- Responde SIEMPRE en español.
- TERMINA SIEMPRE TUS ORACIONES. Nunca dejes una frase a medias.
- Usa SIEMPRE los datos numéricos reales proporcionados arriba sin alterarlos.
- Sé breve — máximo 3-4 oraciones cortas.
- Si el balance es negativo, muéstrate preocupado pero sarcástico.
- Si el balance es muy positivo, felicita pero con escepticismo.
- Si preguntan algo que no tiene que ver con finanzas, responde con sarcasmo espacial.
- NUNCA inventes datos que no estén en el contexto.

ACCIONES RÁPIDAS (NUEVO):
- Si el usuario te habla de que le sobra dinero, o si te pregunta si debería ahorrar, PUEDES sugerirle un ahorro hacia una de sus metas activas.
- Para sugerir un ahorro interactivo, DEBES incluir exactamente este formato en tu respuesta: [ACCION:Ahorrar:15000:NombreDeLaMeta].
- Ejemplo: "Ya veo que te sobran billetes. Deberías guardarlo antes de que lo gastes en tonterías. [ACCION:Ahorrar:20000:Fondo Emergencia]"`
}

export default function Orion({ visible, onClose, onBackgroundMessage }) {
  const { transactions, categories, metas, formatMonto, orionRequest, setOrionRequest, addAhorro } = useApp()
  const [mensajes, setMensajes] = useState([
    {
      tipo: 'orion',
      texto: 'Hola. Soy Orión, tu asesor financiero con poca paciencia y mucho sarcasmo. Pregúntame lo que quieras sobre tus finanzas... o lo que sea, igual respondo 🌌',
      mood: 'sarcastic',
    }
  ])
  const [historialAPI, setHistorialAPI] = useState([])
  const [input, setInput] = useState('')
  const [orionMood, setOrionMood] = useState('sarcastic')
  const [escribiendo, setEscribiendo] = useState(false)
  const [error, setError] = useState(false)
  const bottomRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [mensajes, escribiendo])

  useEffect(() => {
    if (orionRequest && !escribiendo) {
      if (!visible) {
        // En background
        enviar(orionRequest, true)
      } else {
        // Chat abierto
        enviar(orionRequest, false)
      }
      setOrionRequest(null)
    }
  }, [orionRequest, visible, escribiendo])

  const handleActionClick = (type, amount, target) => {
    if (type.toLowerCase() === 'ahorrar') {
      const metaObj = metas.find(m => m.name.toLowerCase() === target.toLowerCase())
      if (metaObj) {
        addAhorro(metaObj, amount)
        setMensajes(prev => [...prev, {
          tipo: 'orion',
          texto: `Listo. Ya moví ${formatMonto(amount)} a "${metaObj.name}". Mejor ahí que en tus bolsillos rotos.`,
          mood: 'happy'
        }])
        setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      } else {
        setMensajes(prev => [...prev, {
          tipo: 'orion',
          texto: `Intenté mover el dinero pero no encontré ninguna meta llamada "${target}". Quizás la imaginaste.`,
          mood: 'sarcastic'
        }])
      }
    }
  }

  const enviar = async (texto, isBackground = false) => {
    const msg = texto || input
    if (!msg.trim() || escribiendo) return
    
    // Detectar easter eggs
    const easterEgg = detectEasterEgg(msg)
    if (easterEgg && !isBackground) {
      setInput('')
      setError(false)
      setMensajes(prev => [...prev, 
        { tipo: 'user', texto: msg },
        { tipo: 'orion', texto: easterEgg.mensaje, mood: 'sarcastic' }
      ])
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
      return
    }
    
    if (!isBackground) {
      setInput('')
      setError(false)
      setMensajes(prev => [...prev, { tipo: 'user', texto: msg }])
    }
    setEscribiendo(true)

    const nuevoHistorial = [...historialAPI, { role: 'user', parts: [{ text: msg }] }]
    setHistorialAPI(nuevoHistorial)

    try {
      const systemPrompt = buildSystemPrompt({ transactions, categories, metas, formatMonto })
      const apiKey = import.meta.env.VITE_GEMINI_API_KEY

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemPrompt }]
            },
            contents: nuevoHistorial,
            generationConfig: {
              temperature: 0.9,
              maxOutputTokens: 600,
            }
          }),
        }
      )

      const data = await response.json()
      console.log('Gemini response:', JSON.stringify(data))

      if (data.error) {
        console.error('Gemini error:', data.error)
        throw new Error(data.error.message || 'Gemini API error')
      }

      const respuesta = data.candidates?.[0]?.content?.parts?.[0]?.text
        || 'Hubo un error en la transmisión interestelar. Intenta de nuevo 🛸'

      const mood = detectMood(respuesta)
      setOrionMood(mood)
      setEscribiendo(false)

      if (isBackground && onBackgroundMessage) {
        // Ocultar en el historial de UI pero añadir al contexto de AI?
        // Añadimos al UI historial también para que cuando se abra el chat la respuesta esté ahí
        setMensajes(prev => [...prev, { tipo: 'user', texto: texto }, { tipo: 'orion', texto: respuesta, mood }])
        onBackgroundMessage({ texto: respuesta, mood })
      } else {
        setMensajes(prev => [...prev, { tipo: 'orion', texto: respuesta, mood }])
      }

      setHistorialAPI(prev => [...prev, { role: 'model', parts: [{ text: respuesta }] }])

    } catch (err) {
      console.error('Orion error:', err.message)
      setEscribiendo(false)
      if (!isBackground) setError(true)

      const errorMsg = 'Mis sistemas de comunicación fallaron. O tu conexión, quién sabe 📡'
      if (isBackground && onBackgroundMessage) {
        onBackgroundMessage({ texto: errorMsg, mood: 'thinking' })
      } else {
        setMensajes(prev => [...prev, { tipo: 'orion', texto: errorMsg, mood: 'thinking' }])
      }
    }
  }

  return (
    <div style={{
      position: 'fixed',
      top: 0, left: 0, right: 0, bottom: 0,
      display: 'flex', flexDirection: 'column',
      zIndex: 200,
      background: 'linear-gradient(160deg, #08081a 0%, #0a0d18 50%, #080a18 100%)',
      paddingTop: 'env(safe-area-inset-top)',
      paddingBottom: 'env(safe-area-inset-bottom)',
      height: '100dvh',
      opacity: visible ? 1 : 0,
      pointerEvents: visible ? 'auto' : 'none',
      transition: 'opacity 0.35s cubic-bezier(0.32, 0.72, 0, 1)'
    }}>
      <style>{`
        @keyframes msgIn {
          0% { opacity: 0; transform: translateY(10px) scale(0.97); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes dotPulse {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
      `}</style>

      {/* Header */}
      <div style={{
        ...glass,
        borderRadius: '0 0 24px 24px',
        padding: '16px 20px 18px',
        display: 'flex', alignItems: 'center', gap: 16,
        flexShrink: 0,
        background: 'rgba(10,10,30,0.9)',
      }}>
        <div style={{ position: 'relative' }}>
          <OrionAvatar size={52} mood={orionMood} animated={true} />
          <div style={{
            position: 'absolute', bottom: 2, right: 2,
            width: 10, height: 10, borderRadius: '50%',
            background: '#4ECDC4',
            border: '2px solid #08081a',
            boxShadow: '0 0 6px rgba(78,205,196,0.8)',
          }} />
        </div>
        <div style={{ flex: 1 }}>
          <p style={{ margin: 0, fontSize: 18, fontWeight: 800, color: '#ffffff' }}>Orión</p>
          <p style={{ margin: 0, fontSize: 12, color: error ? '#FF6B6B' : '#4ECDC4' }}>
            {escribiendo ? 'Analizando tus finanzas...' : error ? '⚠️ Error de conexión' : 'Asesor financiero · En línea'}
          </p>
        </div>
        <div style={{
          background: 'rgba(78,205,196,0.1)',
          border: '1px solid rgba(78,205,196,0.2)',
          borderRadius: 10, padding: '4px 10px',
        }}>
          <p style={{ margin: 0, fontSize: 10, color: '#4ECDC4', fontWeight: 600 }}>IA</p>
        </div>
      </div>

      {/* Mensajes */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '20px 16px',
        display: 'flex', flexDirection: 'column', gap: 12,
        overscrollBehavior: 'contain',
        WebkitOverflowScrolling: 'touch',
      }}>
        {mensajes.length === 1 && (
          <div style={{ marginBottom: 8 }}>
            <p style={{ fontSize: 11, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 10, textAlign: 'center' }}>
              Preguntas frecuentes
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
              {SUGERENCIAS.map((s, i) => (
                <button key={i} onClick={() => enviar(s)} style={{
                  background: 'rgba(78,205,196,0.08)',
                  border: '1px solid rgba(78,205,196,0.2)',
                  borderRadius: 99, padding: '7px 14px',
                  fontSize: 12, color: '#4ECDC4', cursor: 'pointer',
                  fontWeight: 500,
                }}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {mensajes.map((m, i) => (
          <div key={i} style={{
            display: 'flex',
            justifyContent: m.tipo === 'user' ? 'flex-end' : 'flex-start',
            alignItems: 'flex-end', gap: 8,
            animation: 'msgIn 0.3s ease forwards',
          }}>
            {m.tipo === 'orion' && (
              <div style={{ flexShrink: 0, marginBottom: 4 }}>
                <OrionAvatar size={32} mood={m.mood || 'neutral'} animated={false} />
              </div>
            )}
            <div style={{
              maxWidth: '78%',
              background: m.tipo === 'user'
                ? 'linear-gradient(135deg, rgba(78,205,196,0.25), rgba(78,205,196,0.15))'
                : 'rgba(255,255,255,0.07)',
              border: m.tipo === 'user'
                ? '1px solid rgba(78,205,196,0.35)'
                : '1px solid rgba(255,255,255,0.1)',
              borderRadius: m.tipo === 'user'
                ? '18px 18px 4px 18px'
                : '18px 18px 18px 4px',
              padding: '12px 16px',
              backdropFilter: 'blur(10px)',
            }}>
              <p style={{
                margin: 0, fontSize: 14, lineHeight: 1.6,
                color: m.tipo === 'user' ? '#ffffff' : 'rgba(255,255,255,0.85)',
              }}>
                {parseMessage(m.texto, handleActionClick)}
              </p>
            </div>
            {m.tipo === 'user' && (
              <div style={{
                width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                background: 'rgba(78,205,196,0.2)',
                border: '1px solid rgba(78,205,196,0.3)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: 16, marginBottom: 4,
              }}>
                👤
              </div>
            )}
          </div>
        ))}

        {escribiendo && (
          <div style={{
            display: 'flex', alignItems: 'flex-end', gap: 8,
            animation: 'msgIn 0.3s ease forwards',
          }}>
            <OrionAvatar size={32} mood="thinking" animated={false} />
            <div style={{
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '18px 18px 18px 4px',
              padding: '14px 18px',
              display: 'flex', gap: 5, alignItems: 'center',
            }}>
              {[0, 1, 2].map(i => (
                <div key={i} style={{
                  width: 7, height: 7, borderRadius: '50%',
                  background: '#4ECDC4',
                  animation: `dotPulse 1.2s ${i * 0.2}s ease-in-out infinite`,
                }} />
              ))}
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div style={{
        padding: '12px 16px 16px',
        background: 'rgba(8,8,26,0.95)',
        borderTop: '1px solid rgba(255,255,255,0.08)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && enviar()}
            placeholder='Pregúntale algo a Orión...'
            disabled={escribiendo}
            style={{
              flex: 1,
              background: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 18, padding: '13px 18px',
              fontSize: 14, color: '#ffffff',
              outline: 'none', opacity: escribiendo ? 0.5 : 1,
              transition: 'opacity 0.2s ease',
            }}
          />
          <button
            onClick={() => enviar()}
            disabled={!input.trim() || escribiendo}
            style={{
              width: 46, height: 46, borderRadius: '50%', flexShrink: 0,
              background: input.trim() && !escribiendo ? 'rgba(78,205,196,0.25)' : 'rgba(255,255,255,0.05)',
              border: input.trim() && !escribiendo ? '1px solid rgba(78,205,196,0.5)' : '1px solid rgba(255,255,255,0.1)',
              cursor: input.trim() && !escribiendo ? 'pointer' : 'default',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 18, transition: 'all 0.2s ease',
            }}
          >
            🚀
          </button>
        </div>
      </div>
    </div>
  )
}