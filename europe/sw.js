// Hold the line: offline copy of the page, and daily reminders. Only touches its own cache.
const C='htl-v1';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','manifest.webmanifest'])).catch(()=>{}));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('htl-')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;const page=e.request.mode==='navigate';
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const c=r.clone();caches.open(C).then(x=>x.put(page?'./':e.request,c))}return r}).catch(()=>caches.match(page?'./':e.request).then(r=>r||Response.error())))});
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){}e.waitUntil(self.registration.showNotification(d.title||'Hold the line',{body:d.body||'Your turn is ready.',icon:'../icons/icon-192.png',badge:'../icons/icon-192.png',tag:'htl-turn',renotify:true}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=self.registration.scope;e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs)if(c.url.startsWith(u)&&'focus' in c)return c.focus();return clients.openWindow(u)}))});
