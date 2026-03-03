import { createContext, useContext, useState, useEffect } from 'react'

const AppContext = createContext()

const starColorOptions = [
  { name: 'Blanco', value: '#FFFFFF' },
  { name: 'Dorado', value: '#FFD93D' },
  { name: 'Azul hielo', value: '#4ECDC4' },
  { name: 'Violeta', value: '#C8C0E8' },
  { name: 'Rosa', value: '#FF6B9D' },
  { name: 'Aleatorio', value: 'random' },
]

const themeOptions = [
  { 
    name: 'Default', 
    value: 'default',
    colors: { primary: '#4ECDC4', accent: '#FFD93D', danger: '#FF6B6B' }
  },
  { 
    name: 'Retro', 
    value: 'retro',
    colors: { primary: '#FF6D5B', accent: '#FFE66D', danger: '#95E1D3' }
  },
  { 
    name: 'Neon', 
    value: 'neon',
    colors: { primary: '#00FF9F', accent: '#FF006E', danger: '#FFBE0B' }
  },
  { 
    name: 'Pastel', 
    value: 'pastel',
    colors: { primary: '#C8B8DB', accent: '#F4CCCC', danger: '#B4E7FF' }
  },
  { 
    name: 'Oscuro', 
    value: 'dark',
    colors: { primary: '#7C3AED', accent: '#EC4899', danger: '#EF4444' }
  },
]

const monedaOptions = [
  { name: 'Peso chileno', code: 'CLP', symbol: '$', locale: 'es-CL' },
  { name: 'Dólar', code: 'USD', symbol: 'USD$', locale: 'en-US' },
  { name: 'Euro', code: 'EUR', symbol: '€', locale: 'de-DE' },
  { name: 'Libra', code: 'GBP', symbol: '£', locale: 'en-GB' },
  { name: 'Peso mexicano', code: 'MXN', symbol: 'MX$', locale: 'es-MX' },
  { name: 'Peso argentino', code: 'ARS', symbol: 'AR$', locale: 'es-AR' },
]

const defaultCategories = [
  { name: 'Vivienda', icon: '🏠', color: '#E8D5B7', budget: 0 },
  { name: 'Alimentación', icon: '🛒', color: '#B7D5C8', budget: 0 },
  { name: 'Transporte', icon: '🚗', color: '#C8C0E8', budget: 0 },
  { name: 'Ocio', icon: '🎬', color: '#E8C0C0', budget: 0 },
  { name: 'Salud', icon: '💊', color: '#C0DCE8', budget: 0 },
  { name: 'Educación', icon: '📚', color: '#B7C8E8', budget: 0 },
  { name: 'Servicios', icon: '⚡', color: '#E8E8B7', budget: 0 },
  { name: 'Ahorros', icon: '⭐', color: '#FFD93D', budget: 0 },
]

const CATEGORIAS_REQUERIDAS = [
  { name: 'Vivienda', icon: '🏠', color: '#E8D5B7', budget: 0 },
  { name: 'Alimentación', icon: '🛒', color: '#B7D5C8', budget: 0 },
  { name: 'Transporte', icon: '🚗', color: '#C8C0E8', budget: 0 },
  { name: 'Ocio', icon: '🎬', color: '#E8C0C0', budget: 0 },
  { name: 'Salud', icon: '💊', color: '#C0DCE8', budget: 0 },
  { name: 'Educación', icon: '📚', color: '#B7C8E8', budget: 0 },
  { name: 'Servicios', icon: '⚡', color: '#E8E8B7', budget: 0 },
  { name: 'Ahorros', icon: '⭐', color: '#FFD93D', budget: 0 },
]

export { starColorOptions, monedaOptions, themeOptions }

function loadUserData(userId) {
  try {
    const saved = localStorage.getItem(`starbudget_data_${userId}`)
    if (saved) {
      const data = JSON.parse(saved)

      // Migración — agregar categorías nuevas si no existen
      const nombresExistentes = data.categories?.map(c => c.name) || []
      const faltantes = CATEGORIAS_REQUERIDAS.filter(c => !nombresExistentes.includes(c.name))
      if (faltantes.length > 0) {
        const sinAhorros = (data.categories || []).filter(c => c.name !== 'Ahorros')
        const ahorros = (data.categories || []).find(c => c.name === 'Ahorros')
        data.categories = [
          ...sinAhorros,
          ...faltantes.filter(c => c.name !== 'Ahorros'),
          ...(ahorros ? [ahorros] : []),
        ]
      }

      // Migración listas de compras antiguas → nueva estructura
      if (!data.shoppingLists) {
        data.shoppingLists = [
          {
            id: 'default',
            nombre: 'Lista general',
            icon: '🛒',
            color: '#4ECDC4',
            items: data.shoppingList || [],
            createdAt: Date.now(),
          }
        ]
        delete data.shoppingList
      }

      return data
    }
  } catch (e) { }
  return null
}

function saveUserData(userId, data) {
  try {
    localStorage.setItem(`starbudget_data_${userId}`, JSON.stringify(data))
  } catch (e) { }
}

export function AppProvider({ children, userId }) {
  const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const [darkMode, setDarkMode] = useState(systemDark)
  const [starColor, setStarColor] = useState('#FFFFFF')
  const [theme, setTheme] = useState('default')
  const [moneda, setMoneda] = useState(monedaOptions[0])

  const savedData = userId ? loadUserData(userId) : null

  const [transactions, setTransactions] = useState(savedData?.transactions ?? [])
  const [gastos, setGastos] = useState(savedData?.gastos ?? [])
  const [ingresos, setIngresos] = useState(savedData?.ingresos ?? [])
  const [metas, setMetas] = useState(savedData?.metas ?? [])
  const [shoppingHistory, setShoppingHistory] = useState(savedData?.shoppingHistory ?? [])
  const [shoppingLists, setShoppingLists] = useState(savedData?.shoppingLists ?? [
    { id: 'default', nombre: 'Lista general', icon: '🛒', color: '#4ECDC4', items: [], createdAt: Date.now() }
  ])
  const [categories, setCategories] = useState(savedData?.categories ?? defaultCategories)
  const [orionRequest, setOrionRequest] = useState(null)
  const [lastSync, setLastSync] = useState(savedData?.lastSync ?? null)
  const [streak, setStreak] = useState(() => {
    try { return parseInt(localStorage.getItem(`starbudget_streak_${userId}`) || '0', 10) } catch { return 0 }
  })

  const tiposIngreso = [
    { name: 'Salario mensual', icon: '💰' },
    { name: 'Ingreso extra / freelance', icon: '💻' },
    { name: 'Transferencias recibidas', icon: '📲' },
    { name: 'Otros', icon: '✨' },
  ]

  useEffect(() => {
    if (!userId) return
    saveUserData(userId, {
      transactions, gastos, ingresos,
      metas, shoppingHistory, shoppingLists, categories,
      lastSync,
    })
  }, [transactions, gastos, ingresos, metas, shoppingHistory, shoppingLists, categories, userId, lastSync])

  const formatMonto = (amount) => {
    return `${moneda.symbol} ${Math.abs(amount).toLocaleString(moneda.locale)}`
  }

  const addTransaction = (transaction) => {
    setTransactions(prev => [transaction, ...prev])
  }

  const addGasto = (gasto) => {
    setGastos(prev => [gasto, ...prev])
    addTransaction({
      desc: gasto.desc, cat: gasto.cat,
      amount: -gasto.amount, date: gasto.date, icon: gasto.icon,
    })

    // Streak & proactive Orion: compute directly from current state values
    const cat = categories.find(c => c.name === gasto.cat)
    const budget = cat?.budget ?? 0
    if (budget > 0) {
      // Sum all previous gastos for this category + new one
      const gastadoAntes = gastos
        .filter(g => g.cat === gasto.cat)
        .reduce((s, g) => s + g.amount, 0)
      const nuevoTotal = gastadoAntes + gasto.amount

      if (nuevoTotal > budget) {
        const newStreak = 0
        setStreak(newStreak)
        try { localStorage.setItem(`starbudget_streak_${userId}`, '0') } catch { }
        setOrionRequest(`¡Alerta! El usuario acaba de exceder el presupuesto de ${gasto.cat} con un gasto de $${gasto.amount.toLocaleString('es-CL')} en "${gasto.desc}". Comenta esto de forma breve y sarcástica (máximo 2 oraciones) como si fueras Orión.`)
      } else {
        const newStreak = streak + 1
        setStreak(newStreak)
        try { localStorage.setItem(`starbudget_streak_${userId}`, String(newStreak)) } catch { }
      }
    }
  }

  const addIngreso = (ingreso) => {
    setIngresos(prev => [ingreso, ...prev])
    addTransaction({
      desc: ingreso.desc, cat: ingreso.cat,
      amount: ingreso.amount, date: ingreso.date, icon: ingreso.icon,
    })
  }

  const addAhorro = (meta, monto) => {
    addTransaction({
      desc: `Ahorro — ${meta.name}`,
      cat: 'Ahorros',
      amount: -monto,
      date: new Date().toLocaleDateString('es-CL'),
      icon: meta.icon,
    })
    setMetas(prev => prev.map(m =>
      m.name === meta.name
        ? { ...m, current: Math.min(m.current + monto, m.target) }
        : m
    ))
  }

  const addMeta = (meta) => setMetas(prev => [...prev, meta])

  const addShoppingTrip = (total, items, listaNombre) => {
    const trip = {
      date: new Date().toLocaleDateString(moneda.locale),
      lista: listaNombre || 'Lista general',
      total, items,
    }
    setShoppingHistory(prev => [trip, ...prev])
    addTransaction({
      desc: `Compra — ${listaNombre || 'supermercado'}`,
      cat: 'Alimentación',
      amount: -total,
      date: new Date().toLocaleDateString('es-CL'),
      icon: '🛒',
    })
  }

  const deleteTransaction = (index) => {
    setTransactions(prev => prev.filter((_, i) => i !== index))
  }

  const deleteGasto = (index) => {
    const gasto = gastos[index]
    setGastos(prev => prev.filter((_, i) => i !== index))
    setTransactions(prev => {
      const idx = prev.findIndex(t =>
        t.desc === gasto.desc &&
        t.amount === -gasto.amount &&
        t.cat === gasto.cat
      )
      if (idx === -1) return prev
      return prev.filter((_, i) => i !== idx)
    })
  }

  const deleteIngreso = (index) => {
    const ingreso = ingresos[index]
    setIngresos(prev => prev.filter((_, i) => i !== index))
    setTransactions(prev => {
      const idx = prev.findIndex(t =>
        t.desc === ingreso.desc &&
        t.amount === ingreso.amount &&
        t.cat === ingreso.cat
      )
      if (idx === -1) return prev
      return prev.filter((_, i) => i !== idx)
    })
  }

  const deleteMeta = (index) => setMetas(prev => prev.filter((_, i) => i !== index))

  const updateBudget = (catName, budget) => {
    setCategories(prev => prev.map(c =>
      c.name === catName ? { ...c, budget } : c
    ))
  }

  const editGasto = (index, updatedGasto) => {
    setGastos(prev => prev.map((g, i) => i === index ? updatedGasto : g))
    setTransactions(prev => {
      const idx = prev.findIndex(t =>
        prev[i]?.desc === gastos[index]?.desc &&
        t.amount === -gastos[index]?.amount &&
        t.cat === gastos[index]?.cat
      )
      if (idx === -1) return prev
      return prev.map((t, i) => i === idx ? {
        desc: updatedGasto.desc,
        cat: updatedGasto.cat,
        amount: -updatedGasto.amount,
        date: updatedGasto.date,
        icon: updatedGasto.icon,
        note: updatedGasto.note,
      } : t)
    })
  }

  const editIngreso = (index, updatedIngreso) => {
    setIngresos(prev => prev.map((i, idx) => idx === index ? updatedIngreso : i))
    setTransactions(prev => {
      const idx = prev.findIndex(t =>
        t.desc === ingresos[index]?.desc &&
        t.amount === ingresos[index]?.amount &&
        t.cat === ingresos[index]?.cat
      )
      if (idx === -1) return prev
      return prev.map((t, i) => i === idx ? {
        desc: updatedIngreso.desc,
        cat: updatedIngreso.cat,
        amount: updatedIngreso.amount,
        date: updatedIngreso.date,
        icon: updatedIngreso.icon,
        note: updatedIngreso.note,
      } : t)
    })
  }

  const duplicateGasto = (index) => {
    const gasto = gastos[index]
    const newGasto = {
      ...gasto,
      desc: `${gasto.desc} (copia)`,
      date: new Date().toLocaleDateString('es-CL'),
    }
    setGastos(prev => [newGasto, ...prev])
    addTransaction({
      desc: newGasto.desc,
      cat: newGasto.cat,
      amount: -newGasto.amount,
      date: newGasto.date,
      icon: newGasto.icon,
      note: newGasto.note,
    })
  }

  const duplicateIngreso = (index) => {
    const ingreso = ingresos[index]
    const newIngreso = {
      ...ingreso,
      desc: `${ingreso.desc} (copia)`,
      date: new Date().toLocaleDateString('es-CL'),
    }
    setIngresos(prev => [newIngreso, ...prev])
    addTransaction({
      desc: newIngreso.desc,
      cat: newIngreso.cat,
      amount: newIngreso.amount,
      date: newIngreso.date,
      icon: newIngreso.icon,
      note: newIngreso.note,
    })
  }

  const syncBackup = () => {
    const timestamp = new Date().toISOString()
    const backupKey = `starbudget_backup_${userId}_${timestamp}`
    try {
      const backupData = {
        transactions, gastos, ingresos, metas, shoppingHistory, shoppingLists, categories,
        timestamp,
      }
      localStorage.setItem(backupKey, JSON.stringify(backupData))
      setLastSync(timestamp)
      localStorage.setItem(`starbudget_lastsync_${userId}`, timestamp)
      return { success: true, timestamp }
    } catch (e) {
      return { success: false, error: e.message }
    }
  }

  // ── Funciones de listas de compras ──
  const createShoppingList = (nombre, icon, color) => {
    const newList = {
      id: Date.now().toString(),
      nombre, icon, color,
      items: [],
      createdAt: Date.now(),
    }
    setShoppingLists(prev => [...prev, newList])
    return newList.id
  }

  const deleteShoppingList = (listId) => {
    setShoppingLists(prev => prev.filter(l => l.id !== listId))
  }

  const updateShoppingList = (listId, datos) => {
    setShoppingLists(prev => prev.map(l =>
      l.id === listId ? { ...l, ...datos } : l
    ))
  }

  const addShoppingItem = (listId, item) => {
    setShoppingLists(prev => prev.map(l =>
      l.id === listId ? { ...l, items: [...l.items, item] } : l
    ))
  }

  const toggleShoppingItem = (listId, index) => {
    setShoppingLists(prev => prev.map(l =>
      l.id === listId
        ? { ...l, items: l.items.map((item, i) => i === index ? { ...item, done: !item.done } : item) }
        : l
    ))
  }

  const removeShoppingItem = (listId, index) => {
    setShoppingLists(prev => prev.map(l =>
      l.id === listId
        ? { ...l, items: l.items.filter((_, i) => i !== index) }
        : l
    ))
  }

  const clearBoughtItems = (listId) => {
    setShoppingLists(prev => prev.map(l =>
      l.id === listId
        ? { ...l, items: l.items.filter(item => !item.done) }
        : l
    ))
  }

  const categoriesWithSpent = categories.map(cat => ({
    ...cat,
    spent: cat.name === 'Ahorros'
      ? transactions
        .filter(t => t.cat === 'Ahorros' && t.amount < 0)
        .reduce((sum, t) => sum + Math.abs(t.amount), 0)
      : gastos
        .filter(g => g.cat === cat.name)
        .reduce((sum, g) => sum + g.amount, 0)
  }))

  return (
    <AppContext.Provider value={{
      transactions, gastos, ingresos, metas,
      shoppingHistory, shoppingLists, categories: categoriesWithSpent,
      tiposIngreso, darkMode, setDarkMode,
      starColor, setStarColor, starColorOptions,
      theme, setTheme, themeOptions,
      moneda, setMoneda, monedaOptions,
      formatMonto,
      orionRequest, setOrionRequest,
      streak, lastSync,
      addTransaction, addGasto, addIngreso,
      addAhorro, addMeta, addShoppingTrip,
      createShoppingList, deleteShoppingList, updateShoppingList,
      addShoppingItem, toggleShoppingItem,
      removeShoppingItem, clearBoughtItems,
      deleteTransaction, deleteGasto,
      deleteIngreso, deleteMeta, updateBudget,
      editGasto, editIngreso, duplicateGasto, duplicateIngreso,
      syncBackup,
    }}>
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  return useContext(AppContext)
}