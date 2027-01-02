/* Dosyaları değiştirirsen sürüm numarasını artır. */
const CACHE = 'a1-kurs-v7';
const FILES = ['./', 'index.html', 'style.css', 'app.js', 'chat.js', 'v2.js', 'v3.js', 'examples.js', 'lessons.js', 'manifest.json', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n.startsWith('a1-kurs-') && n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
/* ---------- Günlük tek bildirim ---------- */
const DATA = 'a1data'; /* sayfanın kopyaladığı bilgiler; sürüm temizliğinde silinmez */
const today = () => new Date().toLocaleDateString('sv-SE');
const readJson = async name => { const r = await (await caches.open(DATA)).match(name); return r ? r.json() : null; };
let queue = Promise.resolve();
function remind(test, background) {
  queue = queue.then(async () => {
    const d = await readJson('notify.json');
    if (!d || (!d.on && !test) || Notification.permission !== 'granted') return;
    const sent = await readJson('sent.json');
    if (!test && sent && sent.day === today()) return;
    if (background) {
      const now = new Date();
      if (now.getHours() * 60 + now.getMinutes() < +d.time.slice(0, 2) * 60 + +d.time.slice(3)) return;
    }
    const word = d.words[Math.floor(Math.random() * d.words.length)];
    await self.registration.showNotification('A1 İngilizce', {
      body: word ? `Mini Tekrar: '${word}' ne demekti?` : 'Mini Tekrar zamanı.',
      tag: 'a1-gunluk', icon: 'icon-192.png', silent: true,
      actions: [{ action: 'review', title: 'Tekrara Başla' }, { action: 'later', title: 'Sonra' }]
    });
    if (!test) await (await caches.open(DATA)).put('sent.json', new Response(JSON.stringify({ day: today() })));
  }).catch(err => console.error(err));
  return queue;
}
self.addEventListener('message', e => { if (e.data && e.data.type === 'notify') e.waitUntil(remind(!!e.data.test, false)); });
self.addEventListener('periodicsync', e => { if (e.tag === 'a1-daily') e.waitUntil(remind(false, true)); });
self.addEventListener('notificationclick', e => {
  e.notification.close();
  if (e.action === 'later') return;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const c = list.find(w => w.url.startsWith(self.registration.scope));
    if (!c) return self.clients.openWindow('./?mode=review');
    c.postMessage({ mode: 'review' });
    return c.focus();
  }));
});
