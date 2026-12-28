/* Leitura da tela do ventilador por foto, com OCR local (Tesseract.js, Apache 2.0).
   Sem API e sem custo: a imagem é processada no próprio aparelho e não é guardada.
   Limitações conhecidas: reflexo, foto torta e fontes de sete segmentos reduzem o acerto,
   por isso a conferência pelo fisioterapeuta é obrigatória antes de preencher a ficha. */
'use strict';

const SCAN_FIELDS = [['modo', 'Modo', ''], ['fio2', 'FiO₂', '%'], ['peep', 'PEEP', 'cmH₂O'], ['pi', 'Pi / PIP', 'cmH₂O'], ['frvm', 'FR ajustada', 'ipm'], ['ti', 'Ti', 's'], ['vt', 'VT', 'mL']];
const SCAN_RULES = {
  fio2: { re: /^FI?[O0]2?$|^F[I1][O0]/, lim: [21, 100] }, peep: { re: /^PEEP|^PEFP|^CPAP$/, lim: [0, 30] },
  pi: { re: /^(PIP|PPICO|PPEAK|PINSP|PMAX|PI)$/, lim: [5, 70] }, frvm: { re: /^(FR|FREQ|RR|F)$/, lim: [4, 90] },
  ti: { re: /^(TI|TINSP)$/, lim: [0.15, 3] }, vt: { re: /^(VT|VTE|VTI|VC|VCE)$/, lim: [2, 900] }
};
const SCAN_MODES = /^(PCV|VCV|SIMV|PSV|CPAP|PRVC|BIPAP|NIPPV|TCPL|A\/C|PC-AC|VC-AC|SIMV\+PS|PC-SIMV|VC-SIMV)$/;
let scan = null, ocrReady = null;

function loadScript(src) { return new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error('Não carregou ' + src)); document.head.append(s); }); }
function ocrEngine() {
  if (!ocrReady) ocrReady = (async () => {
    /* Versão em arquivo único: o motor vem embutido na própria página. */
    const part = id => document.getElementById(id)?.textContent;
    if (part('ocr-lib')) {
      const el = document.createElement('script'); el.textContent = part('ocr-lib'); document.head.append(el);
      const w = URL.createObjectURL(new Blob([part('ocr-eng'), '\n', part('ocr-wrap').replace(/importScripts\([^)]*\);/g, ''), '\n', part('ocr-core'), '\n;self.TesseractCore=TesseractCore;\n', part('ocr-worker')], { type: 'text/javascript' }));
      return window.Tesseract.createWorker('eng', 1, { workerPath: w, corePath: 'embutido.js', langPath: 'https://local.invalid', workerBlobURL: false, cacheMethod: 'none' });
    }
    await loadScript('ocr/tesseract.min.js');
    const abs = p => new URL(p, document.baseURI).href;
    return window.Tesseract.createWorker('eng', 1, { workerPath: abs('ocr/worker-wrap.js'), corePath: abs('ocr/tesseract-core-lstm.wasm.js'), langPath: abs('ocr'), workerBlobURL: false, cacheMethod: 'none', logger: m => { if (scan && m.status === 'recognizing text') scanStatus('Lendo a imagem neste aparelho… ' + Math.round(m.progress * 100) + '%'); } });
  })().catch(e => { ocrReady = null; throw e; });
  return ocrReady;
}

/* Reduz a foto, converte para tons de cinza, estica o contraste e inverte telas escuras. */
function prepare(img) {
  const k = Math.min(1, 1800 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k);
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(img, 0, 0, c.width, c.height);
  const d = g.getImageData(0, 0, c.width, c.height), a = d.data; let sum = 0, lo = 255, hi = 0;
  for (let i = 0; i < a.length; i += 4) { const y = a[i] * 0.3 + a[i + 1] * 0.59 + a[i + 2] * 0.11; a[i] = y; sum += y; if (y < lo) lo = y; if (y > hi) hi = y; }
  const dark = sum / (a.length / 4) < 115, span = Math.max(1, hi - lo);
  for (let i = 0; i < a.length; i += 4) { let y = (a[i] - lo) * 255 / span; if (dark) y = 255 - y; a[i] = a[i + 1] = a[i + 2] = y; }
  g.putImageData(d, 0, 0); return c;
}

/* Liga cada rótulo ao número mais próximo, abaixo ou à direita dele. */
function parseWords(words) {
  const norm = t => t.toUpperCase().replace(/₂/g, '2').replace(/[^A-Z0-9+\/.,%-]/g, '');
  const toks = words.map(w => ({ t: norm(w.text), b: w.bbox, cx: (w.bbox.x0 + w.bbox.x1) / 2, cy: (w.bbox.y0 + w.bbox.y1) / 2, h: w.bbox.y1 - w.bbox.y0 })).filter(w => w.t);
  const nums = toks.filter(w => /^\d{1,3}([.,]\d{1,2})?%?$/.test(w.t)).map(w => ({ ...w, v: Number(w.t.replace('%', '').replace(',', '.')), used: false }));
  const out = {}, pairs = [];
  const mode = toks.find(w => SCAN_MODES.test(w.t)); if (mode) out.modo = mode.t;
  for (const [k, rule] of Object.entries(SCAN_RULES)) for (const lab of toks.filter(w => rule.re.test(w.t.replace(/[.,%]/g, '')))) for (const n of nums) {
    if (n.v < rule.lim[0] || n.v > rule.lim[1]) continue;
    const dx = n.cx - lab.cx, dy = n.cy - lab.cy, reach = Math.max(n.h, lab.h) * 5;
    const below = dy > 0 && dy < reach && Math.abs(dx) < reach * 1.2, right = dx > 0 && dx < reach * 2 && Math.abs(dy) < Math.max(n.h, lab.h);
    if (below || right) pairs.push({ k, n, d: Math.hypot(dx, dy * (right ? 3 : 1)) });
  }
  pairs.sort((a, b) => a.d - b.d);
  const take = (k, n) => { out[k] = n.t.replace('%', '').replace('.', ','); n.used = true; };
  for (const p of pairs) if (!(p.k in out) && !p.n.used) take(p.k, p.n);
  /* Sem rótulo legível, a unidade logo abaixo do número ainda identifica o parâmetro. */
  const units = [[/^(IPM|RPM|IRPM)$/, 'frvm'], [/^ML$/, 'vt'], [/^%$/, 'fio2']];
  for (const u of toks) for (const [re, k] of units) if (re.test(u.t) && !(k in out)) {
    const n = nums.filter(x => !x.used && x.v >= SCAN_RULES[k].lim[0] && x.v <= SCAN_RULES[k].lim[1] && u.cy > x.cy && u.cy - x.cy < x.h * 1.6 && Math.abs(u.b.x0 - x.b.x0) < x.h * 1.5).sort((x, y) => (u.cy - x.cy) - (u.cy - y.cy))[0];
    if (n) take(k, n);
  }
  return out;
}

function scanNotes(v) {
  const n = [], x = k => num(v[k]);
  if (x('fio2') != null && (x('fio2') < 21 || x('fio2') > 100)) n.push('FiO₂ deve ficar entre 21 e 100%.');
  if (x('pi') != null && x('peep') != null && x('pi') <= x('peep')) n.push('Pi menor ou igual à PEEP. Confira se os valores não foram trocados.');
  if (x('ti') != null && (x('ti') < 0.15 || x('ti') > 3)) n.push('Ti fora do intervalo esperado para leitura (0,15 a 3 s).');
  const miss = SCAN_FIELDS.filter(f => !v[f[0]]).map(f => f[1]);
  if (miss.length) n.push('Não identificado na imagem: ' + miss.join(', ') + '. Digite olhando a tela.');
  return n;
}
function scanStatus(t) { const el = $('#scanStatus'); if (el) el.textContent = t; }
function scanDraw() {
  $('#scanFields').innerHTML = SCAN_FIELDS.map(([k, l, u]) => '<div class="fld' + (scan.vals[k] ? (scan.src[k] === 'ocr' ? ' read-ok' : '') : ' missing') + '"><label for="s-' + k + '">' + l + '</label><div class="box"><input id="s-' + k + '" data-s="' + k + '" autocomplete="off" inputmode="' + (k === 'modo' ? 'text' : 'decimal') + '" value="' + esc(scan.vals[k] || '') + '" placeholder="—">' + (u ? '<span>' + u + '</span>' : '') + '</div><div class="hint">' + (scan.vals[k] ? (scan.src[k] === 'ocr' ? 'Lido da foto' : 'Digitado') : 'Não identificado') + '</div></div>').join('');
  scanNotesDraw();
}
function scanNotesDraw() { $('#scanNotes').innerHTML = scanNotes(scan.vals).map(t => '<li>' + ico('warn') + '<span>' + esc(t) + '</span></li>').join(''); }
function scanOpen(src) {
  scan = { vals: {}, src: {}, done: false };
  dialog('<div class="dlg-in scan"><h2>Leitura da tela do ventilador</h2><p class="muted">A foto é lida neste aparelho, sem internet, sem API e sem custo. Ela não é enviada nem guardada.</p>' +
    '<div class="scan-grid"><div class="scan-img"><img id="scanImg" alt="Foto da tela do ventilador" src="' + src + '"></div><div>' +
    '<p class="read" id="scanStatus" role="status">Preparando o leitor…</p><div class="fields" id="scanFields" style="margin-top:12px"></div><ul class="checks" id="scanNotes" style="margin-top:12px"></ul>' +
    '<label class="confirm"><input type="checkbox" id="scanOk"> Conferi os parâmetros com a tela do ventilador.</label>' +
    '<div class="dlg-foot"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn accent" type="button" id="scanApply" data-act="scanApply" disabled>Confirmar e preencher a ficha</button></div></div></div></div>', 'wide');
  scanDraw();
  const img = $('#scanImg'), mine = scan;
  const run = async () => {
    try {
      const timeout = new Promise((_, no) => setTimeout(() => no(new Error('tempo esgotado')), 60000));
      const worker = await Promise.race([ocrEngine(), timeout]);
      if (scan !== mine) return;
      scanStatus('Lendo a imagem neste aparelho…');
      /* Três passagens com segmentações diferentes: cada uma enxerga parte da tela. Fica o valor mais repetido. */
      const canvas = prepare(img), votes = {};
      for (const psm of ['11', '6', '3']) {
        await worker.setParameters({ tessedit_pageseg_mode: psm });
        const res = await Promise.race([worker.recognize(canvas), timeout]);
        if (scan !== mine) return;
        const got = parseWords(res.data.words || []);
        for (const k in got) { votes[k] = votes[k] || {}; votes[k][got[k]] = (votes[k][got[k]] || 0) + 1; }
      }
      const found = {};
      for (const k in votes) found[k] = Object.entries(votes[k]).sort((a, b) => b[1] - a[1])[0][0];
      for (const k in found) if (!scan.vals[k]) { scan.vals[k] = found[k]; scan.src[k] = 'ocr'; }
      const n = Object.keys(found).length;
      scanStatus(n ? n + ' de ' + SCAN_FIELDS.length + ' parâmetros lidos. Compare cada valor com a foto antes de confirmar.' : 'Não consegui ler os parâmetros nesta foto. Digite os valores olhando a imagem ao lado.');
      scanDraw();
    } catch (e) {
      if (scan === mine) scanStatus('O leitor automático não funcionou neste navegador (' + e.message + '). Digite os valores olhando a foto ao lado.');
    }
  };
  img.complete && img.naturalWidth ? run() : img.addEventListener('load', run, { once: true });
}

/* Tela fictícia para testar o fluxo sem precisar de uma foto real. */
function scanDemoImage() {
  const c = document.createElement('canvas'); c.width = 1200; c.height = 700; const g = c.getContext('2d');
  g.fillStyle = '#0b1420'; g.fillRect(0, 0, 1200, 700);
  g.fillStyle = '#9fb4c8'; g.font = '600 26px Arial'; g.fillText('MONITOR VENTILATORIO - EXEMPLO FICTICIO', 40, 56);
  g.fillStyle = '#ffd24a'; g.font = '700 44px Arial'; g.fillText('PCV', 1060, 62);
  [['FiO2', '30', '%'], ['PEEP', '6', 'cmH2O'], ['FR', '20', 'ipm'], ['PIP', '18', 'cmH2O'], ['Ti', '0,80', 's'], ['VTe', '120', 'mL']].forEach(([l, v, u], i) => {
    const x = 40 + (i % 3) * 385, y = 110 + Math.floor(i / 3) * 285;
    g.strokeStyle = '#2b4258'; g.lineWidth = 3; g.strokeRect(x, y, 350, 250);
    g.fillStyle = '#9fb4c8'; g.font = '600 40px Arial'; g.fillText(l, x + 24, y + 58);
    g.fillStyle = '#e9f6ff'; g.font = '700 120px Arial'; g.fillText(v, x + 24, y + 190);
    g.fillStyle = '#6f879c'; g.font = '500 28px Arial'; g.fillText(u, x + 24, y + 232);
  });
  return c.toDataURL('image/png');
}

ACT.scanPick = () => $('#scanFile').click();
ACT.scanDemo = () => scanOpen(scanDemoImage());
ACT.scanApply = () => {
  if (!scan || !$('#scanOk').checked) return;
  const d = draftOf(byId(state.pid)); let n = 0;
  for (const [k] of SCAN_FIELDS) if (scan.vals[k]) { d.f[k] = scan.vals[k]; n++; }
  scan = null; closeDlg(); refreshWrite(true); toast(n + ' parâmetros do ventilador preenchidos na ficha.');
};
document.addEventListener('change', e => {
  if (e.target.id === 'scanOk') { $('#scanApply').disabled = !e.target.checked; return; }
  if (e.target.id !== 'scanFile' || !e.target.files[0]) return;
  const rd = new FileReader(); rd.onload = () => scanOpen(rd.result); rd.readAsDataURL(e.target.files[0]); e.target.value = '';
});
document.addEventListener('input', e => {
  const k = e.target.dataset && e.target.dataset.s; if (!k || !scan) return;
  scan.vals[k] = e.target.value.trim(); scan.src[k] = 'manual';
  const box = e.target.closest('.fld'); box.classList.toggle('missing', !scan.vals[k]); box.classList.remove('read-ok'); $('.hint', box).textContent = scan.vals[k] ? 'Digitado' : 'Não identificado';
  scanNotesDraw();
});
$('#dlg').addEventListener('close', () => { scan = null; });

/* Último script da página: só agora todas as telas existem. */
window.claude?.hot?.ready ? window.claude.hot.ready(boot) : boot(window.claude?.hot?.data ?? null);
