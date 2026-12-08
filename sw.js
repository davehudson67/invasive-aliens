// Offline support: network first for the page, cache fallback.
const C='ia-v2',FILES=['./','index.html','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim()});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
 e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(C).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('index.html'))))});
// Daily turn reminders (web push).
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch(_){d={title:'Your turn is ready',body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'Invasive Aliens',{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/icon-192.png',tag:'ia-turn',renotify:true,data:{url:d.url||'./'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL((e.notification.data&&e.notification.data.url)||'./',self.location.href).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs)if(c.url.startsWith(self.registration.scope)&&'focus' in c)return c.focus();return clients.openWindow(u)}))});
