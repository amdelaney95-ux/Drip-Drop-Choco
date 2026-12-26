// Precache each complete release. Never remove caches belonging to another game.
const slug = 'drip-drop-choco';
const prefix = 'shelf-pwa-' + slug + '-';
const name = prefix + '654e7a98587e9666-identity-2';
const url = file => new URL(file, self.registration.scope).href;
const entry = url('index.html');
const manifest = url('manifest.webmanifest');
const icons = ['icon-192.png','icon-512.png','icon-maskable-512.png','apple-touch-icon.png'].map(url);

async function download() {
  const response = await fetch(entry,{cache:'no-cache',redirect:'error'});
  if (response.status !== 200 || response.type !== 'basic' ||
      !response.headers.get('Content-Type')?.includes('text/html')) throw Error('Game unavailable');
  // A truncated download or a Wi-Fi sign-in page must not displace a working game.
  const html = await response.clone().text();
  if (!html.includes('<meta name="game-id" content="'+slug+'">') ||
      !html.trimEnd().endsWith('<!-- ready:'+slug+' -->')) throw Error('Incomplete game');
  return response;
}
async function downloadManifest() {
  const response = await fetch(manifest, {cache: 'reload', redirect: 'error'});
  if (response.status !== 200) throw Error('Manifest unavailable');
  const data = await response.clone().json();
  // An edge cache may still serve the old origin-wide ID during deployment.
  // An omitted ID defaults to start_url. Explicit IDs resolve from the origin.
  const start = new URL(data.start_url, manifest);
  const id = data.id ? new URL(data.id, start.origin).href : start.href;
  if (start.href !== url('./') || id !== start.href) throw Error('Unexpected game identity');
  return response;
}
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const [game, metadata] = await Promise.all([download(), downloadManifest()]);
    const cache = await caches.open(name);
    await cache.addAll(icons.map(f=>new Request(f,{cache:'reload',redirect:'error'})));
    await cache.put(manifest,metadata);
    await cache.put(entry,game);
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const k of await caches.keys()) {
      if (k.startsWith(prefix) && k !== name) await caches.delete(k);
    }
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const addr = new URL(req.url);
  addr.search = addr.hash = '';
  if (addr.href === manifest || icons.includes(addr.href)) {
    event.respondWith(caches.open(name).then(async c=>(await c.match(addr.href)) || fetch(req)));
    return;
  }
  if (req.mode !== 'navigate' || (addr.href !== entry && addr.href !== url('./'))) return;
  const cache = caches.open(name);
  const net = download().catch(()=>null);
  event.waitUntil(net.then(async response => {
    if (response) await (await cache).put(entry, response.clone());
  }).catch(()=>{}));
  event.respondWith((async () => {
    const fresh = await Promise.race([net,new Promise(done=>setTimeout(()=>done(null),4500))]);
    if (fresh) return fresh;
    const saved = await (await cache).match(entry);
    return saved || await net || Response.error();
  })());
});
