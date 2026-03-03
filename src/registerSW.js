export function registerSW() {
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', async () => {
      try {
        const reg = await navigator.serviceWorker.register('/sw.js', {
          scope: '/'
        })
        console.log('StarBudget SW registrado:', reg.scope)

        // Detectar actualizaciones
        reg.addEventListener('updatefound', () => {
          const newWorker = reg.installing
          newWorker?.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              console.log('Nueva versión disponible')
            }
          })
        })
      } catch (err) {
        console.error('Error registrando SW:', err)
      }
    })
  }
}