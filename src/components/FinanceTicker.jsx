import { useState, useEffect, useRef } from 'react'
import { useApp } from '../context/AppContext.jsx'

const FRASES = {
  abundante: [
    "Tanto dinero y aquí yo, trabajando gratis. La vida no es justa 😤",
    "Con ese balance hasta yo te invitaría a almorzar. Casi 🫠",
    "Miras tu balance y sonríes. Yo también sonrío, pero de envidia 💀",
    "Eso se llama disciplina financiera. O suerte. Probablemente suerte 🎲",
    "Tu billetera está tan llena que hasta ella respira profundo 💨",
    "El banco te manda saludos. Literalmente 🏦",
    "Esto es lo que pasa cuando uno no compra café todos los días... o sí 😏",
    "Balance positivo detectado. Felicitaciones, eres una anomalía estadística 📊",
    "Con ese saldo hasta el cajero automático te sonríe 🏧",
    "Tu yo del futuro te agradece. Tu yo del presente pide más igual 🤑",
  ],
  controlado: [
    "Todo bajo control. Por ahora. No bajes la guardia 👀",
    "Ni muy bien ni muy mal. El estado ideal del universo financiero ⚖️",
    "Vas bien, pero tampoco te emociones que el mes no ha terminado 📅",
    "Equilibrio financiero detectado. Esto no ocurre seguido, disfrútalo 🧘",
    "Gastos controlados. Eres casi un adulto responsable. Casi 🫡",
    "El presupuesto respira. Por ahora. No lo asfixies 😮‍💨",
    "Mitad de mes, mitad del balance. Las matemáticas cuadran, qué raro 🔢",
    "Ni en números rojos ni en los verdes. Eres beige financiero 🟤",
    "Tu contador imaginario asiente con aprobación moderada 📋",
    "Controlado. Pero un café más y cambia todo ☕",
  ],
  advertencia: [
    "Oye, el presupuesto está mirando feo 👁️",
    "Zona de peligro amarilla. Paso suavecito por aquí 🚶",
    "Ya gastaste más del 70%. El mes aún no termina. Buena suerte 🍀",
    "Tu billetera pidió hablar contigo. Dice que ya no aguanta más 👜",
    "Alerta moderada. No es el fin, pero tampoco es fiesta 🎉❌",
    "Estás caminando por el borde. Con patines. En descenso ⛷️",
    "El presupuesto suspira cada vez que abres una app de delivery 😮‍💨",
    "70% gastado y cara de 'pero si casi no gasté nada' 🤨",
    "Hora de revisar en qué se fue el dinero. Spoiler: en cosas innecesarias 🛍️",
    "Reducir gastos. Fácil de decir, difícil de hacer. Inténtalo igual 💪",
  ],
  peligro: [
    "ALERTA ROJA. El presupuesto ha abandonado el edificio 🚨",
    "Más del 90% gastado. Quedan 10 días. Mucha suerte, la necesitas 🙏",
    "El banco llora. Tu billetera llora. Yo también lloro 😭",
    "Presupuesto en estado crítico. Se aceptan donaciones 💸",
    "Gastaste casi todo. El mes todavía existe. Interesante decisión 🤔",
    "Modo supervivencia activado. Arroz con huevo hasta fin de mes 🍳",
    "Tu tarjeta pregunta si puede tomar vacaciones indefinidas 💳",
    "El 90% del presupuesto ya se fue. El 10% tiembla de miedo 😰",
    "Llama a tu mamá. No por dinero. Bueno, quizás sí 📞",
    "Plan de emergencia: respirar profundo y no abrir más apps de compras 🧘",
  ],
  quebrado: [
    "Aquí yace el presupuesto de este mes. Descanse en paz 🪦",
    "Balance negativo detectado. Felicitaciones, lograste lo imposible 🏆",
    "El rojo es un color bonito. Para el balance, no tanto 🔴",
    "Oficialmente en números rojos. Bienvenido al club, hay mucho miembro 😅",
    "Tu balance llamó. Dice que necesita un abrazo y dinero 🫂",
    "Esto ya no es gestión financiera, es arqueología de gastos 🦕",
    "El presupuesto murió haciendo lo que amaba: ser gastado 💀",
    "Modo crisis activado. Fase uno: negación. ¿En qué fase estás? 🌀",
    "Hasta la app llora por ti. Y eso es decir mucho 😢",
    "Nuevo mes, nueva oportunidad. Mientras tanto... a sufrir 📆",
  ],
  manana: [
    "Buenos días. El dinero no duerme, pero tú sí. Eso explica muchas cosas ☀️",
    "Mañana de revisión financiera. El mejor plan para arruinar el desayuno 🍳",
    "Amanecer productivo: revisar el balance antes del café. Valiente 💪",
    "La mañana es perfecta para tomar decisiones financieras responsables. O no ☕",
    "Madrugaste para esto. El universo lo nota y toma nota 🌅",
    "Buenos días, guerrero del presupuesto. ¿Sobreviviste anoche? 🌄",
    "Mañana nueva, mismo balance. Pero hoy puede cambiar eso ⭐",
    "El sol sale para todos. El balance, solo para algunos 🌞",
    "Revisando finanzas a esta hora. Eres de los míos 🤝",
    "Café primero, finanzas después. O al revés. Depende del balance ☕",
  ],
  tarde: [
    "Tarde productiva. Perfecta para no gastar en delivery 📦",
    "Las 3 PM: hora peligrosa para compras por impulso. Ten cuidado 🛒",
    "Buenas tardes. Tu balance sobrevivió la mañana. Mérito suficiente 🌤️",
    "Tarde de trabajo, tarde de ingresos. Ojalá más de lo segundo 💼",
    "A esta hora el café ya no es opción. El balance tampoco 🕒",
    "Revisión de tarde: ¿gastaste algo que no debías esta mañana? 🤔",
    "La tarde avanza y el presupuesto también. En la dirección equivocada 📉",
    "Hora pico del delivery. La hora más oscura del presupuesto 🌆",
    "Buenas tardes. Espero que tus gastos sean menores que tus ingresos 🌇",
    "Tarde financiera. El mejor momento para revisar lo que no quieres ver 💹",
  ],
  noche: [
    "Buenas noches. Las decisiones financieras de noche son siempre dudosas 🌙",
    "El modo noche activa el modo compras impulsivas. Cuidado 🛍️",
    "A esta hora el cerebro dice sí a todo. La billetera no 🧠",
    "Noche de revisión financiera. El terror más real existe 👻",
    "Mientras duermes, el interés trabaja. Reflexiona 💭",
    "Las mejores ideas financieras de noche parecen pésimas en la mañana 🌙",
    "Buenas noches. No hagas compras. En serio. Para 🛑",
    "El silencio de la noche es perfecto para llorar con el balance 😭",
    "Noche estrellada, balance... eso ya depende de ti ⭐",
    "Cierra las apps de compra. Cierra el delivery. Duerme. Mañana gastas 😴",
  ],
  consejos: [
    "Regla del 50/30/20: necesidades, gustos y ahorro. Simple pero efectivo 📊",
    "Un fondo de emergencia es el mejor regalo que te puedes dar 🛡️",
    "El interés compuesto es la octava maravilla del mundo — Einstein dixit 📈",
    "Automatiza el ahorro: sepáralo antes de que llegue a tus manos ⚡",
    "Pequeños gastos diarios acumulados = gran gasto invisible 🐜",
    "Invierte en ti mismo: la mejor tasa de retorno del mercado 🧠",
    "Revisa tus suscripciones una vez al mes. Siempre hay una olvidada 📱",
    "Precio no es lo mismo que valor. Aprende a distinguirlos 💎",
    "El mejor momento para invertir fue ayer. El segundo mejor es hoy 🚀",
    "Deuda buena: genera ingresos. Deuda mala: financia impulsos 💳",
    "Lista de compras antes del supermercado: ahorra hasta un 30% 📝",
    "Espera 24 horas antes de comprar algo no esencial. El impulso pasa ⏰",
  ],
}

function getMensajeFinanciero(pct, balance) {
  if (balance < 0) return FRASES.quebrado
  if (balance >= 1_000_000) return FRASES.abundante   // Alto ingreso siempre = abundancia
  if (pct >= 90) return FRASES.peligro
  if (pct >= 70) return FRASES.advertencia
  if (pct >= 30) return FRASES.controlado
  return FRASES.abundante
}

function getMensajeTiempo() {
  const hora = new Date().getHours()
  if (hora >= 6 && hora < 12) return FRASES.manana
  if (hora >= 12 && hora < 20) return FRASES.tarde
  return FRASES.noche
}

function getFechaHora() {
  const ahora = new Date()
  const dias = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']
  const meses = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']
  const dia = dias[ahora.getDay()]
  const fecha = ahora.getDate()
  const mes = meses[ahora.getMonth()]
  const anio = ahora.getFullYear()
  const horas = ahora.getHours().toString().padStart(2, '0')
  const minutos = ahora.getMinutes().toString().padStart(2, '0')
  return `${dia}, ${fecha} de ${mes} de ${anio} — ${horas}:${minutos} hrs.`
}

function getRandomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

export default function FinanceTicker() {
  const { transactions, categories } = useApp()
  const [mensaje, setMensaje] = useState('')
  const [fechaHora, setFechaHora] = useState(getFechaHora())
  const [mostrarFecha, setMostrarFecha] = useState(false)
  const [offsetX, setOffsetX] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [dragStart, setDragStart] = useState(0)
  const [animKey, setAnimKey] = useState(0)
  const containerRef = useRef(null)

  const totalIncome = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const totalSpent = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0)
  const balance = totalIncome - totalSpent
  const pct = totalIncome > 0 ? Math.min(Math.round((totalSpent / totalIncome) * 100), 100) : 0

  const actualizarMensaje = (showDate) => {
    if (showDate) {
      setMensaje(getFechaHora())
    } else {
      const usarConsejo = Math.random() < 0.25
      const usarTiempo = Math.random() < 0.35
      let frases = []
      if (usarConsejo) {
        frases = FRASES.consejos
      } else if (usarTiempo) {
        frases = getMensajeTiempo()
      } else {
        frases = getMensajeFinanciero(pct, balance)
      }
      setMensaje(getRandomFrom(frases))
    }
    setAnimKey(k => k + 1)
  }

  useEffect(() => {
    actualizarMensaje(false)
    const msgInterval = setInterval(() => actualizarMensaje(mostrarFecha), 30000)
    const timeInterval = setInterval(() => setFechaHora(getFechaHora()), 60000)
    return () => { clearInterval(msgInterval); clearInterval(timeInterval) }
  }, [pct, balance, mostrarFecha])

  // Gestos táctiles y mouse
  const handleTouchStart = (e) => {
    setIsDragging(true)
    setDragStart(e.touches[0].clientX)
  }

  const handleTouchMove = (e) => {
    if (!isDragging) return
    const diff = e.touches[0].clientX - dragStart
    setOffsetX(Math.max(-60, Math.min(60, diff)))
  }

  const handleTouchEnd = () => {
    setIsDragging(false)
    if (Math.abs(offsetX) > 30) {
      setMostrarFecha(prev => {
        const next = !prev
        actualizarMensaje(next)
        return next
      })
    }
    setOffsetX(0)
  }

  const handleMouseDown = (e) => {
    setIsDragging(true)
    setDragStart(e.clientX)
  }

  const handleMouseMove = (e) => {
    if (!isDragging) return
    const diff = e.clientX - dragStart
    setOffsetX(Math.max(-60, Math.min(60, diff)))
  }

  const handleMouseUp = () => {
    setIsDragging(false)
    if (Math.abs(offsetX) > 30) {
      setMostrarFecha(prev => {
        const next = !prev
        actualizarMensaje(next)
        return next
      })
    }
    setOffsetX(0)
  }

  const getTickerColor = () => {
    if (balance < 0) return { bg: 'rgba(255,107,107,0.12)', border: 'rgba(255,107,107,0.25)', text: '#FF6B6B', icon: '💀' }
    if (pct >= 90) return { bg: 'rgba(255,107,107,0.1)', border: 'rgba(255,107,107,0.2)', text: '#FF6B6B', icon: '🚨' }
    if (pct >= 70) return { bg: 'rgba(255,165,0,0.1)', border: 'rgba(255,165,0,0.2)', text: '#FFA500', icon: '⚠️' }
    if (mostrarFecha) return { bg: 'rgba(200,192,232,0.1)', border: 'rgba(200,192,232,0.2)', text: '#C8C0E8', icon: '🕐' }
    return { bg: 'rgba(78,205,196,0.08)', border: 'rgba(78,205,196,0.18)', text: '#4ECDC4', icon: '✅' }
  }

  const colors = getTickerColor()

  return (
    <div
      ref={containerRef}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: 14,
        padding: '10px 14px',
        marginBottom: 20,
        cursor: 'grab',
        userSelect: 'none',
        transform: `translateX(${offsetX * 0.3}px)`,
        transition: isDragging ? 'none' : 'transform 0.3s ease',
        overflow: 'hidden',
      }}
    >
      <style>{`
        @keyframes tickerSlide {
          0% { opacity: 0; transform: translateY(6px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes tickerScroll {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>

      {/* Indicador de gesto */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        marginBottom: 6,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 12 }}>{colors.icon}</span>
          <span style={{
            fontSize: 9, fontWeight: 700, color: colors.text,
            textTransform: 'uppercase', letterSpacing: '0.1em',
            fontFamily: "'Press Start 2P', monospace",
          }}>
            {mostrarFecha ? 'PENSAMIENTOS DE ORION' : 'StarBudget News'}
          </span>
        </div>
        <span style={{ fontSize: 9, color: 'rgba(255,255,255,0.2)' }}>
          {mostrarFecha ? '← desliza' : 'desliza →'}
        </span>
      </div>

      {/* Mensaje con animación */}
      <div key={animKey} style={{
        fontSize: 11,
        color: mostrarFecha ? '#C8C0E8' : 'rgba(255,255,255,0.75)',
        lineHeight: 1.5,
        animation: 'tickerSlide 0.4s ease forwards',
        fontFamily: mostrarFecha ? "'Press Start 2P', monospace" : 'inherit',
        fontSize: mostrarFecha ? 9 : 11,
      }}>
        {mensaje}
      </div>

      {/* Indicador visual de arrastre */}
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 4, marginTop: 8,
      }}>
        <div style={{
          width: mostrarFecha ? 6 : 14, height: 3, borderRadius: 99,
          background: mostrarFecha ? 'rgba(255,255,255,0.15)' : colors.text,
          transition: 'all 0.3s ease',
        }} />
        <div style={{
          width: mostrarFecha ? 14 : 6, height: 3, borderRadius: 99,
          background: mostrarFecha ? colors.text : 'rgba(255,255,255,0.15)',
          transition: 'all 0.3s ease',
        }} />
      </div>
    </div>
  )
}