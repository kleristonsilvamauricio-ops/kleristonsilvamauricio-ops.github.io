/* Itens trazidos do sistema original: avaliação inicial, obstetrícia, documentos e impressão,
   cadastro de profissionais, arquivados, transferência de leito e backup. */
'use strict';

/* ---------- impressão ----------
   A página hospedada não pode abrir a janela de impressão. Por isso o botão salva uma folha A4
   em HTML que abre a impressão sozinha. Fora do Claude, imprime direto. */
let DL = null;
try { window.claude?.use?.('downloads').then(x => { DL = x; }, () => {}); } catch (e) { /* sem downloads */ }
const fullDate = () => dateBR(TODAY()) + '/' + TODAY().slice(0, 4);
const slug = s => low(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
function sheet(title, sub, body) {
  return '<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><title>' + esc(title) + '</title><style>' +
    '@page{size:A4;margin:14mm}*{box-sizing:border-box}body{font:11pt/1.45 Arial,Helvetica,sans-serif;color:#000;margin:0}' +
    '.lh{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.5px solid #222;padding-bottom:3mm;margin-bottom:5mm}.lh b{font-size:12pt}.lh span{font-size:9.5pt}' +
    'h1{font-size:14pt;margin:0 0 1mm;text-transform:uppercase;letter-spacing:.02em}.sub{font-size:10pt;margin:0 0 5mm}' +
    '.pt{border:1px solid #555;margin:0 0 3.5mm;break-inside:avoid}.pt h2{font-size:10.5pt;margin:0;padding:1.5mm 2.5mm;background:#e9e9e9;border-bottom:1px solid #555}' +
    '.pt table{width:100%;border-collapse:collapse}.pt td{padding:1.2mm 2.5mm;vertical-align:top;font-size:10pt;border-top:1px solid #ccc}.pt tr:first-child td{border-top:0}.pt td:first-child{width:8mm;font-weight:700;text-align:center;border-right:1px solid #ccc}' +
    'pre{font:11pt/1.55 Arial,Helvetica,sans-serif;white-space:pre-wrap;margin:0}' +
    '.sign{margin-top:16mm;display:flex;justify-content:flex-end;break-inside:avoid}.sign div{width:78mm;border-top:1px solid #000;padding-top:1.5mm;text-align:center;font-size:10pt}.sign small{display:block;font-size:8.5pt;letter-spacing:.06em;margin-top:1mm}' +
    '@media screen{body{max-width:190mm;margin:10mm auto;padding:0 6mm}}</style></head><body>' +
    '<div class="lh"><b>Hospital Regional de Queimadas</b><span>Serviço de Fisioterapia</span></div><h1>' + esc(title) + '</h1><p class="sub">' + esc(sub) + '</p>' + body +
    '<div class="sign"><div>' + esc(ME.name) + ' · ' + esc(ME.reg) + '<small>ASSINATURA / CARIMBO</small></div></div>' +
    '<scr' + 'ipt>addEventListener("load",function(){setTimeout(function(){try{print()}catch(e){}},350)})</scr' + 'ipt></body></html>';
}
function printSheet(title, sub, body, plain) {
  const html = sheet(title, sub, body), name = slug(title + ' ' + sub).slice(0, 80) + '.html';
  if (!window.claude) {
    const fr = document.createElement('iframe'); fr.style.cssText = 'position:fixed;width:0;height:0;border:0;visibility:hidden'; fr.srcdoc = html; document.body.append(fr); setTimeout(() => fr.remove(), 120000); return;
  }
  if (DL) {
    DL.save({ filename: name, data: html }).then(() => toast('Folha salva. Abra o arquivo: a janela de impressão aparece sozinha.'),
      e => { if (e && e.code === 'declined') toast('Impressão cancelada.'); else printHelp(plain); });
    return;
  }
  printHelp(plain);
}
function printHelp(plain) {
  dialog('<div class="dlg-in"><h2>Impressão indisponível nesta tela</h2><p class="muted">Não consegui gerar a folha de impressão aqui. Copie o texto e cole em um editor para imprimir, ou use Compartilhar e depois Exportar no topo da página.</p><textarea class="txt" id="plainOut" rows="10" readonly style="margin-top:12px">' + esc(plain) + '</textarea><div class="dlg-foot" style="margin-top:12px"><button class="btn" type="button" data-act="close">Fechar</button><button class="btn accent" type="button" data-act="copyPlain">' + ico('copy') + 'Copiar texto</button></div></div>');
}
const preBody = text => '<pre>' + esc(text) + '</pre>';

/* ---------- avaliação inicial ---------- */
function avalCtx(p) {
  p.aval = p.aval || {};
  if (!p.aval.devices) p.aval.devices = p.devices.slice();
  if (p.aval.diag == null) p.aval.diag = p.diag;
  if (p.aval.pront == null && p.pront) p.aval.pront = p.pront;
  return { f: p.aval, base: {}, blank: true, kind: 'aval', onChange: k => { if (k === 'devices') p.devices = p.aval.devices.slice(); if (k === 'diag' && p.aval.diag) p.diag = p.aval.diag; if (k === 'pront') p.pront = p.aval.pront; } };
}
function avalText(p) {
  const f = avalCtx(p).f, S = SECTORS[p.sector];
  return ['Avaliação fisioterapêutica inicial · ' + S.name + ' · leito ' + p.bed + ' · ' + fullDate(), p.name + ' · ' + p.age, '', ...fichaLines(avalForm(p.sector, p), f)].join('\n');
}
function tAvaliacao(p) {
  const d = avalCtx(p);
  return '<div class="write"><div><div class="banner"><span>Dados de admissão que não mudam a cada evolução. O exame respiratório e os sinais vitais ficam na evolução. Tudo é guardado enquanto você digita.</span></div><div id="form">' + formHtml(p, d) + '</div></div><aside class="live" id="live">' + liveHtml(p, d) + '</aside></div>';
}

/* ---------- obstetrícia ---------- */
function obstCtx() { state.obst = state.obst || { turno: state.shift }; return { f: state.obst, base: {}, blank: true, kind: 'obst' }; }
function obstText(f) {
  const part = (lab, a) => (a || []).length ? lab + ': ' + low(list(a)) + '.' : '';
  const body = [part('Aleitamento materno', f.aleit), part('Pega e posicionamento', f.pega), part('Cuidados com as mamas', f.mamas)].filter(Boolean);
  return ['Evolução fisioterapêutica · Obstetrícia · ' + fullDate() + (f.turno ? ' · turno da ' + low(f.turno) : ''),
    'Paciente: ' + (f.nome || '—') + (f.pront ? ' · Prontuário: ' + f.pront : ''),
    body.length ? 'Realizado atendimento fisioterapêutico à puérpera, com orientações e condutas. ' + body.join(' ') : 'Nenhuma orientação marcada.',
    f.obs ? 'Observações: ' + f.obs.replace(/\.?\s*$/, '.') : ''].filter(Boolean).join('\n');
}
function vObst() {
  const d = obstCtx(), today = (state.obstRecs || []).filter(r => r.date === TODAY());
  return '<div><div class="page-head"><div><h1>Obstetrícia</h1><p>Atendimento à puérpera: aleitamento, pega e cuidados com as mamas. Marque só o que foi abordado.</p></div></div>' +
    '<div class="write"><div><div id="form">' + formHtml(null, d) + '</div>' +
    '<div class="panel"><h2>Atendimentos de hoje (' + today.length + ')</h2>' + (today.length ? '<ul class="plain">' + today.map(r => '<li><b>' + esc(r.f.nome || 'Sem nome') + '</b><small>' + r.time + ' · ' + esc(r.prof) + ' · ' + ((r.f.aleit || []).length + (r.f.pega || []).length + (r.f.mamas || []).length) + ' orientações</small></li>').join('') + '</ul>' : '<p class="muted">Nenhum atendimento salvo hoje.</p>') + '</div></div>' +
    '<aside class="live" id="live">' + liveHtml(null, d) + '</aside></div></div>';
}
function liveExtra(p, d) {
  const aval = d.kind === 'aval', text = (aval ? avalText(p) : obstText(d.f)) + signature();
  return '<div class="panel"><h2 style="font-size:17px">' + (aval ? 'Avaliação em texto' : 'Texto ao vivo') + '</h2><div class="doc" id="doc">' + esc(text) + '</div><div class="row">' +
    (aval ? '' : '<button class="btn accent" type="button" data-act="saveObst" style="flex:1">' + ico('check') + 'Salvar atendimento</button>') +
    '<button class="btn" type="button" data-act="copyDoc">' + ico('copy') + 'Copiar texto</button><button class="btn" type="button" data-act="' + (aval ? 'printAval' : 'printObst') + '">' + ico('print') + 'Imprimir</button></div></div>';
}

/* ---------- documentos do paciente ---------- */
function docText(kind, p) {
  const S = SECTORS[p.sector], r = lastRec(p), f = r ? r.f : {}, head = 'PACIENTE: ' + p.name + '\nPRONTUÁRIO: ' + (p.pront || '________') + '\nSETOR: ' + S.name + '     LEITO: ' + p.bed + '\nDIAGNÓSTICO: ' + p.diag + '\n';
  if (kind === 'prescricao') {
    const today = p.records.filter(x => x.date === TODAY()), a = today.filter(x => (x.f.tipo || []).includes('Respiratória')).length, b = today.filter(x => hasMot(x.f)).length;
    return head + '\nFISIOTERAPIA RESPIRATÓRIA (quant.): ' + (a || '____') + '\nFISIOTERAPIA MOTORA (quant.): ' + (b || '____') + '\nTOTAL DE ATENDIMENTOS: ' + (a + b || '____') +
      '\n\nCONDUTA RESPIRATÓRIA: ' + ((f.condR || []).join(', ') || '—') + '\nCONDUTA MOTORA: ' + ((f.condM || []).join(', ') || '—') + '\n\nDATA: ' + fullDate();
  }
  if (kind === 'alta') return dischargeText(p, head);
  const sups = p.records.map(x => x.f.sup).filter((v, i, a) => v && v !== a[i - 1]);
  return head + '\nInternação há ' + daysSince(p.admit) + ' dia(s). Dispositivos: ' + (p.devices.join(', ') || 'nenhum') + '.' +
    (sups.length ? '\nEvolução do suporte ventilatório: ' + sups.join(' → ') + '.' : '') +
    (r ? '\n\nÚltima evolução (' + dateBR(r.date) + '): ' + narrative(p, f, '').split('\n').slice(2).join(' ') : '') +
    '\n\nEncaminhado para fisioterapia ambulatorial: ' + low(list(f.tipo && f.tipo.length ? f.tipo : ['Respiratória'])) + '.\n\nDATA: ' + fullDate();
}
const DOCS = { prescricao: 'Prescrição fisioterapêutica', encaminhamento: 'Encaminhamento de fisioterapia', alta: 'Orientações de alta e exercícios em casa' };
let docKind = null;

/* ---------- ações ---------- */
Object.assign(ACT, {
  copyPlain: () => copy($('#plainOut').value, 'Texto copiado.'),
  printSbar: () => {
    const S = SECTORS[state.sector], order = { crit: 0, warn: 1, '': 2 }, pts = inSector().slice().sort((a, b) => order[worst(alerts(a))] - order[worst(alerts(b))]);
    if (!pts.length) { toast('Não há pacientes neste setor para imprimir.'); return; }
    const body = pts.map(p => { const s = sbarOf(p); return '<div class="pt"><h2>Leito ' + esc(p.bed) + ' · ' + esc(p.name) + ' · ' + esc(p.age) + (doneToday(p) ? '' : ' · evolução pendente') + '</h2><table>' + ['S', 'B', 'A', 'R'].map(k => '<tr><td>' + k + '</td><td>' + esc(s[k]) + '</td></tr>').join('') + '</table></div>'; }).join('');
    printSheet('Passagem de plantão ' + S.name, fullDate() + ' · turno da ' + low(state.shift) + ' · ' + pts.length + ' pacientes', body, sbarText());
  },
  printAval: () => { const p = byId(state.pid); printSheet('Avaliação fisioterapêutica inicial', SECTORS[p.sector].name + ' · leito ' + p.bed + ' · ' + fullDate(), preBody(avalText(p).split('\n').slice(1).join('\n')), avalText(p)); },
  printObst: () => { const t = obstText(obstCtx().f); printSheet('Evolução fisioterapêutica Obstetrícia', fullDate(), preBody(t.split('\n').slice(1).join('\n')), t); },
  saveObst: () => {
    const f = obstCtx().f;
    if (!f.nome) { toast('Informe o nome da paciente antes de salvar.'); $('#f-nome')?.focus(); return; }
    const rec = { date: TODAY(), time: nowTime(), prof: ME.name, f: JSON.parse(JSON.stringify(f)) };
    state.obstRecs.push(rec); state.obst = null; render();
    toast('Atendimento de ' + rec.f.nome + ' salvo.', () => { state.obstRecs = state.obstRecs.filter(x => x !== rec); state.obst = rec.f; render(); });
  },
  docs: () => dialog('<div class="dlg-in"><h2>Documentos</h2><p class="muted">O texto abre preenchido com os dados do paciente e pode ser ajustado antes de imprimir.</p><div class="stack" style="margin-top:14px;gap:8px">' + Object.entries(DOCS).map(([k, n]) => '<button class="btn" type="button" data-act="doc" data-id="' + k + '" style="justify-content:flex-start">' + ico('note') + n + '</button>').join('') + '</div><div class="dlg-foot" style="margin-top:14px"><button class="btn ghost" type="button" data-act="close">Fechar</button></div></div>'),
  doc: kind => { docKind = kind; const p = byId(state.pid); dialog('<div class="dlg-in"><h2>' + DOCS[kind] + '</h2><p class="muted">Sai em A4 com cabeçalho do hospital e linha de assinatura de ' + esc(ME.name) + '.</p><textarea class="txt" id="docEdit" rows="16" style="margin-top:12px;font-size:14.5px;line-height:1.5" aria-label="Texto do documento">' + esc(docText(kind, p)) + '</textarea><div class="dlg-foot" style="margin-top:12px"><button class="btn ghost" type="button" data-act="close">Fechar</button><button class="btn" type="button" data-act="docCopy">' + ico('copy') + 'Copiar</button><button class="btn accent" type="button" data-act="docPrint">' + ico('print') + 'Imprimir</button></div></div>', 'wide'); },
  docCopy: () => copy($('#docEdit').value, 'Documento copiado.'),
  docPrint: () => { const p = byId(state.pid), t = $('#docEdit').value; closeDlg(); printSheet(DOCS[docKind], SECTORS[p.sector].name + ' · leito ' + p.bed, preBody(t), t); },

  transfer: () => {
    const p = byId(state.pid), taken = inSector(p.sector).map(x => x.bed);
    const areas = SECTORS[p.sector].areas.map(a => { const free = a.beds.filter(b => !taken.includes(b)); return free.length ? '<div class="grp"><div class="lab">' + esc(a.name) + '</div><div class="opts">' + free.map(b => '<button class="opt" type="button" data-act="transfer2" data-id="' + esc(b) + '">' + esc(b) + '</button>').join('') + '</div></div>' : ''; }).join('');
    dialog('<div class="dlg-in"><h2>Transferir ' + esc(p.name) + '</h2><p class="muted">Leito atual: ' + esc(p.bed) + '. Escolha um leito livre do setor. O histórico acompanha o paciente.</p><div style="margin-top:14px">' + (areas || '<p>Não há leito livre neste setor.</p>') + '</div><div class="dlg-foot"><button class="btn" type="button" data-act="close">Cancelar</button></div></div>');
  },
  transfer2: bed => { const p = byId(state.pid), old = p.bed; p.bed = bed; closeDlg(); render(true); toast('Transferido do leito ' + old + ' para o ' + bed + '.', () => { p.bed = old; render(true); }); },

  arquivo: () => {
    const rows = state.archived.map((p, i) => '<li><span><b>' + esc(p.name) + '</b><small>' + SECTORS[p.sector].name + ' · leito ' + esc(p.bed) + ' · ' + p.records.length + ' evoluções · ' + esc(p.diag) + '</small></span><span class="row"><button class="btn sm" type="button" data-act="reabrir" data-id="' + i + '">Reabrir</button><button class="btn sm ghost" type="button" data-act="excluir" data-id="' + i + '">Excluir</button></span></li>').join('');
    dialog('<div class="dlg-in"><h2>Pacientes arquivados</h2><p class="muted">Quem recebeu alta fica aqui com todo o histórico.</p>' + (rows ? '<ul class="plain" style="margin-top:14px">' + rows + '</ul>' : '<p style="margin-top:14px">Nenhum paciente arquivado.</p>') + '<div class="dlg-foot" style="margin-top:14px"><button class="btn" type="button" data-act="close">Fechar</button></div></div>', 'wide');
  },
  reabrir: i => {
    const p = state.archived[Number(i)], taken = inSector(p.sector).map(x => x.bed), all = SECTORS[p.sector].areas.flatMap(a => a.beds), bed = taken.includes(p.bed) ? all.find(b => !taken.includes(b)) : p.bed;
    if (!bed) { toast('Não há leito livre em ' + SECTORS[p.sector].name + ' para reabrir.'); return; }
    delete p.out; p.bed = bed; state.archived = state.archived.filter(x => x !== p); state.patients.push(p); closeDlg(); go('paciente', { sector: p.sector, pid: p.id, tab: 'resumo' }); toast(p.name + ' reaberto no leito ' + bed + '.');
  },
  excluir: (i, el) => {
    if (el.dataset.sure) { const p = state.archived[Number(i)]; state.archived = state.archived.filter(x => x !== p); save(); ACT.arquivo(); toast('Registro de ' + p.name + ' excluído definitivamente.'); return; }
    el.dataset.sure = '1'; el.textContent = 'Confirmar exclusão'; el.classList.remove('ghost'); el.classList.add('primary');
  },

  profs: () => dialog('<div class="dlg-in"><h2>Profissionais</h2><p class="muted">O profissional em uso assina evoluções, passagem e documentos.</p><ul class="plain" style="margin-top:14px">' +
    state.profs.map(x => '<li><span><b>' + esc(x.name) + '</b><small>' + esc(x.reg) + '</small></span><span class="row">' + (x.id === state.me ? '<span class="pill ok">' + ico('check') + 'Em uso</span>' : '<button class="btn sm" type="button" data-act="useProf" data-id="' + x.id + '">Usar</button><button class="btn sm ghost" type="button" data-act="delProf" data-id="' + x.id + '">Excluir</button>') + '</span></li>').join('') + '</ul>' +
    '<form id="profForm"><div><label for="pfName">Nome</label><input class="txt" id="pfName" required autocomplete="off" placeholder="Ex.: Ft. Maria Souza"></div><div><label for="pfReg">CREFITO</label><input class="txt" id="pfReg" required autocomplete="off" placeholder="Ex.: CREFITO-1 000000-F"></div><div class="dlg-foot"><button class="btn" type="button" data-act="close">Fechar</button><button class="btn accent" type="submit">Cadastrar e usar</button></div></form></div>'),
  useProf: id => { const x = state.profs.find(y => y.id === id); if (!x) return; state.me = id; Object.assign(ME, x); render(true); ACT.profs(); toast(x.name + ' em uso.'); },
  delProf: id => { state.profs = state.profs.filter(x => x.id !== id); save(); ACT.profs(); },

  dados: () => dialog('<div class="dlg-in"><h2>Dados deste navegador</h2><p class="muted">' + state.patients.length + ' pacientes internados, ' + state.archived.length + ' arquivados, ' + state.patients.concat(state.archived).reduce((n, p) => n + p.records.length, 0) + ' evoluções e ' + state.obstRecs.length + ' atendimentos de obstetrícia.</p><div class="stack" style="margin-top:14px;gap:8px">' +
    '<button class="btn" type="button" data-act="bkExport" style="justify-content:flex-start">' + ico('db') + 'Exportar backup</button>' +
    '<button class="btn" type="button" data-act="bkPick" style="justify-content:flex-start">' + ico('out') + 'Importar backup</button>' +
    '<button class="btn" type="button" data-act="arquivo" style="justify-content:flex-start">' + ico('box') + 'Pacientes arquivados (' + state.archived.length + ')</button>' +
    '<button class="btn" type="button" data-act="faixas" data-id="setor" style="justify-content:flex-start">' + ico('warn') + 'Faixas de alerta padrão de ' + SECTORS[state.sector].name + '</button>' +
    (state.mode === 'uso' ? '' : '<button class="btn accent" type="button" data-act="askUso" style="justify-content:flex-start">' + ico('check') + 'Começar a usar: apagar pacientes de exemplo</button>') +
    '<button class="btn" type="button" data-act="askReset" style="justify-content:flex-start">' + ico('reset') + 'Restaurar pacientes de exemplo</button></div><div class="dlg-foot" style="margin-top:14px"><button class="btn ghost" type="button" data-act="close">Fechar</button></div></div>'),
  bkExport: () => {
    const json = JSON.stringify({ app: 'fisio-hrq', saved: new Date().toISOString(), state }, null, 1), name = 'backup-fisioterapia-' + TODAY() + '.json';
    if (DL) { DL.save({ filename: name, data: json }).then(() => toast('Backup salvo em ' + name + '.'), e => toast(e && e.code === 'declined' ? 'Backup cancelado.' : 'Não foi possível salvar o backup aqui.')); return; }
    if (!window.claude) { try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' })); a.download = name; a.click(); toast('Backup salvo em ' + name + '.'); return; } catch (e) { /* cai na cópia */ } }
    copy(json, 'Backup copiado. Cole em um arquivo de texto e guarde.');
  },
  bkPick: () => $('#bkFile').click(),
  bkApply: () => { if (!pendingBackup) return; const keep = { theme: state.theme }; state = Object.assign(pendingBackup, keep); pendingBackup = null; closeDlg(); normalize(); go('painel'); toast('Backup restaurado.'); }
});
/* ---------- faixas de alerta ---------- */
const REF_ROWS = [['spo2', 'SpO₂', '%'], ['fr', 'FR', 'irpm'], ['fc', 'FC', 'bpm'], ['temp', 'Temperatura', '°C']];
let refScope = 'paciente';
function faixasDialog(scope) {
  const p = state.view === 'paciente' ? byId(state.pid) : null; refScope = p ? scope : 'setor';
  const sec = p ? p.sector : state.sector, S = SECTORS[sec], cur = refScope === 'paciente' ? refOf(p) : sectorRef(sec), std = refScope === 'paciente' ? sectorRef(sec) : S.ref;
  const custom = refScope === 'paciente' ? !!p.ref : !!(state.refs && state.refs[sec]);
  dialog('<div class="dlg-in"><h2>Faixas de alerta</h2><p class="muted">Valores fora da faixa ficam marcados no campo, no leito e na passagem. ' + (refScope === 'paciente' ? 'Ajuste para ' + esc(p.name) + ' conforme a patologia, por exemplo uma meta de SpO₂ mais baixa.' : 'Vale para todos os pacientes de ' + S.name + ' que não têm faixa própria.') + '</p>' +
    (p ? '<div class="seg" role="group" aria-label="Onde aplicar" style="margin-top:12px"><button type="button" data-act="faixas" data-id="paciente" aria-pressed="' + (refScope === 'paciente') + '">Só este paciente</button><button type="button" data-act="faixas" data-id="setor" aria-pressed="' + (refScope === 'setor') + '">Padrão de ' + S.name + '</button></div>' : '') +
    '<form id="refForm"><div class="refgrid"><span></span><b>Mínimo</b><b>Máximo</b><span class="muted">Padrão</span>' + REF_ROWS.map(([k, l, u]) => '<label for="rf-' + k + '-0">' + l + ' <small>' + u + '</small></label><input class="txt" id="rf-' + k + '-0" inputmode="decimal" autocomplete="off" aria-label="' + l + ' mínimo" value="' + br(cur[k][0]) + '"><input class="txt" id="rf-' + k + '-1" inputmode="decimal" autocomplete="off" aria-label="' + l + ' máximo" value="' + br(cur[k][1]) + '"><span class="muted">' + br(std[k][0]) + ' a ' + br(std[k][1]) + '</span>').join('') + '</div>' +
    '<p class="pill ' + (custom ? 'warn' : 'ok') + '" style="align-self:flex-start">' + (custom ? 'Faixa personalizada em uso' : 'Usando o padrão') + '</p>' +
    '<div class="dlg-foot"><button class="btn ghost" type="button" data-act="faixasPadrao">Voltar ao padrão</button><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn accent" type="submit">Salvar faixas</button></div></form></div>');
}
Object.assign(ACT, {
  faixas: id => faixasDialog(id || 'paciente'),
  faixasPadrao: () => { const p = byId(state.pid); if (refScope === 'paciente' && p) p.ref = null; else { state.refs = state.refs || {}; delete state.refs[p && state.view === 'paciente' ? p.sector : state.sector]; } closeDlg(); render(true); toast('Faixas de volta ao padrão.'); },
  askUso: () => dialog('<div class="dlg-in"><h2>Começar a usar com pacientes reais?</h2><p class="muted">Os pacientes de exemplo, as evoluções de teste e os atendimentos de obstetrícia serão apagados. Profissionais e faixas de alerta ficam. Os dados passam a ficar só neste aparelho e navegador: sem login, sem cópia automática e sem acesso por outro computador. Exporte o backup todos os dias.</p><div class="dlg-foot" style="margin-top:18px"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn primary" type="button" data-act="uso">Apagar exemplos e começar</button></div></div>'),
  uso: () => { Object.assign(state, { mode: 'uso', patients: [], archived: [], obstRecs: [], drafts: {}, obst: null, pid: null, filter: 'todos' }); closeDlg(); go('painel'); toast('Pronto para uso. Toque em um leito livre para admitir.'); }
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'refForm') return;
  const out = {}; let bad = '';
  for (const [k, l] of REF_ROWS) { const a = num($('#rf-' + k + '-0').value), b = num($('#rf-' + k + '-1').value); if (a == null || b == null || a >= b) { bad = l; break; } out[k] = [a, b]; }
  if (bad) { toast(bad + ': informe mínimo e máximo, com o mínimo menor que o máximo.'); return; }
  const p = byId(state.pid);
  if (refScope === 'paciente' && p) p.ref = out; else { state.refs = state.refs || {}; state.refs[p && state.view === 'paciente' ? p.sector : state.sector] = out; }
  closeDlg(); render(true); toast(refScope === 'paciente' && p ? 'Faixas de ' + p.name + ' salvas.' : 'Padrão do setor salvo.');
});
let pendingBackup = null;
function normalize() {
  state.table = state.table || {}; state.drafts = state.drafts || {}; state.archived = state.archived || []; state.obstRecs = state.obstRecs || []; state.refs = state.refs || {}; state.mode = state.mode || 'demo';
  state.profs = state.profs && state.profs.length ? state.profs : [{ id: 'me', name: 'Ft. Demonstração', reg: 'CREFITO 000000-F' }];
  Object.assign(ME, state.profs.find(x => x.id === state.me) || state.profs[0]); state.me = ME.id;
}
document.addEventListener('change', e => {
  if (e.target.id !== 'bkFile' || !e.target.files[0]) return;
  const rd = new FileReader();
  rd.onload = () => {
    try {
      const d = JSON.parse(rd.result), st = d && d.state ? d.state : d;
      if (!st || st.v !== 1 || !Array.isArray(st.patients) || st.patients.some(p => !p.id || !SECTORS[p.sector] || !Array.isArray(p.records))) throw new Error('formato');
      pendingBackup = st;
      dialog('<div class="dlg-in"><h2>Substituir os dados atuais?</h2><p class="muted">O backup' + (d.saved ? ' de ' + esc(String(d.saved).slice(0, 10).split('-').reverse().join('/')) : '') + ' tem ' + st.patients.length + ' pacientes internados e ' + (st.archived || []).length + ' arquivados. Os dados que estão agora neste navegador serão trocados por ele.</p><div class="dlg-foot" style="margin-top:18px"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn primary" type="button" data-act="bkApply">Restaurar este backup</button></div></div>');
    } catch (err) { toast('Este arquivo não é um backup válido da Fisioterapia HRQ.'); }
  };
  rd.readAsText(e.target.files[0]); e.target.value = '';
});
document.addEventListener('submit', e => {
  if (e.target.id !== 'profForm') return;
  const x = { id: 'pf' + Date.now(), name: $('#pfName').value.trim(), reg: $('#pfReg').value.trim() };
  if (!x.name || !x.reg) return;
  state.profs.push(x); state.me = x.id; Object.assign(ME, x); closeDlg(); render(true); toast(x.name + ' cadastrado e em uso.');
});
