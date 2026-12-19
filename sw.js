/* MTM service worker — يجعل البرنامج يفتح بدون إنترنت ويدعم التثبيت كتطبيق.
   ضعه بجوار index.html بنفس الاسم sw.js. غيّر رقم VERSION عند كل تحديث ليظهر شريط «يتوفر تحديث». */
const VERSION = 'mtm-app-v1.3.3';
const CORE = ['./', './index.html', './manifest.json', './icon-180.png', './icon-192.png', './icon-512.png', './favicon-32.png', './favicon-48.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))));
});

// التحديث لا يُفعَّل إلا عندما يضغط المستخدم «حدّث الآن» (يرسل البرنامج هذه الرسالة).
self.addEventListener('message', e => {
  if (e.data && e.data.type === 'MTM_SKIP_WAITING') self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('mtm-app-') && k !== VERSION) await caches.delete(k);
    await self.clients.claim();
  })());
});

async function networkFirst(req) {
  const c = await caches.open(VERSION);
  try {
    const r = await fetch(req);
    if (r && r.ok && r.type === 'basic') c.put(req, r.clone()).catch(() => {});
    return r;
  } catch (err) {
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') return (await c.match('./index.html')) || (await c.match('./')) || Response.error();
    return Response.error();
  }
}

async function staleWhileRevalidate(req) {
  const c = await caches.open(VERSION + '-fonts');
  const hit = await c.match(req);
  const net = fetch(req).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(req, r.clone()).catch(() => {}); return r; }).catch(() => hit);
  return hit || net;
}

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  if (req.mode === 'navigate' || u.origin === self.location.origin) { e.respondWith(networkFirst(req)); return; }
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') { e.respondWith(staleWhileRevalidate(req)); return; }
  // باقي الطلبات (واجهات القرآن والمواقيت والصوت) تمر مباشرة كما هي.
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  })());
});
