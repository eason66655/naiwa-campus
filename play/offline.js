const cacheName = 'naiwa-play-5c8223aa'
const game = new URL('./', self.location.href).href
self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.add(game)))
})
self.addEventListener('fetch', event => {
  if (event.request.mode !== 'navigate' || event.request.url !== game) return
  event.respondWith(caches.open(cacheName).then(async cache => (await cache.match(game)) || fetch(event.request)))
})
