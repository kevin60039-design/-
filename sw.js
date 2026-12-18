// Retire only the obsolete V0.4 worker cache, never game saves or other caches.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 await caches.delete('mistwood-v04-pwa-2');
 await self.clients.claim();
 await self.registration.unregister();
})()));
