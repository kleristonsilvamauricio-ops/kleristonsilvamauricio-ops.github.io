/* Entrega os dados de idioma a partir de um arquivo local, sem baixar nada da internet. */
importScripts('eng-data.js');
const realFetch = self.fetch.bind(self);
self.fetch = (url, opts) => /eng\.traineddata(\.gz)?$/.test(String(url))
  ? Promise.resolve(new Response(Uint8Array.from(atob(self.OCR_ENG), c => c.charCodeAt(0)), { status: 200 }))
  : realFetch(url, opts);
importScripts('worker.min.js');
