import { useMemo } from 'react'

export const LOGROS = [
  // Ingresos
  { id: 'primer_ingreso', icon: '💰', nombre: 'Primer ingreso', desc: 'Registraste tu primer ingreso', categoria: 'ingresos' },
  { id: 'ingreso_millon', icon: '🤑', nombre: 'Millonario estelar', desc: 'Acumulaste más de $1.000.000 en ingresos', categoria: 'ingresos' },
  { id: 'ingreso_5millones', icon: '👑', nombre: 'Rey del universo', desc: 'Acumulaste más de $5.000.000 en ingresos', categoria: 'ingresos' },

  // Gastos
  { id: 'primer_gasto', icon: '💸', nombre: 'Primera víctima', desc: 'Registraste tu primer gasto', categoria: 'gastos' },
  { id: 'sin_exceder', icon: '🛡️', nombre: 'Guardián del presupuesto', desc: 'Terminaste un mes sin exceder ningún presupuesto', categoria: 'gastos' },

  // Metas
  { id: 'primera_meta', icon: '🎯', nombre: 'Soñador estelar', desc: 'Creaste tu primera meta de ahorro', categoria: 'metas' },
  { id: 'meta_alcanzada', icon: '🏆', nombre: '¡Lo lograste!', desc: 'Alcanzaste una meta de ahorro', categoria: 'metas' },
  { id: 'tres_metas', icon: '🚀', nombre: 'Multimeta', desc: 'Tienes 3 o más metas activas', categoria: 'metas' },
  { id: 'meta_grande', icon: '🌟', nombre: 'Gran sueño', desc: 'Creaste una meta de más de $1.000.000', categoria: 'metas' },

  // Ahorro
  { id: 'primer_ahorro', icon: '⭐', nombre: 'Primer ahorro', desc: 'Hiciste tu primer abono a una meta', categoria: 'ahorro' },
  { id: 'ahorro_500k', icon: '🌙', nombre: 'Ahorrador lunar', desc: 'Acumulaste $500.000 en ahorros', categoria: 'ahorro' },
  { id: 'ahorro_millon', icon: '🌌', nombre: 'Ahorrador galáctico', desc: 'Acumulaste $1.000.000 en ahorros', categoria: 'ahorro' },

  // Compras
  { id: 'primera_compra', icon: '🛒', nombre: 'Cazador de ofertas', desc: 'Finalizaste tu primera compra', categoria: 'compras' },
  { id: 'cinco_compras', icon: '🏪', nombre: 'Cliente frecuente', desc: 'Finalizaste 5 compras', categoria: 'compras' },

  // Balance
  { id: 'balance_positivo', icon: '📈', nombre: 'En números verdes', desc: 'Mantuviste balance positivo', categoria: 'balance' },
  { id: 'balance_500k', icon: '💎', nombre: 'Diamante estelar', desc: 'Alcanzaste un balance de $500.000', categoria: 'balance' },

  // Anti-Logros
  { id: 'anti_agujero_negro', icon: '🕳️', nombre: 'Agujero Negro', desc: 'Gastaste más de lo que ingresaste', categoria: 'anti-logros', isNegative: true },
  { id: 'anti_meteorito', icon: '☄️', nombre: 'Meteorito', desc: 'Destruiste tu presupuesto de ocio', categoria: 'anti-logros', isNegative: true },
  { id: 'anti_materia_oscura', icon: '🌌', nombre: 'Materia Oscura', desc: 'Gastos misteriosos y excesivos', categoria: 'anti-logros', isNegative: true },
]

export function calcularLogros({ transactions, metas, shoppingHistory }) {
  const desbloqueados = []

  const totalIncome = transactions.filter(t => t.amount > 0).reduce((s, t) => s + t.amount, 0)
  const totalSpent = transactions.filter(t => t.amount < 0).reduce((s, t) => s + Math.abs(t.amount), 0)
  const balance = totalIncome - totalSpent
  const totalAhorrado = transactions.filter(t => t.cat === 'Ahorros').reduce((s, t) => s + Math.abs(t.amount), 0)
  const ingresos = transactions.filter(t => t.amount > 0)
  const gastos = transactions.filter(t => t.amount < 0)

  if (ingresos.length >= 1) desbloqueados.push('primer_ingreso')
  if (totalIncome >= 1000000) desbloqueados.push('ingreso_millon')
  if (totalIncome >= 5000000) desbloqueados.push('ingreso_5millones')
  if (gastos.length >= 1) desbloqueados.push('primer_gasto')
  if (metas.length >= 1) desbloqueados.push('primera_meta')
  if (metas.some(m => m.current >= m.target)) desbloqueados.push('meta_alcanzada')
  if (metas.length >= 3) desbloqueados.push('tres_metas')
  if (metas.some(m => m.target >= 1000000)) desbloqueados.push('meta_grande')
  if (totalAhorrado > 0) desbloqueados.push('primer_ahorro')
  if (totalAhorrado >= 500000) desbloqueados.push('ahorro_500k')
  if (totalAhorrado >= 1000000) desbloqueados.push('ahorro_millon')
  if (shoppingHistory.length >= 1) desbloqueados.push('primera_compra')
  if (shoppingHistory.length >= 5) desbloqueados.push('cinco_compras')
  if (balance > 0) desbloqueados.push('balance_positivo')
  if (balance >= 500000) desbloqueados.push('balance_500k')

  // Anti-logros logic
  if (gastos.length > 0 && totalSpent > totalIncome && totalIncome > 0) desbloqueados.push('anti_agujero_negro')
  const gastoOcio = gastos.filter(g => g.cat === 'Ocio').reduce((s, g) => s + Math.abs(g.amount), 0)
  if (gastoOcio > (totalIncome > 0 ? totalIncome * 0.3 : 100000)) desbloqueados.push('anti_meteorito')
  if (totalSpent > (totalIncome > 0 ? totalIncome * 0.8 : 200000)) desbloqueados.push('anti_materia_oscura')

  return desbloqueados
}

export function calcularNivel({ transactions, metas, shoppingHistory }) {
  const desbloqueados = calcularLogros({ transactions, metas, shoppingHistory })
  const cantidad = desbloqueados.length
  const total = LOGROS.length

  if (cantidad === 0) return { nivel: 1, nombre: 'Aprendiz Estelar', icon: '🌱', color: '#B7D5C8', siguiente: 3 }
  if (cantidad < 3) return { nivel: 2, nombre: 'Explorador Cósmico', icon: '🔭', color: '#4ECDC4', siguiente: 6 }
  if (cantidad < 6) return { nivel: 3, nombre: 'Navegante Estelar', icon: '🚀', color: '#C8C0E8', siguiente: 9 }
  if (cantidad < 9) return { nivel: 4, nombre: 'Guardián Galáctico', icon: '🛡️', color: '#FFD93D', siguiente: 12 }
  if (cantidad < 12) return { nivel: 5, nombre: 'Maestro del Universo', icon: '👑', color: '#FF9F43', siguiente: total }
  return { nivel: 6, nombre: 'Leyenda Intergaláctica', icon: '🌌', color: '#FF6B9D', siguiente: total }
}