const V='mtm-shell-1.0.0';
const SHELL=['./','index.html','icon-180.png','icon-192.png','logo.png','logo@2x.png','favicon-48.png'];

self.addEventListener('install',event=>{
  event.waitUntil(
    caches.open(V)
      .then(cache=>cache.addAll(SHELL))
      .then(()=>{
        // First installation activates normally; later versions wait for the user's choice.
        if(!self.registration.active)return self.skipWaiting();
      })
  );
});

self.addEventListener('message',event=>{
  if(event.data&&event.data.type==='MTM_SKIP_WAITING')self.skipWaiting();
});

self.addEventListener('activate',event=>{
  event.waitUntil(
    caches.keys()
      .then(keys=>Promise.all(keys.filter(key=>key.startsWith('mtm-shell-')&&key!==V).map(key=>caches.delete(key))))
      .then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',event=>{
  const request=event.request,url=new URL(request.url);
  if(request.method!=='GET'||url.origin!==location.origin)return;
  event.respondWith(
    fetch(request).then(response=>{
      if(response.ok){const copy=response.clone();caches.open(V).then(cache=>cache.put(request,copy));}
      return response;
    }).catch(()=>caches.match(request).then(cached=>cached||caches.match('index.html')))
  );
});

self.addEventListener('notificationclick',event=>{
  event.notification.close();
  event.waitUntil(self.clients.matchAll({type:'window'}).then(list=>list.length?list[0].focus():self.clients.openWindow('./')));
});
