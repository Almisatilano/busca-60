// Guarda los juegos para que abran sin internet.
// Si cambias o agregas un archivo, anótalo en ARCHIVOS y sube el número de versión.
const V = 'busca60-v16';
const ARCHIVOS = ['./', 'index.html', 'numeros.html', 'sudoku.html', 'carcel.html', 'celda.html', 'ovejita.html', 'lluvia.html', 'recuerda.html', 'abc.html', 'letra-abc.woff2', 'comun.js', 'comun.css', 'icono.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(ARCHIVOS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('busca60-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
