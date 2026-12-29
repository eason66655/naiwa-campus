// Local navigation only. Never intercept Vite modules, other apps' routes, or saves.
const backup = '/naiwa-local-backup.html'
const cacheName = 'naiwa-local-launch-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const response = await fetch(backup, { cache: 'no-store' })
      if (!response.ok || response.headers.get('X-Naiwa-Backup') !== '1') {
        throw new Error('Could not load the portable campus game')
      }
      const cache = await caches.open(cacheName)
      await cache.put(backup, response)
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('fetch', (event) => {
  const request = event.request
  if (request.mode !== 'navigate' || request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || !['/', '/index.html'].includes(url.pathname)) return
  event.respondWith(
    fetch(request).catch(async (err) => {
      const page = await caches.match(backup, { cacheName })
      if (!page) throw err
      return page
    }),
  )
})
