const consejos = {
  ahorro: [
    { titulo: 'Regla del 50/30/20', texto: 'Destina 50% de tus ingresos a necesidades, 30% a gustos y 20% a ahorro. Simple y efectivo.', icon: '📊' },
    { titulo: 'Fondo de emergencia', texto: 'Intenta tener 3 a 6 meses de gastos guardados para imprevistos. Es tu red de seguridad financiera.', icon: '🛡️' },
    { titulo: 'Automatiza el ahorro', texto: 'Separa el dinero para ahorro apenas recibes tu sueldo, antes de gastar. Lo que no ves, no lo gastas.', icon: '⚡' },
    { titulo: 'El poder del interés compuesto', texto: 'Ahorrar $10.000 al día durante 10 años puede convertirse en mucho más gracias al interés compuesto.', icon: '📈' },
    { titulo: 'Pequeños ahorros', texto: 'Reducir un gasto pequeño diario puede significar más de $300.000 al año. Los detalles importan.', icon: '🔍' },
  ],
  gastos: [
    { titulo: 'Lista de compras', texto: 'Ir al supermercado con lista reduce el gasto hasta un 30%. Lo que no planificas, lo compras de más.', icon: '📝' },
    { titulo: 'Regla de las 24 horas', texto: 'Para compras no esenciales, espera 24 horas antes de decidir. Muchos impulsos desaparecen solos.', icon: '⏰' },
    { titulo: 'Gastos hormiga', texto: 'Café, snacks, suscripciones olvidadas — los gastos pequeños y frecuentes suelen ser los más peligrosos.', icon: '🐜' },
    { titulo: 'Compra genérico', texto: 'Los productos de marca blanca suelen tener la misma calidad que las marcas conocidas a menor precio.', icon: '🏷️' },
    { titulo: 'Revisa tus suscripciones', texto: 'Una vez al mes revisa todas tus suscripciones. Es probable que estés pagando por algo que no usas.', icon: '📱' },
  ],
  inversion: [
    { titulo: 'Diversifica', texto: 'No pongas todos los huevos en una canasta. Distribuir el dinero en distintos instrumentos reduce el riesgo.', icon: '🥚' },
    { titulo: 'Invierte en ti mismo', texto: 'Aprender nuevas habilidades puede aumentar tus ingresos más que cualquier inversión financiera.', icon: '🧠' },
    { titulo: 'Largo plazo', texto: 'Las inversiones a largo plazo históricamente superan a las especulaciones de corto plazo. La paciencia paga.', icon: '🌱' },
    { titulo: 'Inflación', texto: 'El dinero parado pierde valor con la inflación. Invertir, aunque sea poco, protege tu poder adquisitivo.', icon: '💹' },
    { titulo: 'Empieza hoy', texto: 'El mejor momento para invertir fue ayer. El segundo mejor momento es hoy. No esperes el momento perfecto.', icon: '🚀' },
  ],
  mentalidad: [
    { titulo: 'Activo vs pasivo', texto: 'Un activo te genera dinero. Un pasivo te lo quita. Pregúntate siempre: ¿esto es un activo o un pasivo?', icon: '⚖️' },
    { titulo: 'Precio vs valor', texto: 'El precio es lo que pagas. El valor es lo que recibes. No siempre lo más caro tiene más valor.', icon: '💎' },
    { titulo: 'Dinero como herramienta', texto: 'El dinero no es un fin, es un medio. Úsalo para construir la vida que quieres, no para impresionar a otros.', icon: '🔧' },
    { titulo: 'Educación financiera', texto: 'Dedicar 30 minutos a la semana a aprender sobre finanzas puede cambiar completamente tu relación con el dinero.', icon: '📚' },
    { titulo: 'Deudas buenas vs malas', texto: 'Una deuda que te genera ingresos puede ser buena. Una deuda que financia consumo suele ser mala.', icon: '🎯' },
  ],
}

// Consejos contextuales según situación financiera
export function getConsejoContextual({ pct, balance, totalIncome, categories }) {
  if (totalIncome === 0) {
    return {
      titulo: '¡Registra tu primer ingreso!',
      texto: 'Comienza agregando tus ingresos para que StarBudget pueda ayudarte a gestionar mejor tus finanzas.',
      icon: '💡',
      color: '#4ECDC4',
    }
  }

  if (pct >= 90) {
    return {
      titulo: 'Zona de peligro 🚨',
      texto: 'Has gastado más del 90% de tus ingresos. Considera pausar gastos no esenciales hasta el próximo mes.',
      icon: '🚨',
      color: '#FF6B6B',
    }
  }

  if (pct >= 70) {
    return {
      titulo: 'Cuidado con los gastos',
      texto: 'Vas por el 70% del presupuesto. Revisa si hay gastos que puedes evitar antes de fin de mes.',
      icon: '⚠️',
      color: '#FFA500',
    }
  }

  const catSobrePasada = categories?.find(c => c.budget > 0 && c.spent > c.budget)
  if (catSobrePasada) {
    return {
      titulo: `${catSobrePasada.icon} ${catSobrePasada.nombre} excedida`,
      texto: `Superaste el presupuesto de ${catSobrePasada.name}. Intenta compensar reduciendo en otra categoría.`,
      icon: '📊',
      color: '#FF9F43',
    }
  }

  if (balance > totalIncome * 0.5) {
    return {
      titulo: '¡Excelente balance! 🌟',
      texto: 'Tienes más del 50% de tus ingresos disponibles. Es un buen momento para abonar a una meta de ahorro.',
      icon: '🌟',
      color: '#4ECDC4',
    }
  }

  // Consejo del día — rota cada día
  const dia = new Date().getDate()
  const todasCategorias = Object.values(consejos).flat()
  const consejo = todasCategorias[dia % todasCategorias.length]

  return {
    ...consejo,
    color: '#C8C0E8',
  }
}

export default consejos