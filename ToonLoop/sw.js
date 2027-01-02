/* Cache ToonLoop’s versioned app shell and static assets. */
importScripts('./precache.js');

const base = new URL(self.registration.scope);
const cachePrefix = 'toonloop-shell:' + base.pathname + ':';
const cacheName = cachePrefix + self.TOONLOOP_SHELL.version;
const files = new Map(
  self.TOONLOOP_SHELL.files.map((file) => {
    const url = new URL(file, base);
    return [url.href, url.href];
  }),
);
const fallback = new Map(
  [...files.keys()].map((file) => {
    const url = new URL(file);
    url.search = '';
    return [url.href, file];
  }),
);
const extra = new Set(self.TOONLOOP_SHELL.extra.map((file) => new URL(file, base).href));
const index = new URL('index.html', base).href;

// A file with ?v= in its address never changes, so a copy from the last version or from the page itself is as good as
// a new one. Only what is really new gets downloaded.
async function storeAsset(cache, file, response) {
  const url = typeof file === 'string' ? file : file.url;
  if (!url.includes('.json.gz?') || response.headers.has('X-Loop-JSON')) return cache.put(file, response);
  // Only public catalogues enter this path. Inflate once, never on a warm visit.
  let decoded;
  try {
    decoded = await new Response(response.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  } catch {
    const plain = await fetch(url.replace('.json.gz', '.json'));
    if (!plain.ok) throw new Error('Could not load catalogue');
    decoded = await plain.arrayBuffer();
  }
  await cache.put(file, new Response(decoded, {headers: {'Content-Type':'application/json', 'X-Loop-JSON':'1'}}));
}

async function keep(cache, file) {
  const fixed = file.includes('?v=');
  const copy = (fixed && (await caches.match(file))) || (await fetch(new Request(file, {cache: file.includes('.json.gz?') ? 'force-cache' : fixed ? 'default' : 'no-cache'})));
  if (!copy.ok) throw new Error('Could not load ' + file);
  await storeAsset(cache, file, copy);
}

// Keep a working release if required code or data is unavailable. Decorative
// files are optional and a later request can fill any gaps in the cache.
async function installShell(cache) {
  const queue = files.keys();
  async function worker() {
    for (const file of queue) {
      try {
        await keep(cache, file);
      } catch (error) {
        if (/\.(svg|png|jpe?g|webp|woff2?|mp3|webmanifest)$/i.test(new URL(file).pathname)) continue;
        await new Promise(resolve => setTimeout(resolve, 400 + Math.random() * 800));
        await keep(cache, file);
      }
    }
  }
  await Promise.all(Array.from({length: 6}, worker));
}

async function cachedAsset(asset) {
  const cache = await caches.open(cacheName);
  const saved = await cache.match(asset);
  if (saved) return saved;
  const response = await fetch(new Request(asset));
  if (response.ok) {
    try {
      await storeAsset(cache, asset, response.clone());
      if (asset.includes('.json.gz?')) return (await cache.match(asset)) || response;
    } catch { /* A full cache must not block an online player. */ }
  }
  return response;
}

self.addEventListener('install', (event) => {
  // Take over right away: otherwise an old worker keeps serving the old pool until every ToonLoop tab is closed.
  event.waitUntil(
    caches
      .open(cacheName)
      .then(installShell)
      .then(async () => {
        // Preserve already used, unchanged language and synopsis files across releases.
        const cache = await caches.open(cacheName);
        await Promise.allSettled([...extra].filter(url => url.includes('?v=')).map(async url => {
          const saved = await caches.match(url);
          if (saved) await cache.put(url, saved);
        }));
        return self.skipWaiting();
      }),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((key) => key.startsWith(cachePrefix) && key !== cacheName).map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET' || request.headers.has('Range')) return;
  const url = new URL(request.url);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;
  if (request.mode === 'navigate' && (url.pathname === base.pathname || url.pathname === new URL(index).pathname)) {
    event.respondWith(
      fetch(request).catch(async () => (await (await caches.open(cacheName)).match(index)) || Response.error()),
    );
    return;
  }
  const asset = files.get(url.href) || (!url.search && fallback.get(url.href));
  if (asset)
    event.respondWith(cachedAsset(asset));
  // Other languages and the synopses: only downloaded by those who use them, and then kept as well.
  else if (extra.has(url.href))
    event.respondWith(
      caches.open(cacheName).then(async (cache) => {
        const kept = await cache.match(request);
        if (kept) return kept;
        const response = await fetch(request);
        if (response.ok) event.waitUntil(storeAsset(cache, request, response.clone()));
        return response;
      }),
    );
});

self.addEventListener('push', (event) => {
  let payload = {};
  try {
    payload = event.data?.json() || {};
  } catch {}
  const body = typeof payload.body === 'string' ? payload.body.slice(0, 100) : 'Today’s Daily is ready.';
  event.waitUntil(
    self.registration.showNotification('ToonLoop', {
      body,
      icon: new URL('assets/icon-192.png', base).href,
      tag: 'toonloop-daily',
    }),
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const next = new URL('./#home?mode=daily', base).href;
  event.waitUntil(
    self.clients.matchAll({type: 'window', includeUncontrolled: true}).then(async (windows) => {
      const current = windows.find(
        (client) =>
          client.url.startsWith(base.href) &&
          [base.pathname, new URL(index).pathname].includes(new URL(client.url).pathname),
      );
      if (current) {
        await current.navigate(next);
        return current.focus();
      }
      return self.clients.openWindow(next);
    }),
  );
});
