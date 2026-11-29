/* Service worker de Qui y pense ? (29/11/2026) : rend l'app installable et rouvre le dernier résultat hors connexion.
   Réseau d'abord, toujours : la version en ligne est servie dès qu'il y a du réseau ; la copie gardée ne sert que hors
   connexion. Seules les pages et les fichiers du site (même origine, GET) sont gardés ; rien d'autre ne passe ici. */
const CACHE = "qyp-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(n => n !== CACHE).map(n => caches.delete(n)))).then(() => self.clients.claim())
));
self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode !== "navigate" && !/\.(js|css|woff2|png|svg|ico|webmanifest)$/.test(u.pathname)) return;
  e.respondWith(fetch(r).then(rep => {
    if (rep.ok && rep.type === "basic") { const c = rep.clone(); caches.open(CACHE).then(x => x.put(r, c)); }
    return rep;
  }).catch(() => caches.match(r, { ignoreSearch: r.mode === "navigate" }).then(c => c || Response.error())));
});
