const CACHE='ai-agit-offline-v1';const OFFLINE='/offline.html';
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll([OFFLINE,'/offline.css','/icons/icon-192.png'])));self.skipWaiting();});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('ai-agit-offline-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
// Never cache API responses, authentication, applicant records, or the admin document.
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(url.origin!==self.location.origin)return;if(url.pathname==='/offline.css'){event.respondWith(caches.match('/offline.css').then(cached=>cached||fetch(event.request)));return;}if(event.request.mode!=='navigate')return;event.respondWith(fetch(event.request).catch(()=>caches.match(OFFLINE)));});
