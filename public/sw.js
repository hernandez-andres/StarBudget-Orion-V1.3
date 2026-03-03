const CACHE_NAME = 'starbudget-v3'
const STATIC_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
]

// Instalación — cachear assets estáticos
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS)
    })
  )
  self.skipWaiting()
})

// Activación — limpiar caches viejos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    })
  )
  self.clients.claim()
})

// Fetch — estrategia network first, cache como fallback
self.addEventListener('fetch', (event) => {
  // No cachear llamadas a la API de Anthropic
  if (event.request.url.includes('api.anthropic.com')) return

  event.respondWith(
    fetch(event.request)
      .then((response) => {
        // Guardar copia en cache si es válida
        if (response && response.status === 200 && response.type === 'basic') {
          const responseClone = response.clone()
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone)
          })
        }
        return response
      })
      .catch(() => {
        // Si falla la red, usar cache
        return caches.match(event.request).then((cached) => {
          if (cached) return cached
          // Fallback para navegación
          if (event.request.mode === 'navigate') {
            return caches.match('/index.html')
          }
        })
      })
  )
})

// Mensaje para forzar actualización
self.addEventListener('message', (event) => {
  if (event.data === 'skipWaiting') {
    self.skipWaiting()
  }
})