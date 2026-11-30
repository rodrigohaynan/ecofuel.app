/* EcoFuel: service worker (funciona offline no posto sem sinal) */
const VERSAO = 'ecofuel-v2';
const ARQUIVOS = [
  './',
  'index.html',
  'politicadeprivacidade.html',
  'assets/css/style.css',
  'assets/css/privacidade.css',
  'assets/js/calculo.js',
  'assets/js/app.js',
  'assets/img/simbolo.webp',
  'assets/img/simbolo.png',
  'assets/img/icons/icon-192.png',
  'manifest.webmanifest',
  'favicon.ico'
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSAO).then((c) => c.addAll(ARQUIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((nomes) => Promise.all(nomes.filter((n) => n !== VERSAO).map((n) => caches.delete(n))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Páginas: rede primeiro (pega atualizações), cache se estiver offline.
  if (req.mode === 'navigate') {
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copia = res.clone();
          caches.open(VERSAO).then((c) => c.put(req, copia));
          return res;
        })
        .catch(() => caches.match(req).then((r) => r || caches.match('index.html')))
    );
    return;
  }

  // Arquivos do próprio site e fontes: cache primeiro, atualiza em segundo plano.
  const mesmoSite = url.origin === self.location.origin;
  const fonte = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!mesmoSite && !fonte) return;

  e.respondWith(
    caches.open(VERSAO).then((cache) =>
      cache.match(req).then((emCache) => {
        const rede = fetch(req)
          .then((res) => {
            if (res && (res.ok || res.type === 'opaque')) cache.put(req, res.clone());
            return res;
          })
          .catch(() => emCache);
        return emCache || rede;
      })
    )
  );
});
