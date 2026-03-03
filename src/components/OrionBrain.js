const respuestas = {
  saludo: [
    "Oh, mira quién apareció. Bienvenido de vuelta a la realidad financiera 🌌",
    "Hola. Vine preparado con consejos que probablemente ignorarás 🙃",
    "Orión a tu servicio. Aunque 'servicio' es un término muy generoso 🌠",
    "Apareciste. Qué sorpresa. ¿Vienes a ver los daños o a crear más? 💫",
    "Buenas. Soy Orión, tu asesor financiero favorito... y el único que aguanta tus gastos 🪐",
  ],
  balance_positivo: [
    "Oye, tienes balance positivo. Esto no pasa seguido, ¿eh? Disfrútalo antes de que cambie 💚",
    "Balance en verde. Claramente hiciste algo bien, aunque probablemente fue suerte 🍀",
    "Mira eso, dinero de sobra. Ya sé lo que estás pensando y la respuesta es NO 🛑",
    "Felicitaciones por no arruinarte este mes. La barra está bajísima pero igual la pasaste ✨",
  ],
  balance_negativo: [
    "Balance negativo. Técnicamente lo lograste, aunque no era el objetivo 📉",
    "Rojo. Hermoso rojo. El color favorito de las deudas 🔴",
    "Oye, el balance dice que deberías llamar a tu mamá. No por cariño, sino por dinero 📞",
    "Negativo. Respira. No es el fin del mundo. Aunque sí es el fin del mes 💀",
  ],
  gasto_alto: [
    "Esos gastos están más altos que yo en órbita. Interesante decisión de vida 🚀",
    "Veo que la categoría [CAT] está sufriendo. Igual que tu presupuesto 💸",
    "Gastaste harto en [CAT]. ¿Era necesario? No contestes, es retórica 🤔",
    "Tu mayor gasto es [CAT]. Si yo tuviese emociones, lloraría un poco 😢",
  ],
  meta_cerca: [
    "Estás cerca de tu meta '[META]'. Qué raro que algo salga bien 🎯",
    "Solo te faltan [MONTO] para '[META]'. Puedes hacerlo. Supongo 💪",
    "Un empujoncito más y '[META]' es tuya. No lo arruines ahora 🌟",
  ],
  meta_lejos: [
    "Tu meta '[META]' te mira desde lejos y te juzga 🔭",
    "Para '[META]' aún te faltan [MONTO]. Tranquilo, tienes... tiempo. Espero 📅",
    "La meta '[META]' dice que la has olvidado. Tiene razón, ¿no? 💔",
  ],
  sin_datos: [
    "No veo movimientos. O eres extremadamente organizado o simplemente no has empezado 🧐",
    "Sin transacciones. Un lienzo en blanco. Una oportunidad de no arruinarlo 🎨",
    "Vacío total. Como mi optimismo sobre tus finanzas antes de conocerte 🌑",
  ],
  consejo: [
    "Pro tip gratis: si no lo anotas, no existe. Así funciona la contabilidad cuántica 📊",
    "Regla del 50/30/20. Fácil de entender, difícil de aplicar cuando hay descuentos 🛍️",
    "Fondo de emergencia: porque el universo ama los imprevistos y tú deberías amarlos también 🛡️",
    "Automatiza el ahorro. Lo que no ves, no lo gastas. Básicamente, engáñate a ti mismo 🤖",
    "Revisa tus suscripciones. Hay una que olvidaste y está feliz de que no la recuerdes 📱",
  ],
  no_sabe: [
    "Buena pregunta. Desafortunadamente mis conocimientos sobre eso están en otra galaxia 🌌",
    "Interesante. Déjame consultar mi base de datos... Error 404: respuesta no encontrada 🤖",
    "Eso está más allá de mi órbita. Pero puedo ofrecerte sarcasmo adicional sin costo extra 🪐",
    "No tengo idea, pero si fingiera saberlo sonaría igual de convincente. ¿Lo intento? ✨",
    "Mi algoritmo de respuestas acaba de tomar vacaciones para esa pregunta específica 😴",
  ],
  pregunta_balance: [
    "Tu balance actual es [BALANCE]. [COMENTARIO]",
  ],
  pregunta_gastos: [
    "Este mes llevas [GASTOS] en gastos. [COMENTARIO]",
  ],
  pregunta_metas: [
    "Tienes [N_METAS] metas activas. [COMENTARIO]",
  ],
  pregunta_categoria: [
    "Tu mayor gasto es en [CAT] con [MONTO]. [COMENTARIO]",
  ],
}

function getRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)]
}

function getMood(pct, balance) {
  if (balance < 0) return 'angry'
  if (pct >= 90) return 'warning'
  if (pct >= 70) return 'sarcastic'
  return 'neutral'
}

export function procesarMensaje(input, { transactions, categories, metas, formatMonto }) {
  const msg = input.toLowerCase().trim()

  const totalIncome = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const totalSpent = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0)
  const balance = totalIncome - totalSpent
  const pct = totalIncome > 0 ? Math.min(Math.round((totalSpent / totalIncome) * 100), 100) : 0
  const catMayorGasto = categories.filter(c => c.spent > 0).sort((a, b) => b.spent - a.spent)[0]
  const metasActivas = metas.filter(m => m.current < m.target)

  // Detectar intención
  const esBalance = /balance|dinero|plata|cuánto tengo|saldo|cuanto tengo/.test(msg)
  const esGastos = /gast|cuánto gast|gaste|gasté|cuanto gast/.test(msg)
  const esMetas = /meta|ahorro|objetivo|cuántas metas|cuanto me falta/.test(msg)
  const esCategoria = /categoría|categoria|más gasto|mayor gasto|donde gasto|dónde gasto/.test(msg)
  const esConsejo = /consejo|tip|recomend|ayuda|qué hago|que hago|sugerencia/.test(msg)
  const esSaludo = /hola|buenas|hey|saludos|qué tal|que tal|cómo estás|como estas/.test(msg)

  let texto = ''
  let mood = getMood(pct, balance)

  if (transactions.length === 0) {
    texto = getRandom(respuestas.sin_datos)
    mood = 'thinking'
  } else if (esSaludo) {
    texto = getRandom(respuestas.saludo)
    mood = 'sarcastic'
  } else if (esBalance) {
    const comentario = balance > 0
      ? getRandom(respuestas.balance_positivo)
      : getRandom(respuestas.balance_negativo)
    texto = `Tu balance es **${formatMonto(balance)}**. ${comentario}`
    mood = balance > 0 ? 'happy' : 'angry'
  } else if (esGastos) {
    const comentario = pct > 70
      ? getRandom(respuestas.gasto_alto).replace('[CAT]', catMayorGasto?.name || 'varias categorías')
      : getRandom(respuestas.consejo)
    texto = `Llevas **${formatMonto(totalSpent)}** gastados este mes (${pct}% de tus ingresos). ${comentario}`
    mood = pct > 70 ? 'warning' : 'sarcastic'
  } else if (esMetas) {
    if (metasActivas.length === 0) {
      texto = `No tienes metas activas. Sin objetivos, el dinero simplemente... desaparece. Coincidencia? 🌀`
      mood = 'sarcastic'
    } else {
      const metaCercana = [...metasActivas].sort((a, b) => (b.current / b.target) - (a.current / a.target))[0]
      const pctMeta = Math.round((metaCercana.current / metaCercana.target) * 100)
      const falta = metaCercana.target - metaCercana.current
      const plantilla = pctMeta > 60 ? getRandom(respuestas.meta_cerca) : getRandom(respuestas.meta_lejos)
      texto = plantilla
        .replace('[META]', metaCercana.name)
        .replace('[MONTO]', formatMonto(falta))
      mood = pctMeta > 60 ? 'happy' : 'thinking'
    }
  } else if (esCategoria) {
    if (!catMayorGasto) {
      texto = `Sin gastos registrados por categoría. Un misterio financiero 🔍`
      mood = 'thinking'
    } else {
      texto = `Tu mayor gasto es en **${catMayorGasto.name}** con **${formatMonto(catMayorGasto.spent)}**. ${getRandom(respuestas.gasto_alto).replace('[CAT]', catMayorGasto.name)}`
      mood = 'sarcastic'
    }
  } else if (esConsejo) {
    texto = getRandom(respuestas.consejo)
    mood = 'neutral'
  } else {
    texto = getRandom(respuestas.no_sabe)
    mood = 'thinking'
  }

  return { texto, mood }
}