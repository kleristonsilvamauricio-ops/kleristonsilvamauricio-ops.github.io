/* Fisioterapia HRQ premium: estado, regras clínicas de apoio, geração de texto e telas. */
'use strict';

const KEY = 'fisio-hrq-premium-v1';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { if (v == null || String(v).trim() === '') return null; const n = Number(String(v).replace(',', '.')); return Number.isFinite(n) ? n : null; };
const br = v => String(v).replace('.', ',');
const TODAY = () => isoDay(0);
const dateBR = iso => iso.slice(8, 10) + '/' + iso.slice(5, 7);
const daysSince = iso => Math.max(0, Math.round((new Date(TODAY()) - new Date(iso)) / 864e5));
const list = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1];
const low = s => String(s).toLowerCase();
const TRANSIENT = ['resp', 'plano', 'ph', 'pao2', 'pco2', 'hco3', 'be', 'ajustes', 'turno', 'dorA', 'dorD', 'borg', 'segMot', 'meta', 'metaRes', 'metaAnt'];
/* Medidas do dia nunca são copiadas da evolução anterior. */
const isTransient = k => TRANSIENT.includes(k) || /^(seg|ef|mrc|ash|fla|fld)_/.test(k);

const PATHS = {
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z', swap: 'M4 8h14l-4-4M20 16H6l4 4', bars: 'M5 20V10M12 20V4M19 20v-7',
  spark: 'M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z', moon: 'M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z', reset: 'M4 11a8 8 0 1 1 2.3 6.4M4 5v6h6',
  pulse: 'M2 12h5l3-8 4 16 3-8h5', lungs: 'M12 3v8m0 0-4 3m4-3 4 3M8 7c-3 1-5.5 6-5.5 10.5 0 2 1.8 2.6 3.6 2l2.2-.8c1-.4 1.7-1.3 1.7-2.6M16 7c3 1 5.5 6 5.5 10.5 0 2-1.8 2.6-3.6 2l-2.2-.8c-1-.4-1.7-1.3-1.7-2.6',
  exam: 'M6 3H4v5a5 5 0 0 0 10 0V3h-2M9 13v3a5 5 0 0 0 10 0v-3a2.3 2.3 0 1 0-.01 0', wind: 'M2 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M2 16h8',
  scale: 'M4 4h16v16H4zM4 10h16M10 10v10', drop: 'M12 3c-3 5-7 7.5-7 11.5a7 7 0 0 0 14 0C19 10.500 15 8 12 3z', move: 'M13 4a1.6 1.6 0 1 0 .01 0M7 21l3-6-2-3 3-4 3 3h4M10 15l4 2v4',
  note: 'M8 4H5v16h14V4h-3M9 2.500h6v3H9zM8 11h8M8 15h5', clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l3 2', check: 'M5 12.500l4.500 4.500L19 7', warn: 'M12 4l9 16H3zM12 10v4M12 17h.01',
  left: 'M19 12H5m6-6-6 6 6 6', copy: 'M9 9h11v11H9zM5 15V4h11', plus: 'M12 5v14M5 12h14', out: 'M10 4H5v16h5M14 8l4 4-4 4M18 12H9', baby: 'M5 9a7 7 0 0 1 14 0 2.500 2.500 0 0 1 0 5 7 7 0 0 1-14 0 2.500 2.500 0 0 1 0-5M9.500 11h.01M14.500 11h.01M10 15q2 1.500 4 0', flask: 'M9 3h6M10 3v6L4.500 18.500A1.500 1.500 0 0 0 6 21h12a1.500 1.500 0 0 0 1.500-2.500L14 9V3M7.500 14h9', book: 'M4 5q4-1.500 8 1 4-2.500 8-1v14q-4-1.500-8 1-4-2.500-8-1zM12 6v14', db: 'M5 6c0-1.700 3-3 7-3s7 1.300 7 3-3 3-7 3-7-1.300-7-3zM5 6v12c0 1.700 3 3 7 3s7-1.300 7-3V6M5 12c0 1.700 3 3 7 3s7-1.300 7-3', box: 'M4 8h16v12H4zM3 4h18v4H3zM10 12h4', print: 'M7 9V3h10v6M7 17H4v-8h16v8h-3M7 14h10v7H7z', lock: 'M6 11h12v10H6zM9 11V7a3 3 0 0 1 6 0v4', cam: 'M4 8h3l2-3h6l2 3h3v11H4zM12 10.500a3.200 3.200 0 1 0 .01 0'
};
const ico = n => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + PATHS[n] + '"/></svg>';

/* ---------- estado ---------- */
let state;
const autoShift = () => { const h = new Date().getHours(); return h >= 7 && h < 13 ? 'Manhã' : h >= 13 && h < 19 ? 'Tarde' : 'Noite'; };
const fresh = () => ({ mode: 'demo', refs: {}, v: 1, sector: 'ucin', view: 'painel', pid: null, tab: 'resumo', filter: 'todos', shift: autoShift(), theme: 'auto', out: 'corrido', scope: 'setor', table: {}, patients: seedPatients(), archived: [], drafts: {} });
function load() { try { const d = JSON.parse(localStorage.getItem(KEY)); return d && d.v === 1 && Array.isArray(d.patients) ? d : null; } catch (e) { return null; } }
let saveTimer;
function save() { clearTimeout(saveTimer); saveTimer = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* segue sem gravar */ } }, 250); }

const inSector = (s = state.sector) => state.patients.filter(p => p.sector === s);
const byId = id => state.patients.find(p => p.id === id);
const lastRec = p => p.records[p.records.length - 1] || null;
const doneToday = p => { const r = lastRec(p); return r && r.date === TODAY() ? r : null; };
const sectorRef = sec => (state.refs && state.refs[sec]) || SECTORS[sec].ref;
const refOf = p => p.ref || sectorRef(p.sector);
const isOut = (p, k, v) => { const r = p ? refOf(p)[k] : null, n = num(v); return !!r && n != null && (n < r[0] || n > r[1]); };

/* ---------- regras de apoio ---------- */
function scaleScore(id, f) {
  const it = SCALES[id].items, vals = it.map(i => f[i[0]]).filter(v => typeof v === 'number');
  return { n: vals.length, total: vals.reduce((a, b) => a + b, 0), full: vals.length === it.length };
}
const saScore = f => scaleScore('sa', f);
const saClass = t => SCALES.sa.cls(t);
const scaleLine = (id, f) => { const s = scaleScore(id, f), S = SCALES[id]; return s.full ? S.name + ' ' + s.total + '/' + S.max + ' (' + S.cls(s.total) + ')' : ''; };
function gasRead(f) {
  const ph = num(f.ph), pco2 = num(f.pco2), hco3 = num(f.hco3), pao2 = num(f.pao2), fio2 = num(f.fio2);
  const out = { text: '', pf: null };
  if (pao2 != null && fio2 != null && fio2 >= 21 && fio2 <= 100) out.pf = Math.round(pao2 / (fio2 / 100));
  if (ph == null || pco2 == null || hco3 == null) return out;
  if (ph < 7.35) out.text = pco2 > 45 && hco3 < 22 ? 'Acidose mista' : pco2 > 45 ? 'Acidose respiratória' : hco3 < 22 ? 'Acidose metabólica' : 'Acidemia sem distúrbio primário evidente';
  else if (ph > 7.45) out.text = pco2 < 35 && hco3 > 26 ? 'Alcalose mista' : pco2 < 35 ? 'Alcalose respiratória' : hco3 > 26 ? 'Alcalose metabólica' : 'Alcalemia sem distúrbio primário evidente';
  else out.text = (pco2 > 45 || pco2 < 35 || hco3 > 26 || hco3 < 22) ? 'pH na faixa, com possível distúrbio compensado' : 'Equilíbrio ácido-base na faixa';
  return out;
}
function alerts(p, f) {
  f = f || (lastRec(p) || {}).f; if (!f) return [];
  const a = [], r = refOf(p), s = num(f.spo2);
  if (s != null && s < r.spo2[0]) a.push({ sev: 'crit', msg: 'SpO₂ ' + s + '% abaixo de ' + br(r.spo2[0]) + '%' });
  else if (s != null && r.spo2[1] < 100 && s > r.spo2[1]) a.push({ sev: 'warn', msg: 'SpO₂ ' + s + '% acima de ' + br(r.spo2[1]) + '%' });
  for (const [k, lab, u] of [['fr', 'FR', 'irpm'], ['fc', 'FC', 'bpm']]) if (isOut(p, k, f[k])) a.push({ sev: 'warn', msg: lab + ' ' + f[k] + ' ' + u + ' fora de ' + br(r[k][0]) + ' a ' + br(r[k][1]) });
  const sa = saScore(f); if (sa.full && sa.total >= 4) a.push({ sev: sa.total >= 7 ? 'crit' : 'warn', msg: 'Silverman-Andersen ' + sa.total + '/10 (' + saClass(sa.total) + ')' });
  const wg = scaleScore('wang', f); if (wg.full && wg.total >= 4) a.push({ sev: wg.total >= 7 ? 'crit' : 'warn', msg: scaleLine('wang', f) });
  if (scaleScore('nips', f).total >= 4 && scaleScore('nips', f).full) a.push({ sev: 'warn', msg: scaleLine('nips', f) });
  const ph = num(f.ph); if (ph != null && (ph < 7.25 || ph > 7.55)) a.push({ sev: 'crit', msg: 'pH ' + br(f.ph) });
  return a;
}
const weightKg = p => { const m = p && /(\d[\d.,]*)\s*(kg|g)\b/.exec(p.age); if (!m) return null; const n = Number(m[2] === 'g' ? m[1].replace(/[.,]/g, '') : m[1].replace(',', '.')); return Number.isFinite(n) && n > 0 ? (m[2] === 'g' ? n / 1000 : n) : null; };
const worst = a => a.some(x => x.sev === 'crit') ? 'crit' : a.length ? 'warn' : '';
const supLabel = f => f.sup ? f.sup + (f.supdet ? ' · ' + f.supdet : '') : 'Suporte não registrado';

/* ---------- geração de texto ---------- */
function narrative(p, f, when) {
  const S = SECTORS[p.sector], t = [], add = s => s && t.push(s);
  const tipo = f.tipo || [];
  add('Evolução fisioterapêutica · ' + S.name + ' · leito ' + p.bed + ' · ' + when + (f.turno ? ' · turno da ' + low(f.turno) : ''));
  add(p.name + ', ' + p.age + '. Diagnóstico: ' + p.diag + '.');
  const body = [], say = s => s && body.push(s);
  say(tipo.length ? 'Atendimento de fisioterapia ' + low(list(tipo)) + '.' : '');
  const st = [f.estado && 'estado geral ' + low(f.estado), f.ativ && low(f.ativ), (f.consc || []).length && low(list(f.consc))].filter(Boolean);
  say(st.length ? st.join(', ').replace(/^./, c => c.toUpperCase()) + '.' : '');
  if (f.sup) {
    const vm = ventilated(p.sector, f) ? [f.modo && 'modo ' + f.modo, f.pi && 'Pi ' + f.pi, f.peep && 'PEEP ' + f.peep, f.vt && 'VT ' + f.vt + ' mL', f.frvm && 'FR ' + f.frvm, f.ti && 'Ti ' + f.ti + ' s', f.fio2 && 'FiO₂ ' + f.fio2 + '%'].filter(Boolean) : (f.fio2 && f.sup !== 'Ar ambiente' ? ['FiO₂ ' + f.fio2 + '%'] : []);
    say(f.sup === 'Ar ambiente' ? 'Em ar ambiente.' : 'Em ' + f.sup + (f.supdet ? ' (' + f.supdet + ')' : '') + (vm.length ? ': ' + vm.join(', ') : '') + '.');
  }
  const v = [f.spo2 && 'SpO₂ ' + f.spo2 + '%', f.fr && 'FR ' + f.fr + ' irpm', f.fc && 'FC ' + f.fc + ' bpm', f.pa && 'PA ' + f.pa + ' mmHg', f.temp && 'Temp. ' + f.temp + ' °C'].filter(Boolean);
  say(v.length ? 'Sinais vitais: ' + v.join(', ') + '.' : '');
  const d = f.desc || [];
  say(d.includes('Sem desconforto') ? 'Sem desconforto ventilatório.' : d.length ? 'Desconforto ventilatório: ' + low(list(d)) + '.' : '');
  const ex = [f.padrao && 'padrão ventilatório ' + low(f.padrao), f.ritmo && 'ritmo ' + low(f.ritmo), (f.expA || f.expS) && 'expansibilidade ' + low([f.expA, f.expS].filter(Boolean).join(' e '))].filter(Boolean);
  say(ex.length ? ex.join(', ').replace(/^./, c => c.toUpperCase()) + '.' : '');
  say(f.vas ? (f.vas === 'Sim' ? 'Com' : 'Sem') + ' obstrução de vias aéreas superiores.' : '');
  say(f.tosse ? 'Tosse ' + low(f.tosse) + (f.tosse === 'Presente' ? [f.tosseEf, f.tosseProd].filter(Boolean).map(x => ', ' + low(x)).join('') : '') + '.' : '');
  say(f.sec ? (f.sec === 'Ausente' ? 'Sem secreção.' : 'Secreção em ' + low(f.sec) + ((f.secAsp || []).length ? ', aspecto ' + low(list(f.secAsp)) : '') + '.') : '');
  const au = [...(f.ausc || []), f.auscTxt].filter(Boolean);
  say(au.length ? 'AP: ' + au.join(', ') + '.' : '');
  for (const id in SCALES) { if (SCALES[id].motor) continue; const l = scaleLine(id, f); say(l ? l + '.' : ''); }
  say(f.nipsInt ? 'Intervenção para dor: ' + f.nipsInt.replace(/\.?\s*$/, '.') : '');
  const g = [f.ph && 'pH ' + f.ph, f.pao2 && 'PaO₂ ' + f.pao2, f.pco2 && 'PaCO₂ ' + f.pco2, f.hco3 && 'HCO₃ ' + f.hco3, f.be && 'BE ' + f.be].filter(Boolean), gr = gasRead(f);
  say(g.length ? 'Gasometria: ' + g.join(', ') + '.' + (gr.pf ? ' PaO₂/FiO₂ ' + gr.pf + '.' : '') + (f.ajustes ? ' Ajustes: ' + f.ajustes + '.' : '') : '');
  say(f.raiox ? 'Raio X: ' + f.raiox.replace(/\.?\s*$/, '.') : ''); say(f.tomo ? 'Tomografia: ' + f.tomo.replace(/\.?\s*$/, '.') : ''); say(f.lab ? 'Laboratório: ' + f.lab.replace(/\.?\s*$/, '.') : '');
  const md = [...(f.meds || []), f.medsTxt].filter(Boolean); say(md.length ? 'Medicações em uso: ' + md.join(', ') + '.' : '');
  if (hasMot(f)) motorText(p, f).forEach(say);
  say((f.condR || []).length ? 'Conduta respiratória: ' + list(f.condR) + '.' : '');
  say(f.resp ? 'Resposta: ' + f.resp.replace(/\.?\s*$/, '.') : '');
  say(f.plano ? 'Plano: ' + f.plano.replace(/\.?\s*$/, '.') : '');
  add(body.join(' '));
  return t.join('\n');
}
function secRows(sec, f) {
  const rows = [];
  for (const g of sec.groups) {
    if (g.when && !g.when(f)) continue;
    if (MOTOR_TYPES[g.type]) rows.push(...MOTOR_TYPES[g.type].rows(g, f));
    else if (g.type === 'fields') { const vals = g.fields.filter(x => f[x[0]]).map(x => x[1] + ' ' + f[x[0]] + (x[2] ? ' ' + x[2] : '')); if (vals.length) rows.push((g.label ? g.label + ': ' : '') + vals.join(' · ')); }
    else if (g.type === 'scale') { const s = scaleScore(g.scale, f), S = SCALES[g.scale]; if (s.n) rows.push(S.name + ': ' + S.items.map(i => typeof f[i[0]] === 'number' ? i[1] + ' ' + f[i[0]] : '').filter(Boolean).join(' · ') + (s.full ? ' · Total ' + s.total + '/' + S.max + ' (' + S.cls(s.total) + ')' : ' · parcial')); }
    else if (g.type === 'yn') { const vals = g.items.filter(i => f[i[0]]).map(i => i[1] + ': ' + low(f[i[0]])); if (vals.length) rows.push(g.label + ': ' + vals.join('; ')); }
    else if (g.type === 'ims') { if (f.ims != null) rows.push('IMS ' + f.ims + '/10: ' + IMS[f.ims]); }
    else { const val = Array.isArray(f[g.id]) ? f[g.id].join(', ') : f[g.id]; if (val) rows.push(g.label + ': ' + val); }
  }
  return rows;
}
function fichaLines(secs, f) {
  const lines = []; let n = 0;
  for (const sec of secs) { if (sec.when && !sec.when(f)) continue; const rows = secRows(sec, f); if (rows.length) { lines.push(++n + '. ' + sec.title.toUpperCase()); rows.forEach(r => lines.push('   ' + r)); } }
  return lines;
}
function ficha(p, f, when) {
  const S = SECTORS[p.sector], lines = [S.name.toUpperCase() + ' · LEITO ' + p.bed + ' · ' + when, p.name + ' · ' + p.age, 'Diagnóstico: ' + p.diag, '', ...fichaLines(formFor(p.sector), f)];
  const gr = gasRead(f); if (gr.pf) lines.push('   PaO₂/FiO₂: ' + gr.pf);
  return lines.join('\n');
}
const signature = () => '\n\n' + ME.name + ' · ' + ME.reg;
const whenOf = r => dateBR(r.date) + '/' + r.date.slice(0, 4) + ' ' + r.time;
const nowTime = () => new Date().toTimeString().slice(0, 5);

/* ---------- moldura ---------- */
const NAV = [['painel', 'Painel', 'grid'], ['passagem', 'Passagem', 'swap'], ['obstetricia', 'Obstetrícia', 'baby'], ['indicadores', 'Indicadores', 'bars'], ['melhorias', 'Melhorias', 'spark']];
function frame() {
  document.body.dataset.sector = state.sector;
  $('.demo-note').textContent = state.mode === 'uso' ? 'Dados guardados somente neste aparelho e neste navegador. Exporte o backup em Dados ao fim do plantão.' : 'Pacientes fictícios de exemplo. Para usar de verdade, abra Dados e escolha Começar a usar.';
  $('#railLinks').innerHTML = NAV.map(([id, n, i]) => '<a class="rail-bt" href="#' + id + '"' + ((state.view === id || (id === 'painel' && state.view === 'paciente')) ? ' aria-current="page"' : '') + '>' + ico(i) + n + '</a>').join('');
  $('#railFoot').innerHTML = '<button class="rail-bt" type="button" data-act="theme">' + ico('moon') + 'Tema</button><button class="rail-bt" type="button" data-act="dados">' + ico('db') + 'Dados</button>';
  $('#sectors').innerHTML = Object.entries(SECTORS).map(([id, s]) => {
    const pend = inSector(id).filter(p => !doneToday(p)).length;
    return '<button class="sector" role="tab" type="button" style="--c:var(--' + id + ')" aria-selected="' + (id === state.sector) + '" data-act="sector" data-id="' + id + '" title="' + pend + ' evoluções pendentes"><i></i>' + s.name + '<b class="num">' + pend + '</b></button>';
  }).join('');
  $('#topMeta').innerHTML = '<div class="shift" role="group" aria-label="Turno">' + ['Manhã', 'Tarde', 'Noite'].map(t => '<button type="button" data-act="shift" data-id="' + t + '" aria-pressed="' + (t === state.shift) + '">' + t + '</button>').join('') + '</div>' +
    '<button type="button" class="who" data-act="profs" title="' + esc(ME.reg) + ' · trocar profissional"><i>' + esc(initials(ME.name)) + '</i><span>' + esc(ME.name) + '</span></button>';
}
function render(keepScroll) {
  frame();
  const main = $('#view'), top = main.scrollTop;
  const views = { painel: vPainel, paciente: vPaciente, passagem: vPassagem, obstetricia: vObst, indicadores: vIndicadores, melhorias: vMelhorias };
  if (state.view === 'paciente' && !byId(state.pid)) state.view = 'painel';
  main.innerHTML = views[state.view]();
  main.scrollTop = keepScroll ? top : 0;
  if (!keepScroll) { main.firstElementChild?.classList.add('swap'); }
  save();
}
function go(view, extra = {}) { Object.assign(state, extra, { view }); if (location.hash !== '#' + view) { try { history.replaceState(null, '', '#' + view); } catch (e) { location.hash = view; } } render(); }

/* ---------- painel ---------- */
function breath(p, f) {
  const fr = num(f && f.fr), lv = f ? levelOf(p.sector, f.sup) : 0;
  if (!fr) return '<span class="breath flat"><i></i></span>';
  return '<span class="breath ' + (lv === 3 ? 'mech' : lv === 2 ? 'press' : 'spont') + '" style="--cycle:' + (60 / fr).toFixed(2) + 's" title="Ritmo desenhado a ' + fr + ' irpm"><i></i></span>';
}
const rungs = lv => '<span class="rungs" title="' + LEVELS[lv] + '">' + [0, 1, 2, 3].map(i => '<i' + (i <= lv ? ' class="on" style="--l:' + i + '"' : '') + '></i>').join('') + '</span>';
function statusPill(p) {
  const r = doneToday(p);
  return r ? '<span class="pill ok">' + ico('check') + 'Evoluído ' + r.time + '</span>' : '<span class="pill warn">Evolução pendente</span>';
}
function bedTile(p) {
  const r = lastRec(p), f = r ? r.f : {}, al = alerts(p), lv = levelOf(p.sector, f.sup);
  const vit = [['spo2', 'SpO₂'], ['fr', 'FR'], ['fc', 'FC']].map(([k, l]) => '<span' + (isOut(p, k, f[k]) ? ' class="out"' : '') + '>' + l + '<b>' + esc(f[k] || '—') + '</b></span>').join('');
  return '<button type="button" class="bed' + (worst(al) === 'crit' ? ' alert' : '') + '" data-act="open" data-id="' + p.id + '">' + rungs(lv) + '<span class="bed-body">' +
    '<span class="bed-top"><span class="bed-id">' + esc(p.bed) + '</span>' + statusPill(p) + '</span>' +
    '<span class="bed-name">' + esc(p.name) + '</span><span class="bed-diag">' + esc(p.diag) + '</span>' + (restrOf(p).length ? '<span class="bed-restr">' + ico('warn') + esc(restrOf(p).join(' · ')) + '</span>' : '') + breath(p, f) +
    '<span class="vit">' + vit + '</span>' +
    '<span class="bed-foot"><span>' + esc(supLabel(f)) + '</span>' + (al.length ? '<span class="pill ' + worst(al) + '">' + ico('warn') + al.length + '</span>' : '<span class="muted">D' + daysSince(p.admit) + '</span>') + '</span></span></button>';
}
function matches(p) {
  const f = (lastRec(p) || {}).f || {}, lv = levelOf(p.sector, f.sup), fl = state.filter;
  if (fl === 'pend') return !doneToday(p);
  if (fl === 'alerta') return alerts(p).length > 0;
  if (fl === 'mot') return hasMot(f);
  if (/^l\d$/.test(fl)) return lv === Number(fl[1]);
  return true;
}
function vPainel() {
  const S = SECTORS[state.sector], pts = inSector(), beds = S.areas.reduce((n, a) => n + a.beds.length, 0);
  const pend = pts.filter(p => !doneToday(p)), withAl = pts.filter(p => alerts(p).length);
  const lv = [0, 1, 2, 3].map(l => pts.filter(p => levelOf(p.sector, ((lastRec(p) || {}).f || {}).sup) === l).length);
  const filters = [['todos', 'Todos'], ['pend', 'Pendentes (' + pend.length + ')'], ['alerta', 'Com alerta (' + withAl.length + ')'], ['mot', 'Com fisioterapia motora']];
  const areas = S.areas.map(a => {
    const tiles = a.beds.map(b => { const p = pts.find(x => x.bed === b); return p ? (matches(p) ? bedTile(p) : '') : (state.filter === 'todos' ? '<button type="button" class="bed free" data-act="admit" data-id="' + esc(b) + '"><span class="bed-id">' + esc(b) + '</span><span>Leito livre · admitir</span></button>' : ''); }).join('');
    return tiles ? '<section class="area"><h2>' + esc(a.name) + '</h2><div class="beds">' + tiles + '</div></section>' : '';
  }).join('');
  const order = pts.map(p => ({ p, a: alerts(p) })).sort((x, y) => ({ crit: 0, warn: 1, '': 2 }[worst(x.a)] - { crit: 0, warn: 1, '': 2 }[worst(y.a)]) || (doneToday(x.p) ? 1 : 0) - (doneToday(y.p) ? 1 : 0));
  const todo = order.filter(o => o.a.length || !doneToday(o.p)).map(o => '<li><button type="button" data-act="open" data-id="' + o.p.id + '"><span class="dot ' + (worst(o.a) || 'warn') + '"></span><span><b class="bid">' + esc(o.p.bed) + '</b> ' + esc(o.p.name) + '<small>' + esc(o.a.length ? o.a.map(x => x.msg).join(' · ') : 'Evolução do dia pendente') + '</small></span>' + ico('left').replace('<svg', '<svg width="16" height="16" style="transform:scaleX(-1);color:var(--muted)"') + '</button></li>').join('');
  return '<div><div class="page-head"><div><h1>' + esc(S.name) + '</h1><p>' + esc(S.full) + ' · turno da ' + low(state.shift) + ' · ' + dateBR(TODAY()) + '</p></div>' +
    '<div class="row"><button class="btn" type="button" data-act="arquivo">' + ico('box') + 'Arquivados (' + state.archived.length + ')</button><a class="btn" href="#passagem">' + ico('swap') + 'Passagem de plantão</a></div></div>' +
    '<div class="facts"><div class="fact"><span>Leitos ocupados</span><b>' + pts.length + '<small> de ' + beds + '</small></b></div>' +
    '<div class="fact"><span>Evoluções pendentes</span><b>' + pend.length + '</b></div><div class="fact"><span>Pacientes com alerta</span><b>' + withAl.length + '</b></div>' +
    '<div class="fact ladder"><span>Escada de suporte ventilatório · toque para filtrar</span><div class="ladderbar">' + lv.map((n, l) => '<button type="button" class="' + (n ? '' : 'zero') + '" style="flex:' + Math.max(n, 0.01) + ' 1 0;--l:' + l + '" data-l="' + l + '" data-act="filter" data-id="l' + l + '" data-tip="' + LEVELS[l] + ': ' + n + '">' + n + '</button>').join('') + '</div>' +
    '<div class="ladderkey">' + LEVELS.map((n, i) => '<span>' + (i + 1) + '. ' + n + '</span>').join('') + '</div></div></div>' +
    '<div class="census"><div><div class="filters">' + filters.map(([id, n]) => '<button type="button" class="filter" data-act="filter" data-id="' + id + '" aria-pressed="' + (state.filter === id) + '">' + n + '</button>').join('') +
    (/^l\d$/.test(state.filter) ? '<button type="button" class="filter" aria-pressed="true" data-act="filter" data-id="todos">' + LEVELS[state.filter[1]] + ' ✕</button>' : '') + '</div>' +
    (areas || '<div class="empty">Nenhum paciente neste filtro. <button class="btn sm" type="button" data-act="filter" data-id="todos">Ver todos</button></div>') + '</div>' +
    '<aside class="side"><div class="panel"><h2>Prioridades do turno</h2>' + (todo ? '<ul class="todo">' + todo + '</ul>' : '<p class="muted">Todos os leitos evoluídos e sem alertas.</p>') + '</div>' +
    '<div class="panel"><h2>Como ler o leito</h2><p class="muted" style="font-size:14px">A linha de cada leito se move no ritmo da última FR registrada. O traço muda de forma conforme o suporte: curva suave em respiração espontânea, curva sobre linha tracejada em VNI ou CPAP e onda de pressão em VMI. A coluna à esquerda mostra o degrau da escada de suporte.</p></div></aside></div></div>';
}

/* ---------- gráficos ---------- */
function lineChart(pts, ref, unit) {
  const W = 260, H = 104, L = 30, R = 12, T = 10, B = 20, ys = pts.map(p => p.y);
  let lo = Math.min(...ys), hi = Math.max(...ys); if (lo === hi) { lo -= 1; hi += 1; }
  const pad = (hi - lo) * 0.18, y0 = lo - pad, y1 = hi + pad;
  const X = i => pts.length === 1 ? (L + W - R) / 2 : L + (W - L - R) * i / (pts.length - 1), Y = v => T + (H - T - B) * (1 - (v - y0) / (y1 - y0));
  const path = pts.map((p, i) => (i ? 'L' : 'M') + X(i).toFixed(1) + ' ' + Y(p.y).toFixed(1)).join('');
  let band = '';
  if (ref) { const a = Math.max(y0, ref[0]), b = Math.min(y1, ref[1]); if (b > a) band = '<rect class="band" x="' + L + '" width="' + (W - L - R) + '" y="' + Y(b).toFixed(1) + '" height="' + (Y(a) - Y(b)).toFixed(1) + '"><title>Faixa de referência</title></rect>'; }
  const step = pts.length > 1 ? (W - L - R) / (pts.length - 1) : W - L - R;
  const hits = pts.map((p, i) => '<rect x="' + (X(i) - step / 2).toFixed(1) + '" y="0" width="' + step.toFixed(1) + '" height="' + (H - B) + '" fill="transparent" data-tip="' + esc(p.x + ': ' + p.y + ' ' + unit) + '"></rect>').join('');
  const last = pts.length - 1;
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Tendência de ' + pts.length + ' registros, último valor ' + pts[last].y + ' ' + unit + '">' + band +
    '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(hi) + '" y2="' + Y(hi) + '"></line><line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(lo) + '" y2="' + Y(lo) + '"></line>' +
    '<text x="' + (L - 6) + '" y="' + (Y(hi) + 4) + '" text-anchor="end">' + hi + '</text><text x="' + (L - 6) + '" y="' + (Y(lo) + 4) + '" text-anchor="end">' + lo + '</text>' +
    '<path class="area" d="' + path + 'L' + X(last).toFixed(1) + ' ' + (H - B) + 'L' + X(0).toFixed(1) + ' ' + (H - B) + 'Z"></path><path class="ln" d="' + path + '"></path>' +
    '<circle class="pt" cx="' + X(last).toFixed(1) + '" cy="' + Y(pts[last].y).toFixed(1) + '" r="4.500"></circle>' +
    '<text x="' + L + '" y="' + (H - 4) + '">' + esc(pts[0].x) + '</text>' + (last ? '<text x="' + (W - R) + '" y="' + (H - 4) + '" text-anchor="end">' + esc(pts[last].x) + '</text>' : '') + hits + '</svg>';
}
function stepChart(p) {
  const rs = p.records.slice(-10), W = 560, H = 150, L = 112, R = 16, T = 12, B = 24;
  const X = i => L + (W - L - R) * (rs.length === 1 ? 0.5 : i / (rs.length - 1)), Y = l => T + (H - T - B) * (1 - l / 3);
  let d = '';
  rs.forEach((r, i) => { const l = levelOf(p.sector, r.f.sup); d += i ? 'H' + X(i).toFixed(1) + 'V' + Y(l).toFixed(1) : 'M' + X(0).toFixed(1) + ' ' + Y(l).toFixed(1); });
  const dots = rs.map((r, i) => { const l = levelOf(p.sector, r.f.sup); return '<circle class="pt" cx="' + X(i).toFixed(1) + '" cy="' + Y(l).toFixed(1) + '" r="' + (i === rs.length - 1 ? 5 : 3.5) + '"></circle><rect x="' + (X(i) - 16).toFixed(1) + '" y="0" width="32" height="' + (H - B) + '" fill="transparent" data-tip="' + esc(dateBR(r.date) + ' ' + r.f.turno + ': ' + supLabel(r.f)) + '"></rect>'; }).join('');
  const labels = rs.map((r, i) => (rs.length <= 7 || i % 2 === (rs.length - 1) % 2) ? '<text x="' + X(i).toFixed(1) + '" y="' + (H - 6) + '" text-anchor="middle">' + dateBR(r.date) + '</text>' : '').join('');
  return '<svg class="chart" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Evolução do suporte ventilatório nos últimos ' + rs.length + ' registros">' +
    LEVELS.map((n, l) => '<line class="grid" x1="' + L + '" x2="' + (W - R) + '" y1="' + Y(l) + '" y2="' + Y(l) + '"></line><text x="' + (L - 10) + '" y="' + (Y(l) + 4) + '" text-anchor="end">' + n + '</text>').join('') +
    '<path class="ln" d="' + d + '"></path>' + dots + labels + '</svg>';
}

/* ---------- paciente ---------- */
function vPaciente() {
  const p = byId(state.pid), S = SECTORS[p.sector], al = alerts(p);
  const tabs = [['resumo', 'Resumo'], ['registrar', doneToday(p) ? 'Nova evolução' : 'Registrar evolução'], ['avaliacao', 'Avaliação inicial'], ['historico', 'Histórico (' + p.records.length + ')']];
  const body = { resumo: tResumo, registrar: tRegistrar, avaliacao: tAvaliacao, historico: tHistorico }[state.tab](p);
  return '<div><div class="pt-head"><div class="pt-id"><button class="btn ghost sm" type="button" data-act="back" aria-label="Voltar ao painel">' + ico('left') + '</button><span class="pt-bed">' + esc(p.bed) + '</span><div><h1>' + esc(p.name) + '</h1><p>' + esc(p.age) + ' · ' + esc(p.diag) + '</p>' +
    '<div class="chips" style="margin-top:6px"><span class="pill">' + esc(S.name) + ' · D' + daysSince(p.admit) + '</span>' + statusPill(p) + (p.ref ? '<span class="pill">Faixas personalizadas</span>' : '') + p.devices.map(d => '<span class="pill">' + esc(d) + '</span>').join('') + restrOf(p).map(x => '<span class="pill restr">' + esc(x) + '</span>').join('') + al.map(a => '<span class="pill ' + a.sev + '">' + ico('warn') + esc(a.msg) + '</span>').join('') + '</div></div></div>' +
    '<div class="row">' + (state.tab !== 'registrar' ? '<button class="btn accent" type="button" data-act="tab" data-id="registrar">' + ico('plus') + 'Registrar evolução</button>' : '') + '<button class="btn" type="button" data-act="restr">' + ico('lock') + 'Precauções</button><button class="btn" type="button" data-act="faixas" data-id="paciente">' + ico('warn') + 'Faixas de alerta</button><button class="btn" type="button" data-act="docs">' + ico('note') + 'Documentos</button><button class="btn" type="button" data-act="transfer">' + ico('swap') + 'Transferir</button><button class="btn" type="button" data-act="askOut" data-id="' + p.id + '">' + ico('out') + 'Alta</button></div></div>' +
    '<div class="tabs" role="tablist">' + tabs.map(([id, n]) => '<button class="tab" role="tab" type="button" data-act="tab" data-id="' + id + '" aria-selected="' + (state.tab === id) + '">' + n + '</button>').join('') + '</div>' + body + '</div>';
}
function tResumo(p) {
  const rs = p.records, r = lastRec(p), prev = rs[rs.length - 2], ref = refOf(p);
  if (!r) return '<div class="empty">Ainda não há evolução para este paciente. <button class="btn accent sm" type="button" data-act="tab" data-id="registrar">Registrar a primeira</button></div>';
  const f = r.f, series = k => rs.slice(-10).filter(x => num(x.f[k]) != null).map(x => ({ x: dateBR(x.date), y: num(x.f[k]) }));
  const showTable = state.table.trend;
  const trends = [['spo2', 'SpO₂', '%'], ['fr', 'FR', 'irpm'], ['fc', 'FC', 'bpm']].map(([k, l, u]) => { const s = series(k); return s.length ? '<div class="trend"><h3><span>' + l + ' <small>' + u + (ref[k] ? ' · faixa ' + br(ref[k][0]) + ' a ' + br(ref[k][1]) : '') + '</small></span><b>' + s[s.length - 1].y + '</b></h3>' + lineChart(s, ref[k], u) + '</div>' : ''; }).join('');
  const table = '<div class="scroll-x"><table class="tbl"><thead><tr><th>Data</th><th>Turno</th><th>SpO₂</th><th>FR</th><th>FC</th><th>Suporte</th></tr></thead><tbody>' + rs.slice(-10).reverse().map(x => '<tr><td>' + dateBR(x.date) + '</td><td>' + esc(x.f.turno || '') + '</td><td>' + esc(x.f.spo2 || '—') + '</td><td>' + esc(x.f.fr || '—') + '</td><td>' + esc(x.f.fc || '—') + '</td><td>' + esc(x.f.sup || '—') + '</td></tr>').join('') + '</tbody></table></div>';
  let changes = '';
  if (prev) {
    const rows = [], cmp = (lab, a, b) => { if ((a || '') !== (b || '')) rows.push('<li><span>' + lab + '</span><span><s>' + esc(a || '—') + '</s> → <b>' + esc(b || '—') + '</b></span></li>'); };
    cmp('Suporte', supLabel(prev.f), supLabel(f)); cmp('FiO₂', prev.f.fio2 && prev.f.fio2 + '%', f.fio2 && f.fio2 + '%');
    [['spo2', 'SpO₂'], ['fr', 'FR'], ['fc', 'FC']].forEach(([k, l]) => cmp(l, prev.f[k], f[k]));
    cmp('Estado geral', prev.f.estado, f.estado); cmp('Secreção', prev.f.sec, f.sec); cmp('Desconforto', (prev.f.desc || []).join(', '), (f.desc || []).join(', '));
    const a = saScore(prev.f), b = saScore(f); if (a.full || b.full) cmp('Silverman-Andersen', a.full ? a.total + '/10' : '', b.full ? b.total + '/10' : '');
    if (prev.f.ims != null || f.ims != null) cmp('Mobilidade IMS', prev.f.ims != null ? prev.f.ims + '/10' : '', f.ims != null ? f.ims + '/10' : '');
    changes = '<div class="panel"><h2>Mudou desde ' + dateBR(prev.date) + '</h2>' + (rows.length ? '<ul class="changes">' + rows.join('') + '</ul>' : '<p class="muted">Sem mudanças nos itens acompanhados.</p>') + '</div>';
  }
  const gr = gasRead(f), hasGas = ['ph', 'pao2', 'pco2', 'hco3'].some(k => f[k]);
  const gas = hasGas ? '<div class="panel"><h2>Gasometria de ' + dateBR(r.date) + '</h2><div class="kv">' + [['ph', 'pH'], ['pao2', 'PaO₂'], ['pco2', 'PaCO₂'], ['hco3', 'HCO₃'], ['be', 'BE']].map(([k, l]) => '<div><span>' + l + '</span><b>' + esc(f[k] || '—') + '</b></div>').join('') + (gr.pf ? '<div><span>PaO₂/FiO₂</span><b>' + gr.pf + '</b></div>' : '') + '</div>' + (gr.text ? '<p class="read">' + gr.text + '<small>Leitura automática de apoio. Confirme com o quadro clínico.</small></p>' : '') + '</div>' : '';
  const sa = saScore(f);
  const scale = sa.full ? '<div class="panel"><h2>Silverman-Andersen</h2><div class="score"><b>' + sa.total + '/10</b><span>Desconforto ' + saClass(sa.total) + '</span></div></div>' : (f.ims != null && hasMot(f) ? '<div class="panel"><h2>Mobilidade</h2><div class="score"><b>IMS ' + f.ims + '/10</b><span>' + esc(IMS[f.ims]) + '</span></div></div>' : '');
  return '<div class="grid2"><div class="stack"><div class="panel"><div class="row spread" style="margin-bottom:12px"><h2>Tendência dos sinais vitais</h2><button class="btn sm ghost" type="button" data-act="table" data-id="trend">' + (showTable ? 'Ver gráficos' : 'Ver tabela') + '</button></div>' + (showTable ? table : '<div class="trends">' + trends + '</div>') + '</div>' +
    '<div class="panel"><h2>Escada de suporte ventilatório</h2>' + stepChart(p) + '</div>' + motorSummary(p) +
    '<div class="panel"><h2>Última evolução · ' + whenOf(r) + ' · ' + esc(r.prof) + '</h2><p style="white-space:pre-wrap;line-height:1.55;font-size:15px">' + esc(narrative(p, f, dateBR(r.date)).split('\n').slice(2).join('\n')) + '</p></div></div>' +
    '<div class="stack">' + (f.plano ? '<div class="panel"><h2>Plano e pendências</h2><p>' + esc(f.plano) + '</p></div>' : '') + changes + gas + scale + '</div></div>';
}
function tHistorico(p) {
  if (!p.records.length) return '<div class="empty">Sem registros.</div>';
  return '<ol class="tl">' + p.records.slice().reverse().map(r => '<li><div><time>' + dateBR(r.date) + ' · ' + r.time + '</time><small>' + esc(r.f.turno || '') + ' · ' + esc(r.prof) + '</small><small>' + esc((r.f.tipo || []).join(' + ')) + '</small></div><div><div class="chips" style="margin-bottom:8px"><span class="pill">' + esc(supLabel(r.f)) + '</span>' + alerts(p, r.f).map(a => '<span class="pill ' + a.sev + '">' + esc(a.msg) + '</span>').join('') + '</div><p>' + esc(narrative(p, r.f, '').split('\n').slice(2).join(' ')) + '</p></div></li>').join('') + '</ol>';
}

/* ---------- registrar ---------- */
function draftOf(p) {
  if (!state.drafts[p.id]) {
    const r = lastRec(p), base = r ? JSON.parse(JSON.stringify(r.f)) : {}, f = JSON.parse(JSON.stringify(base));
    Object.keys(f).forEach(k => { if (isTransient(k)) delete f[k]; }); f.turno = state.shift; if (!f.tipo) f.tipo = ['Respiratória']; prepDraft(p, f);
    state.drafts[p.id] = { f, base, from: r ? r.date : null, blank: !r };
  }
  return state.drafts[p.id];
}
const hasVal = v => Array.isArray(v) ? v.length > 0 : v != null && v !== '';
const changedKey = (d, k) => !d.blank && !isTransient(k) && JSON.stringify(d.f[k] ?? '') !== JSON.stringify(d.base[k] ?? '');
function fieldHtml(p, d, [k, l, u]) {
  const v = d.f[k] ?? '', out = isOut(p, k, v), r = p ? refOf(p)[k] : null;
  return '<div class="fld' + (out ? ' out' : '') + (changedKey(d, k) && v !== '' ? ' changed' : '') + '" data-fld="' + k + '"><label for="f-' + k + '">' + l + '</label><div class="box"><input id="f-' + k + '" data-k="' + k + '" inputmode="' + (['pa', 'modo', 'nascData', 'apgar'].includes(k) ? 'text' : 'decimal') + '" autocomplete="off" value="' + esc(v) + '" placeholder="—">' + (u ? '<span>' + u + '</span>' : '') + '</div><div class="hint">' + (r ? (out ? 'Fora de ' : 'Faixa ') + br(r[0]) + ' a ' + br(r[1]) : '') + '</div></div>';
}
function groupHtml(p, d, g) {
  const f = d.f;
  if (g.when && !g.when(f)) return '';
  if (MOTOR_TYPES[g.type]) return MOTOR_TYPES[g.type].html(p, d, g);
  if (g.type === 'fields') return '<div class="grp">' + (g.id === 'vm' ? '<div class="scanbar"><button class="btn sm" type="button" data-act="scanPick">' + ico('cam') + 'Fotografar ou importar tela do ventilador</button><button class="btn sm ghost" type="button" data-act="scanDemo">Testar com tela de exemplo</button></div>' : '') + (g.label ? '<div class="lab">' + g.label + '</div>' : '') + '<div class="fields">' + g.fields.map(x => fieldHtml(p, d, x)).join('') + '</div>' + (g.id === 'vm' || g.id === 'gas' ? '<div class="calc" data-calc="' + g.id + '">' + calcHtml(g.id, f) + '</div>' : '') + '</div>';
  if (g.type === 'text') return '<div class="grp"><label for="f-' + g.id + '">' + g.label + '</label>' + (g.area ? '<textarea class="txt" rows="2" id="f-' + g.id + '" data-k="' + g.id + '" placeholder="' + esc(g.ph || '') + '">' + esc(f[g.id] || '') + '</textarea>' : '<input class="txt" id="f-' + g.id + '" data-k="' + g.id + '" autocomplete="off" value="' + esc(f[g.id] || '') + '" placeholder="' + esc(g.ph || '') + '">') + '</div>';
  if (g.type === 'scale') {
    const S = SCALES[g.scale], s = scaleScore(g.scale, f);
    return '<div class="grp"><div class="lab">' + S.name + '</div><div class="sa">' + S.items.map(([k, l, o]) => '<div class="sa-row"><span>' + l + '</span><div class="opts">' + o.map(([pt, t]) => '<button type="button" class="opt" data-act="score" data-k="' + k + '" data-v="' + pt + '" aria-pressed="' + (f[k] === pt) + '"><b>' + pt + '</b>' + t + '</button>').join('') + '</div></div>').join('') + '</div>' +
      '<div class="score"><b>' + (s.n ? s.total : '—') + '/' + S.max + '</b><span>' + (s.full ? S.cls(s.total).replace(/^./, c => c.toUpperCase()) : s.n ? 'Parcial: ' + s.n + ' de ' + S.items.length + ' itens. Só entra no texto quando completa.' : 'Toque em um valor por linha. ' + S.help) + '</span></div></div>';
  }
  if (g.type === 'yn') return '<div class="grp"><div class="lab">' + g.label + '</div><div class="sa">' + g.items.map(([k, l, o]) => '<div class="sa-row yn"><span>' + l + '</span><div class="opts">' + o.map(t => '<button type="button" class="opt" data-act="pick" data-k="' + k + '" data-v="' + t + '" aria-pressed="' + (f[k] === t) + '">' + t + '</button>').join('') + '</div></div>').join('') + '</div></div>';
  if (g.type === 'ims') return '<div class="grp"><div class="lab">' + g.label + '</div><div class="ims">' + IMS.map((t, i) => '<button type="button" class="opt" data-act="score" data-k="ims" data-v="' + i + '" aria-pressed="' + (f.ims === i) + '" data-tip="' + esc(i + ': ' + t) + '" aria-label="' + esc(i + ', ' + t) + '">' + i + '</button>').join('') + '</div>' + (f.ims != null ? '<p class="read">' + esc(IMS[f.ims]) + '</p>' : '') + '</div>';
  const cur = f[g.id], many = g.type === 'many', opts = g.none ? [g.none, ...g.opts] : g.opts, baseV = d.base[g.id];
  return '<div class="grp"><div class="lab">' + g.label + (many ? ' <span style="font-weight:400">· marque todos que se aplicam</span>' : '') + '</div><div class="opts" role="group" aria-label="' + esc(g.label) + '">' + opts.map(o => {
    const on = many ? (cur || []).includes(o) : cur === o, was = many ? (baseV || []).includes(o) : baseV === o;
    return '<button type="button" class="opt' + (!d.blank && !isTransient(g.id) && on !== was ? ' changed' : '') + '" data-act="pick" data-k="' + g.id + '" data-v="' + esc(o) + '" aria-pressed="' + on + '">' + esc(o) + '</button>';
  }).join('') + '</div></div>';
}
function calcHtml(id, f) {
  if (id === 'vm') {
    const pi = num(f.pi), peep = num(f.peep), vt = num(f.vt), kg = weightKg(byId(state.pid));
    return (pi != null && peep != null ? '<span class="pill">Pressão de distensão (Pi − PEEP): <b>' + br(pi - peep) + ' cmH₂O</b></span>' : '') + (vt != null && kg ? '<span class="pill">VT por peso (' + br(kg) + ' kg): <b>' + br((vt / kg).toFixed(1)) + ' mL/kg</b></span>' : '');
  }
  const g = gasRead(f);
  return (g.text ? '<span class="pill">' + g.text + '</span>' : '') + (g.pf ? '<span class="pill">PaO₂/FiO₂: <b>' + g.pf + '</b></span>' : (num(f.pao2) != null ? '<span class="pill">Informe a FiO₂ no suporte para calcular PaO₂/FiO₂</span>' : '')) + (g.text ? '<span class="muted" style="font-size:12.5px;align-self:center">Leitura de apoio. Confirme com o quadro clínico.</span>' : '');
}
const secsOf = (p, d) => (d.kind === 'aval' ? avalForm(p.sector, p) : d.kind === 'obst' ? OBST_FORM : formFor(p.sector)).filter(s => !s.when || s.when(d.f));
function curCtx() { if (state.view === 'obstetricia') return obstCtx(); const p = byId(state.pid); return state.tab === 'avaliacao' ? avalCtx(p) : draftOf(p); }
const curPt = () => state.view === 'obstetricia' ? null : byId(state.pid);
const secDone = (s, f) => s.groups.some(g => (g.when && !g.when(f)) ? false : MOTOR_TYPES[g.type] ? MOTOR_TYPES[g.type].has(f, g) : g.type === 'fields' ? g.fields.some(x => hasVal(f[x[0]])) : g.type === 'scale' ? scaleScore(g.scale, f).n > 0 : g.type === 'yn' ? g.items.some(i => hasVal(f[i[0]])) : hasVal(f[g.id]));
function formHtml(p, d) {
  const secs = secsOf(p, d);
  return '<div class="secnav" role="navigation" aria-label="Seções da ficha">' + secs.map(s => '<button type="button" data-act="jump" data-id="' + s.id + '"' + (secDone(s, d.f) ? ' class="done"' : '') + '>' + s.title + '</button>').join('') + '</div>' +
    secs.map(s => '<section class="sec" id="sec-' + s.id + '"><h2>' + ico(s.icon) + s.title + '</h2>' + s.groups.map(g => groupHtml(p, d, g)).join('') + '</section>').join('');
}
function checks(p, f) {
  const c = [], sa = saScore(f);
  if (!(f.tipo || []).length) c.push('Marque o tipo de fisioterapia.');
  if (!f.sup) c.push('Informe o suporte ventilatório atual.');
  if (!f.spo2 || !f.fr) c.push('SpO₂ e FR alimentam o mapa de leitos e os gráficos.');
  if (ventilated(p.sector, f) && !f.peep && !f.fio2) c.push('Suporte pressórico sem PEEP nem FiO₂ registradas.');
  if (p.sector === 'ucin') for (const id in SCALES) { if (SCALES[id].motor) continue; const s = scaleScore(id, f); if (s.n && !s.full) c.push(SCALES[id].name + ' parcial: ' + s.n + ' de ' + SCALES[id].items.length + ' itens.'); }
  c.push(...motorChecks(p, f));
  alerts(p, f).forEach(a => c.push(a.msg + '.'));
  return c;
}
function liveHtml(p, d) {
  if (d.kind) return liveExtra(p, d);
  const when = dateBR(TODAY()) + '/' + TODAY().slice(0, 4), text = (state.out === 'ficha' ? ficha(p, d.f, when) : narrative(p, d.f, when)) + signature(), c = checks(p, d.f);
  const nCh = Object.keys({ ...d.f, ...d.base }).filter(k => changedKey(d, k)).length;
  return '<div class="panel"><div class="row spread"><h2 style="font-size:17px">Texto ao vivo</h2><div class="seg" role="group" aria-label="Formato do texto">' + [['corrido', 'Texto corrido'], ['ficha', 'Ficha']].map(([id, n]) => '<button type="button" data-act="out" data-id="' + id + '" aria-pressed="' + (state.out === id) + '">' + n + '</button>').join('') + '</div></div>' +
    '<div class="doc" id="doc">' + esc(text) + '</div>' +
    '<ul class="checks">' + (c.length ? c.map(x => '<li>' + ico('warn') + '<span>' + esc(x) + '</span></li>').join('') : '<li class="fine">' + ico('check') + '<span>Registro pronto para salvar.</span></li>') + '</ul>' +
    '<div class="row"><button class="btn accent" type="button" data-act="saveRec" style="flex:1">' + ico('check') + 'Salvar evolução</button><button class="btn" type="button" data-act="copyDoc">' + ico('copy') + 'Copiar texto</button></div>' +
    '<p class="muted" style="font-size:12.5px;margin-top:10px">' + (d.blank ? 'Ficha em branco.' : nCh + (nCh === 1 ? ' item alterado' : ' itens alterados') + ' em relação a ' + dateBR(d.from) + '.') + ' Rascunho guardado neste navegador.</p></div>';
}
function tRegistrar(p) {
  const d = draftOf(p), r = lastRec(p);
  const banner = d.blank
    ? (r ? '<div class="banner"><span>Ficha em branco.</span><button class="btn sm" type="button" data-act="repeat">Repetir a evolução de ' + dateBR(r.date) + '</button></div>' : '')
    : '<div class="banner"><span>Preenchida com a evolução de <b>' + dateBR(d.from) + '</b>. Altere só o que mudou. O que você alterar fica sublinhado.</span><button class="btn sm" type="button" data-act="blank">Começar em branco</button></div>';
  return '<div class="write"><div>' + banner + '<div id="form">' + formHtml(p, d) + '</div></div><aside class="live" id="live">' + liveHtml(p, d) + '</aside></div>';
}
function refreshWrite(full) {
  const p = curPt(), d = curCtx();
  if (full) $('#form').innerHTML = formHtml(p, d);
  else {
    $$('#form [data-fld]').forEach(el => { const k = el.dataset.fld, v = d.f[k] ?? '', out = isOut(p, k, v), r = p ? refOf(p)[k] : null; el.classList.toggle('out', out); el.classList.toggle('changed', changedKey(d, k) && v !== ''); if (r) $('.hint', el).textContent = (out ? 'Fora de ' : 'Faixa ') + br(r[0]) + ' a ' + br(r[1]); });
    $$('#form [data-calc]').forEach(el => el.innerHTML = calcHtml(el.dataset.calc, d.f));
    const secs = secsOf(p, d); $$('.secnav button').forEach((b, i) => secs[i] && b.classList.toggle('done', secDone(secs[i], d.f)));
  }
  $('#live').innerHTML = liveHtml(p, d);
  save();
}

/* ---------- passagem ---------- */
function sbarOf(p) {
  const r = lastRec(p), f = r ? r.f : {}, al = alerts(p), rs = p.records;
  let since = 0; for (let i = rs.length - 1; i >= 0 && rs[i].f.sup === f.sup; i--) since++;
  const before = rs[rs.length - 1 - since];
  const mo = motorSbar(p, f);
  return {
    S: p.diag + '. ' + supLabel(f) + (f.fio2 && f.sup !== 'Ar ambiente' ? ', FiO₂ ' + f.fio2 + '%' : '') + '.' + (f.estado ? ' Estado geral ' + low(f.estado) + '.' : ''),
    B: 'Internação há ' + daysSince(p.admit) + (daysSince(p.admit) === 1 ? ' dia' : ' dias') + '. ' + (p.devices.length ? 'Dispositivos: ' + p.devices.join(', ') + '.' : 'Sem dispositivos.') + (before ? ' Suporte anterior: ' + before.f.sup + ' até ' + dateBR(before.date) + '.' : '') + mo.B,
    A: ['SpO₂ ' + (f.spo2 || '—') + '%', 'FR ' + (f.fr || '—'), 'FC ' + (f.fc || '—')].join(' · ') + '.' + (al.length ? ' Atenção: ' + al.map(a => a.msg).join('; ') + '.' : ' Sem alertas.') + mo.A + (f.resp ? ' ' + f.resp : ''),
    R: ((f.plano || (mo.R ? '' : 'Sem pendências registradas na última evolução.')) + mo.R).trim()
  };
}
function vPassagem() {
  const S = SECTORS[state.sector], order = { crit: 0, warn: 1, '': 2 };
  const pts = inSector().slice().sort((a, b) => order[worst(alerts(a))] - order[worst(alerts(b))]);
  const names = { S: 'Situação', B: 'Histórico', A: 'Avaliação', R: 'Recomendação' };
  return '<div><div class="page-head"><div><h1>Passagem de plantão · ' + esc(S.name) + '</h1><p>SBAR montado a partir da última evolução de cada leito, com os mais graves primeiro.</p></div><div class="row"><button class="btn primary" type="button" data-act="printSbar">' + ico('print') + 'Imprimir passagem completa</button><button class="btn" type="button" data-act="copySbar">' + ico('copy') + 'Copiar</button></div></div>' +
    (pts.length ? '<div class="sbar">' + pts.map(p => { const s = sbarOf(p), al = alerts(p); return '<article><header><b>' + esc(p.bed) + '</b><span style="flex:1;min-width:0;overflow-wrap:anywhere">' + esc(p.name) + '</span>' + (al.length ? '<span class="pill ' + worst(al) + '">' + ico('warn') + 'Atenção</span>' : '') + '<button class="btn sm ghost" type="button" data-act="open" data-id="' + p.id + '">Abrir</button></header><dl>' + Object.keys(names).map(k => '<dt title="' + names[k] + '">' + k + '</dt><dd><small>' + names[k] + '</small>' + esc(s[k]) + '</dd>').join('') + '</dl><div class="row" style="margin-top:12px">' + statusPill(p) + '</div></article>'; }).join('') + '</div>' : '<div class="empty">Nenhum paciente no setor.</div>') + '</div>';
}
function sbarText() {
  const S = SECTORS[state.sector];
  return 'PASSAGEM DE PLANTÃO · ' + S.name + ' · ' + dateBR(TODAY()) + ' · turno da ' + low(state.shift) + '\n\n' + inSector().map(p => { const s = sbarOf(p); return 'LEITO ' + p.bed + ' · ' + p.name + ' (' + p.age + ')\nS: ' + s.S + '\nB: ' + s.B + '\nA: ' + s.A + '\nR: ' + s.R; }).join('\n\n') + signature();
}

/* ---------- indicadores ---------- */
function vIndicadores() {
  const all = state.scope === 'todos', pts = all ? state.patients : inSector();
  const days = [6, 5, 4, 3, 2, 1, 0].map(isoDay), recs = pts.flatMap(p => p.records.map(r => ({ r, p })));
  const data = days.map(d => { const rr = recs.filter(x => x.r.date === d); return { d, a: rr.filter(x => (x.r.f.tipo || []).includes('Respiratória')).length, b: rr.filter(x => hasMot(x.r.f)).length }; });
  const max = Math.max(1, ...data.map(x => x.a + x.b)), W = 620, H = 220, L = 12, B = 26, T = 22, bw = 44, slot = (W - L * 2) / 7, Hh = H - T - B;
  const bars = data.map((x, i) => {
    const cx = L + slot * i + slot / 2, ha = Hh * x.a / max, hb = Hh * x.b / max, base = H - B;
    const rect = (cls, y, h, round) => h > 0 ? '<path class="' + cls + '" d="M' + (cx - bw / 2) + ' ' + (y + h) + 'V' + (y + (round ? 4 : 0)) + (round ? 'q0-4 4-4' : '') + 'H' + (cx + bw / 2 - (round ? 4 : 0)) + (round ? 'q4 0 4 4' : '') + 'V' + (y + h) + 'Z" fill="var(--' + (cls === 'a' ? 's1' : 's2') + ')"></path>' : '';
    return rect('a', base - ha, ha, !hb) + rect('b', base - ha - hb - (ha && hb ? 2 : 0), hb, true) +
      '<text x="' + cx + '" y="' + (base - ha - hb - 8) + '" text-anchor="middle" style="fill:var(--ink);font-weight:700">' + (x.a + x.b) + '</text><text x="' + cx + '" y="' + (H - 7) + '" text-anchor="middle">' + dateBR(x.d) + '</text>' +
      '<rect class="hit" x="' + (cx - slot / 2) + '" y="0" width="' + slot + '" height="' + (H - B) + '" data-tip="' + dateBR(x.d) + ': ' + x.a + ' respiratória, ' + x.b + ' motora"></rect>';
  }).join('');
  const tot = data.reduce((s, x) => ({ a: s.a + x.a, b: s.b + x.b }), { a: 0, b: 0 }), done = pts.filter(doneToday).length;
  const byProf = {}; recs.filter(x => days.includes(x.r.date)).forEach(x => { const o = byProf[x.r.prof] = byProf[x.r.prof] || { a: 0, b: 0 }; if ((x.r.f.tipo || []).includes('Respiratória')) o.a++; if (hasMot(x.r.f)) o.b++; });
  const table = '<div class="scroll-x"><table class="tbl"><thead><tr><th>Dia</th><th>Respiratória</th><th>Motora</th><th>Total</th></tr></thead><tbody>' + data.map(x => '<tr><td>' + dateBR(x.d) + '</td><td>' + x.a + '</td><td>' + x.b + '</td><td>' + (x.a + x.b) + '</td></tr>').join('') + '</tbody></table></div>';
  return '<div><div class="page-head"><div><h1>Indicadores de atendimento</h1><p>Quantitativo dos últimos 7 dias, contado a partir das evoluções salvas. Substitui a ficha manual de quantitativo.</p></div><div class="seg" role="group" aria-label="Abrangência">' + [['setor', SECTORS[state.sector].name], ['todos', 'Os três setores']].map(([id, n]) => '<button type="button" data-act="scope" data-id="' + id + '" aria-pressed="' + (state.scope === id) + '">' + n + '</button>').join('') + '</div></div>' +
    '<div class="facts"><div class="fact"><span>Atendimentos em 7 dias</span><b>' + (tot.a + tot.b) + '</b></div><div class="fact"><span>Respiratória</span><b>' + tot.a + '</b></div><div class="fact"><span>Motora</span><b>' + tot.b + '</b></div><div class="fact"><span>Leitos evoluídos hoje</span><b>' + done + '<small> de ' + pts.length + '</small></b></div><div class="fact"><span>Obstetrícia em 7 dias</span><b>' + (state.obstRecs || []).filter(r => days.includes(r.date)).length + '</b></div></div>' +
    '<div class="grid2"><div class="panel"><div class="row spread" style="margin-bottom:10px"><h2>Atendimentos por dia</h2><button class="btn sm ghost" type="button" data-act="table" data-id="bars">' + (state.table.bars ? 'Ver gráfico' : 'Ver tabela') + '</button></div>' +
    (state.table.bars ? table : '<div class="legend"><span><i style="background:var(--s1)"></i>Respiratória</span><span><i style="background:var(--s2)"></i>Motora</span></div><svg class="chart bars" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Atendimentos por dia, respiratória e motora empilhadas"><line class="grid" x1="' + L + '" x2="' + (W - L) + '" y1="' + (H - B) + '" y2="' + (H - B) + '"></line>' + bars + '</svg>') + '</div>' +
    '<div class="panel"><h2>Por profissional</h2><div class="scroll-x"><table class="tbl"><thead><tr><th>Profissional</th><th>Resp.</th><th>Motora</th></tr></thead><tbody>' + (Object.entries(byProf).map(([n, o]) => '<tr><td>' + esc(n) + '</td><td>' + o.a + '</td><td>' + o.b + '</td></tr>').join('') || '<tr><td colspan="3" class="muted">Sem registros no período.</td></tr>') + '</tbody></table></div></div></div>' + motorIndicators(all) + '</div>';
}

/* ---------- melhorias ---------- */
const ROAD = [
  ['Já funciona neste protótipo', [
    ['Mapa de leitos por setor', 'Ocupação, pendências e alertas visíveis antes de abrir qualquer ficha.'],
    ['Linha de respiração e escada de suporte', 'Cada leito mostra o ritmo da FR e o degrau de suporte ventilatório.'],
    ['Evolução por exceção', 'A ficha abre com a evolução anterior e destaca só o que foi alterado.'],
    ['Opções que não se contradizem', 'Sim e Não, Eficaz e Ineficaz passam a ser escolha única.'],
    ['Ficha que se adapta', 'Parâmetros de VM só aparecem em VNI ou VMI. Motora só aparece quando marcada.'],
    ['Texto ao vivo', 'O texto corrido e a ficha são escritos enquanto você marca, prontos para copiar.'],
    ['Foto da tela do ventilador', 'OCR local e gratuito lê os parâmetros. A conferência é obrigatória antes de preencher.'],
    ['Cálculos automáticos', 'Silverman-Andersen, PaO₂/FiO₂, pressão de distensão, VT em mL/kg e leitura da gasometria.'],
    ['Faixas de alerta ajustáveis', 'Começam no padrão do setor e podem ser mudadas por paciente, conforme a patologia.'],
    ['Tendências e mudanças', 'Gráficos de SpO₂, FR e FC, desmame do suporte e o que mudou desde ontem.'],
    ['Passagem SBAR automática', 'Montada com a última evolução, com os casos mais graves primeiro.'],
    ['Quantitativo sem ficha manual', 'Atendimentos respiratórios e motores contados pelas evoluções salvas.'],
    ['Busca rápida e tema escuro', 'Ctrl K encontra qualquer paciente. O tema escuro ajuda no plantão noturno.']]],
  ['Trazido do sistema original nesta versão', [
    ['Avaliação inicial completa', 'Aba própria em cada paciente: procedência, nascimento, antecedentes, HDA e reflexos por posição.'],
    ['Módulo de Obstetrícia', 'Orientações de aleitamento, pega e cuidados com as mamas, com texto pronto.'],
    ['Escalas Wang e NIPS', 'Na UCIN, com o mesmo toque do Silverman-Andersen e total automático.'],
    ['Prescrição e encaminhamento', 'Em Documentos, no paciente, com assinatura e carimbo para imprimir em A4.'],
    ['Cadastro de profissionais', 'Toque no nome no topo. Nome e CREFITO entram em todos os textos e documentos.'],
    ['Arquivados, transferência de leito e backup', 'Arquivados no painel, Transferir no paciente e backup em Dados.'],
    ['Raio X, tomografia, laboratório e medicações', 'Seção Exames e medicações na evolução e na avaliação.'],
    ['Impressão da passagem de plantão', 'Gera uma folha A4 com todos os leitos e linha de assinatura.']]],
  ['Fisioterapia motora nesta versão', [
    ['Força, tônus e amplitude', 'MRC de 0 a 60 com aviso abaixo de 48, Ashworth modificada e limitação por articulação.'],
    ['Dor antes e depois', 'Numérica no Adulto, FLACC ou numérica na Pediatria.'],
    ['Segurança antes de mobilizar', 'Semáforo com critérios que a equipe edita.'],
    ['Dose do exercício e resposta ao esforço', 'Séries, tempo, carga, assistência, distância, sinais antes e depois e Borg.'],
    ['Precauções do paciente', 'Visíveis no leito, na ficha e na passagem.'],
    ['Marcos, metas e gráficos', 'Primeira sedestação, ortostatismo e deambulação, com a meta cobrada na evolução seguinte.'],
    ['Desenvolvimento motor', 'Marcos por idade na Pediatria. Posicionamento, estimulação, tônus e reflexos na UCIN.'],
    ['Orientações de alta e indicadores', 'Documento A4 com exercícios para casa, dias até cada marco e percentual mobilizado.']]],
  ['Para virar sistema de uso real', [
    ['Banco de dados compartilhado', 'Hoje cada computador guarda os próprios dados. A equipe precisa ver a mesma informação.'],
    ['Login individual e trilha de auditoria', 'Quem registrou, quando, e o que foi alterado em cada evolução.'],
    ['Adequação à LGPD', 'Dados de saúde exigem controle de acesso, registro de consentimento e hospedagem adequada.'],
    ['Assinatura e bloqueio do registro', 'Evolução salva não deve ser editada, apenas retificada com justificativa.'],
    ['Uso no celular à beira do leito', 'Instalar como aplicativo e funcionar sem internet, sincronizando depois.'],
    ['Faixas e protocolos validados pela equipe', 'As faixas de referência e a leitura da gasometria aqui são ilustrativas.'],
    ['Indicadores de gestão', 'Dias de VM, taxa de sucesso de extubação, tempo até a primeira sedestação.']]]
];
function vMelhorias() {
  return '<div><div class="page-head"><div><h1>O que mudou e o que falta</h1><p>Comparação com o protótipo original das fisioterapeutas e caminho para uso real.</p></div></div><div class="road">' + ROAD.map(([t, items], i) => '<div class="panel"><h2>' + t + '</h2><ul>' + items.map(([a, b]) => '<li>' + ico(i === 0 ? 'check' : i === 1 ? 'swap' : 'spark') + '<span><b>' + a + '</b><small>' + b + '</small></span></li>').join('') + '</ul></div>').join('') + '</div></div>';
}

/* ---------- diálogos, avisos, paleta ---------- */
let toastTimer, undoFn = null;
function toast(msg, undo) {
  const t = $('#toast'); clearTimeout(toastTimer); undoFn = undo || null;
  t.innerHTML = '<span>' + esc(msg) + '</span>' + (undo ? '<button type="button" data-act="undo">Desfazer</button>' : ''); t.hidden = false;
  toastTimer = setTimeout(() => { t.hidden = true; undoFn = null; }, undo ? 7000 : 3200);
}
function dialog(html, cls = '') { const d = $('#dlg'); d.className = cls; d.innerHTML = html; if (!d.open) d.showModal(); }
const closeDlg = () => { const d = $('#dlg'); if (d.open) d.close(); };
function copy(text, okMsg) {
  const done = () => toast(okMsg);
  const fallback = () => { const ta = document.createElement('textarea'); ta.value = text; document.body.append(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) { /* sem acesso */ } ta.remove(); ok ? done() : toast('Não foi possível copiar. Selecione o texto e use Ctrl C.'); };
  try { navigator.clipboard.writeText(text).then(done, fallback); } catch (e) { fallback(); }
}
let palItems = [], palIdx = 0;
function palette() {
  dialog('<div class="pal"><input id="palQ" type="search" placeholder="Nome, leito, diagnóstico ou ação" autocomplete="off" aria-label="Buscar"><ul id="palList" role="listbox"></ul></div>', 'pal-dlg');
  palDraw(''); $('#palQ').focus();
}
function palDraw(q) {
  const n = s => low(s).normalize('NFD').replace(/[\u0300-\u036f]/g, ''), qq = n(q.trim());
  const pts = state.patients.map(p => ({ label: p.bed + ' · ' + p.name, sub: SECTORS[p.sector].name + ' · ' + p.diag, c: 'var(--' + p.sector + ')', run: () => go('paciente', { sector: p.sector, pid: p.id, tab: 'resumo' }) }));
  const acts = [...NAV.map(([id, nm]) => ({ label: 'Ir para ' + nm, sub: 'Tela', run: () => go(id) })), ...Object.entries(SECTORS).map(([id, s]) => ({ label: 'Abrir setor ' + s.name, sub: 'Setor', c: 'var(--' + id + ')', run: () => go('painel', { sector: id, filter: 'todos' }) })), { label: 'Alternar tema claro e escuro', sub: 'Aparência', run: toggleTheme }];
  palItems = [...pts, ...acts].filter(i => !qq || n(i.label + ' ' + i.sub).includes(qq)).slice(0, 12); palIdx = 0;
  $('#palList').innerHTML = palItems.map((i, k) => '<li><button type="button" role="option" data-act="pal" data-id="' + k + '" aria-selected="' + (k === 0) + '"><i style="--c:' + (i.c || 'var(--muted)') + '"></i><span>' + esc(i.label) + '</span><small>' + esc(i.sub) + '</small></button></li>').join('') || '<li class="muted" style="padding:14px">Nada encontrado para “' + esc(q) + '”.</li>';
}
function toggleTheme() {
  const root = document.documentElement, cur = root.dataset.theme || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  state.theme = cur === 'dark' ? 'light' : 'dark'; root.dataset.theme = state.theme; save();
}

/* ---------- ações ---------- */
const ACT = {
  sector: id => go('painel', { sector: id, filter: 'todos' }),
  shift: id => { state.shift = id; render(true); },
  filter: id => { state.filter = state.filter === id ? 'todos' : id; render(true); },
  open: id => { const p = byId(id); go('paciente', { pid: id, sector: p.sector, tab: doneToday(p) || !p.records.length ? 'resumo' : 'resumo' }); },
  back: () => go('painel'),
  tab: id => { state.tab = id; render(); },
  table: id => { state.table[id] = !state.table[id]; render(true); },
  scope: id => { state.scope = id; render(true); },
  theme: toggleTheme,
  out: id => { state.out = id; refreshWrite(false); },
  jump: id => $('#sec-' + id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }),
  pick: (id, el) => {
    const p = curPt(), d = curCtx(), k = el.dataset.k, v = el.dataset.v, g = secsOf(p, d).flatMap(s => s.groups).find(x => x.id === k);
    if (g && (g.type === 'many' || g.type === 'dev')) { let a = (d.f[k] || []).slice(); a = a.includes(v) ? a.filter(x => x !== v) : [...a, v]; if (g.none) a = v === g.none ? (a.includes(v) ? [v] : []) : a.filter(x => x !== g.none); d.f[k] = a; }
    else d.f[k] = d.f[k] === v ? '' : v;
    d.onChange && d.onChange(k);
    refreshWrite(true); $('#form [data-k="' + k + '"][data-v="' + CSS.escape(v) + '"]')?.focus({ preventScroll: true });
  },
  score: (id, el) => { const d = curCtx(), k = el.dataset.k, v = Number(el.dataset.v); if (d.f[k] === v) delete d.f[k]; else d.f[k] = v; refreshWrite(true); $('#form [data-k="' + k + '"][data-v="' + v + '"]')?.focus({ preventScroll: true }); },
  blank: () => { const p = byId(state.pid), d = draftOf(p); d.f = { tipo: ['Respiratória'], turno: state.shift }; prepDraft(p, d.f); d.blank = true; render(true); },
  repeat: () => { delete state.drafts[state.pid]; render(true); },
  copyDoc: () => copy($('#doc').textContent, 'Texto copiado. Cole no prontuário.'),
  copySbar: () => copy(sbarText(), 'Passagem copiada.'),
  saveRec: () => {
    const p = byId(state.pid), d = draftOf(p);
    if (!d.f.sup) { toast('Informe o suporte ventilatório antes de salvar.'); ACT.jump('suporte'); return; }
    const rec = { date: TODAY(), time: nowTime(), prof: ME.name, f: JSON.parse(JSON.stringify(d.f)) };
    p.records.push(rec); delete state.drafts[p.id]; state.tab = 'resumo'; render();
    toast('Evolução do leito ' + p.bed + ' salva.', () => { p.records = p.records.filter(r => r !== rec); state.drafts[p.id] = d; state.tab = 'registrar'; render(); });
  },
  admit: bed => dialog('<div class="dlg-in"><h2>Admitir no leito ' + esc(bed) + '</h2><p class="muted">Use apenas dados fictícios neste protótipo.</p><form id="admitForm" data-bed="' + esc(bed) + '"><div><label for="adName">Nome</label><input class="txt" id="adName" required autocomplete="off"></div><div><label for="adAge">Idade, IG ou peso</label><input class="txt" id="adAge" required autocomplete="off" placeholder="Ex.: 4 anos · 16 kg"></div><div><label for="adDiag">Diagnóstico</label><input class="txt" id="adDiag" required autocomplete="off"></div><div class="dlg-foot"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn accent" type="submit">Admitir paciente</button></div></form></div>'),
  askOut: id => { const p = byId(id); dialog('<div class="dlg-in"><h2>Dar alta a ' + esc(p.name) + '?</h2><p class="muted">O leito ' + esc(p.bed) + ' fica livre e o histórico vai para os pacientes arquivados. Dá para desfazer logo em seguida.</p><div class="dlg-foot" style="margin-top:18px"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn primary" type="button" data-act="out2" data-id="' + id + '">Dar alta e liberar leito</button></div></div>'); },
  out2: id => { const p = byId(id); p.out = TODAY(); state.patients = state.patients.filter(x => x !== p); state.archived.push(p); closeDlg(); go('painel'); toast(p.name + ' recebeu alta. Leito ' + p.bed + ' livre.', () => { delete p.out; state.archived = state.archived.filter(x => x !== p); state.patients.push(p); render(); }); },
  askReset: () => dialog('<div class="dlg-in"><h2>Restaurar os pacientes de exemplo?</h2><p class="muted">Evoluções, admissões e altas feitas neste navegador serão apagadas.</p><div class="dlg-foot" style="margin-top:18px"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn primary" type="button" data-act="reset">Restaurar exemplo</button></div></div>'),
  reset: () => { const keep = { sector: state.sector, theme: state.theme, profs: state.profs, me: state.me }; state = Object.assign(fresh(), keep); normalize(); closeDlg(); go('painel'); toast('Pacientes de exemplo restaurados.'); },
  close: closeDlg,
  undo: () => { const fn = undoFn; $('#toast').hidden = true; undoFn = null; fn && fn(); },
  pal: id => { const it = palItems[Number(id)]; closeDlg(); it && it.run(); }
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) { if (e.target === $('#dlg')) closeDlg(); return; }
  const fn = ACT[el.dataset.act]; if (fn) { e.preventDefault(); fn(el.dataset.id, el); }
});
document.addEventListener('input', e => {
  const t = e.target;
  if (t.id === 'palQ') { palDraw(t.value); return; }
  if (t.dataset.k && (state.view === 'paciente' || state.view === 'obstetricia') && t.closest('#form')) { const d = curCtx(); d.f[t.dataset.k] = t.value.trim() === '' ? '' : t.value; d.onChange && d.onChange(t.dataset.k); refreshWrite(false); }
});
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.id !== 'admitForm') return;
  const p = { id: 'n' + Date.now(), sector: state.sector, bed: e.target.dataset.bed, name: $('#adName').value.trim(), age: $('#adAge').value.trim(), diag: $('#adDiag').value.trim(), admit: TODAY(), devices: [], ref: null, records: [] };
  state.patients.push(p); closeDlg(); go('paciente', { pid: p.id, tab: 'registrar' }); toast('Paciente admitido no leito ' + p.bed + '. Registre a primeira evolução.');
});
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && low(e.key) === 'k') { e.preventDefault(); palette(); return; }
  if ($('#dlg').open && $('#palQ')) {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); palIdx = (palIdx + (e.key === 'ArrowDown' ? 1 : -1) + palItems.length) % (palItems.length || 1); $$('#palList button').forEach((b, i) => { b.setAttribute('aria-selected', i === palIdx); if (i === palIdx) b.scrollIntoView({ block: 'nearest' }); }); }
    if (e.key === 'Enter') { e.preventDefault(); ACT.pal(palIdx); }
    return;
  }
  if (e.key === 'Enter' && e.target.matches('#form input[data-k]')) { e.preventDefault(); const all = $$('#form input[data-k], #form textarea[data-k]'); all[all.indexOf(e.target) + (e.shiftKey ? -1 : 1)]?.focus(); }
});
const tip = $('#tip');
document.addEventListener('pointermove', e => {
  const el = e.target.closest && e.target.closest('[data-tip]');
  if (!el) { tip.hidden = true; return; }
  tip.textContent = el.dataset.tip; tip.hidden = false;
  tip.style.left = Math.min(innerWidth - 90, Math.max(90, e.clientX)) + 'px'; tip.style.top = Math.max(40, e.clientY) + 'px';
});
$('#openPalette').addEventListener('click', palette);
addEventListener('hashchange', () => { const v = location.hash.slice(1); if (NAV.some(n => n[0] === v) && v !== state.view) { state.view = v; render(); } });
const initials = n => n.replace(/^Ft\.?\s*/i, '').split(/\s+/).filter(Boolean).slice(0, 2).map(w => w[0]).join('').toUpperCase() || 'FT';

function boot(data) {
  state = (data && data.v === 1 && Array.isArray(data.patients)) ? data : (load() || fresh());
  state.shift = state.shift || autoShift(); state.table = state.table || {}; state.drafts = state.drafts || {};
  state.profs = state.profs && state.profs.length ? state.profs : [{ id: 'me', name: ME.name, reg: ME.reg }]; state.obstRecs = state.obstRecs || []; state.archived = state.archived || [];
  Object.assign(ME, state.profs.find(x => x.id === state.me) || state.profs[0]); state.me = ME.id;
  if (state.theme !== 'auto') document.documentElement.dataset.theme = state.theme;
  else if (!document.documentElement.dataset.theme && matchMedia('(prefers-color-scheme: dark)').matches) document.documentElement.dataset.theme = 'dark';
  const h = location.hash.slice(1); if (NAV.some(n => n[0] === h)) state.view = h;
  window.claude?.hot?.snapshot?.(() => state);
  render();
}
