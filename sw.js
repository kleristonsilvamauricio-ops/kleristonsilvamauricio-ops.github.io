/* Necessário para o celular reconhecer a escala como aplicativo.
   Sempre busca a versão mais nova na internet; a cópia guardada só aparece se o celular estiver sem internet. */
const CACHE = "escala-v1";
self.addEventListener("install", e => { self.skipWaiting(); });
self.addEventListener("activate", e => { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || r.mode !== "navigate" || new URL(r.url).origin !== location.origin) return;
  e.respondWith(
    fetch(r).then(resp => {
      if (resp.ok) { const c = resp.clone(); caches.open(CACHE).then(k => k.put("./", c)); }
      return resp;
    }).catch(() => caches.match("./").then(x => x || new Response("<meta charset=utf-8><p style='font:16px sans-serif;padding:24px'>Sem internet. Conecte-se e abra de novo.</p>", {headers:{"Content-Type":"text/html; charset=utf-8"}})))
  );
});
