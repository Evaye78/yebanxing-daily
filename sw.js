const cacheName = 'yebanxing-' + self.registration.scope + '-v1';
const home = new URL('./', self.registration.scope).href;
const assets = ['./', './manifest.webmanifest', './icon-192.png', './icon-512.png']
  .map(path => new URL(path, home).href);

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(assets)));
});

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url);
  if (event.request.method !== 'GET') return;
  url.search = '';
  const key = url.href === home + 'index.html' ? home : url.href;
  if (!assets.includes(key)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put(key, response.clone()).catch(() => {});
      return response;
    } catch (error) {
      return (await cache.match(key)) || Response.error();
    }
  })());
});
