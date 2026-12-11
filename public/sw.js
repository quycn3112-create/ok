const CACHE_NAME = 'chinh-tri-offline-v14';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icon.svg',
  '/sql-wasm.wasm',
  '/sql-wasm-browser.js',
  '/pwa-192x192.png',
  '/pwa-512x512.png',
  '/pwa-maskable-512x512.png',
  '/apple-touch-icon.png',
  '/assets/aistudio/image_af25d5d9.png',
  '/assets/aistudio/B_O_C_O_THAM_LU_N__1__d636f6c8.png',
  '/assets/aistudio/image_32338283.png',
  '/assets/aistudio/logo-quan-doi-nhan-dan-viet-nam-vector-03_f6880e92.png',
  '/audio/nhac_quan_hanh_1.mp3',
  '/audio/nhac_quan_hanh_2.mp3',
  '/audio/nhac_quan_hanh_3.mp3',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS).catch(() => undefined))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Let browser stream MP4 videos & Range requests directly for instant playback and seeking
  if (request.headers.has('range') || url.pathname.endsWith('.mp4')) return;

  // Network-first with offline cache fallback so updates always take effect
  // while remaining 100% functional without Internet.
  event.respondWith(
    fetch(request)
      .then((response) => {
        if (response && response.status === 200 && response.type === 'basic') {
          const clone = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        }
        return response;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        if (request.mode === 'navigate') {
          const fallback = await caches.match('/index.html');
          if (fallback) return fallback;
        }
        return new Response('', { status: 503, statusText: 'Offline' });
      })
  );
});
