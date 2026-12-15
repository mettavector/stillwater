// Bump the cache on shell changes. Let open sessions finish on their current version.
const scope=self.registration.scope
const prefix='stillwater:'+scope+':',version=prefix+'4'
const shell=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png',
 'stream.js','water-mixes.js','shuffle.js','landscape.js','timer.js','leaves.js','ui.js','browser.js']
self.addEventListener('install',e=>e.waitUntil(caches.open(version).then(cache=>cache.addAll(shell))))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==version)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(scope))return
 e.respondWith(caches.open(version).then(async cache=>
   await cache.match(e.request,{ignoreSearch:true})||fetch(e.request)))
})
self.addEventListener('notificationclick',e=>{
 e.notification.close()
 e.waitUntil((async()=>{
   const tabs=await self.clients.matchAll({type:'window'})
   const page=tabs.find(t=>t.url.startsWith(scope))
   return page?page.focus():self.clients.openWindow(scope)
 })())
})
