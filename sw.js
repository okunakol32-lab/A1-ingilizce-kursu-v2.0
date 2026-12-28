/* Dosyaları değiştirirsen sürüm numarasını artır. */
const CACHE = 'a1-kurs-v3';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'chat.js', 'v2.js', 'lessons.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('a1-kurs-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
/* Bildirime tıklanınca ilgili sorunun yazılı cevap kutusunu aç */
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const hash = (e.notification.data && e.notification.data.hash) || '#ask';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(w => w.url.startsWith(self.registration.scope));
    if (!c) return self.clients.openWindow('index.html' + hash);
    c.postMessage({ hash: hash === '#ask' ? '#ask/next' : hash });
    return c.focus();
  }));
});
