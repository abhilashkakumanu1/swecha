// Fresh copy when online, saved copy when the network drops or stalls.
const CACHE = 'book-fair';
const FILES = ['/', '/app.css', '/app.js', '/common.js', '/config.js', '/certificate.js', '/studio.js', '/vendor/qrcode.mjs', '/logos/ap-libraries.webp', '/logos/swecha-ap.webp', '/data/books.json', '/data/proverbs.json',
  '/fonts/mandali-telugu-400-normal.woff2', '/fonts/mandali-latin-400-normal.woff2', '/fonts/ramabhadra-telugu-400-normal.woff2', '/fonts/ramabhadra-latin-400-normal.woff2'];
addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then(async (c) => {
  await c.addAll(FILES);
  // covers are saved as they are seen, to spare visitors' mobile data
}).then(() => skipWaiting())));
addEventListener('activate', (e) => e.waitUntil(clients.claim()));
addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;
  const fresh = fetch(e.request).then((r) => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); }
    return r;
  });
  const saved = () => caches.match(e.request, { ignoreSearch: true });
  const patience = new Promise((r) => setTimeout(r, 3000)).then(saved).then((r) => r || fresh);
  e.respondWith(Promise.race([fresh, patience]).catch(async () => (await saved()) || Response.error()));
});
