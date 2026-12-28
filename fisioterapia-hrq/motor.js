/* Fisioterapia motora: força, tônus, dor, segurança, exercício, esforço, precauções,
   marcos, metas, desenvolvimento, orientações de alta e indicadores. */
'use strict';

const MRC = ['Abdução do ombro', 'Flexão do cotovelo', 'Extensão do punho', 'Flexão do quadril', 'Extensão do joelho', 'Dorsiflexão do tornozelo'];
const MRC_HELP = ['Sem contração', 'Contração visível, sem movimento', 'Movimento sem a gravidade', 'Vence a gravidade', 'Vence alguma resistência', 'Força normal'];
const ASH = ['Flexores do cotovelo', 'Flexores do punho', 'Flexores do joelho', 'Plantiflexores'];
const ASH_OPTS = ['0', '1', '1+', '2', '3', '4'];
const FLACC = [
  ['Face', ['Neutra ou sorrindo', 'Careta ocasional, retraída', 'Queixo tremendo, mandíbula cerrada']],
  ['Pernas', ['Relaxadas', 'Inquietas, tensas', 'Chutando ou encolhidas']],
  ['Atividade', ['Quieta, move-se bem', 'Contorce-se, tensa', 'Arqueada, rígida']],
  ['Choro', ['Sem choro', 'Gemidos, queixa ocasional', 'Choro contínuo, gritos']],
  ['Consolo', ['Tranquila', 'Acalma com toque ou conversa', 'Difícil de consolar']]];
for (const [id, name] of [['fla', 'FLACC antes do atendimento'], ['fld', 'FLACC depois do atendimento']])
  SCALES[id] = { name, max: 10, motor: true, help: '0 sem dor · 1 a 3 leve · 4 a 6 moderada · 7 a 10 intensa', cls: t => t === 0 ? 'sem dor' : t <= 3 ? 'leve' : t <= 6 ? 'moderada' : 'intensa', items: FLACC.map(([l, o], i) => [id + '_' + i, l, o.map((t, j) => [j, t])]) };

/* Textos iniciais: ponto de partida para a equipe revisar em "Editar critérios". */
const SAFETY_STD = {
  hemo: 'PA e FC estáveis e dentro da meta do paciente, sem piora recente',
  resp: 'SpO₂ na faixa do paciente, FR e esforço respiratório controlados',
  neuro: 'Desperta e responde de forma segura, sem agitação ou crise recente',
  disp: 'Tubos, cateteres e drenos fixos e com folga para o movimento'
};
const SAFETY_NAME = { hemo: 'Hemodinâmica', resp: 'Respiratória', neuro: 'Neurológica', disp: 'Dispositivos' };
const DEV_STD = {
  'Até 3 meses': ['Levanta a cabeça em prono', 'Movimenta braços e pernas', 'Abre as mãos', 'Acompanha com o olhar'],
  '4 a 6 meses': ['Sustenta a cabeça', 'Apoia nos antebraços em prono', 'Leva as mãos à linha média', 'Alcança objetos', 'Rola'],
  '7 a 9 meses': ['Senta sem apoio', 'Transfere objetos entre as mãos', 'Arrasta ou engatinha'],
  '10 a 12 meses': ['Fica em pé com apoio', 'Anda apoiada nos móveis', 'Faz pinça com os dedos'],
  '13 a 18 meses': ['Anda sem apoio', 'Agacha e levanta', 'Empilha dois blocos'],
  '19 a 24 meses': ['Corre', 'Chuta bola', 'Sobe degraus com ajuda'],
  '2 a 5 anos': ['Pula com os dois pés', 'Sobe escada alternando os pés', 'Fica em um pé só por instantes']
};
const RESTR = ['Repouso no leito', 'Sem carga em MID', 'Sem carga em MIE', 'Carga parcial em MID', 'Carga parcial em MIE', 'Precaução de queda', 'Precaução esternal', 'Cabeceira elevada', 'Manuseio mínimo'];
const safetyText = k => (state.safety && state.safety[k]) || SAFETY_STD[k];
const devList = b => (state.dev && state.dev[b]) || DEV_STD[b] || [];
const restrOf = p => [...(p.restr || []), p.restrTxt].filter(Boolean);

/* ---------- cálculos ---------- */
function mrcScore(f) {
  const v = MRC.flatMap((_, i) => [f['mrc_' + i + 'D'], f['mrc_' + i + 'E']]).filter(x => typeof x === 'number');
  return { n: v.length, total: v.reduce((a, b) => a + b, 0), full: v.length === 12 };
}
const safetyVals = f => Object.keys(SAFETY_NAME).map(k => f['seg_' + k]).filter(Boolean);
const safetyOverall = f => { const v = safetyVals(f); return v.includes('Suspender') ? 'Suspender' : v.includes('Cautela') ? 'Cautela' : v.length === 4 ? 'Liberado' : ''; };
const spoDrop = f => { const a = num(f.ef_spoA), b = num(f.ef_spoD); return a != null && b != null ? a - b : null; };
function ageMonths(p) { const m = /(\d+)\s*(dia|m[eê]s|mes|ano)/i.exec(p.age || ''); if (!m) return null; const n = Number(m[1]), u = low(m[2]); return u === 'dia' ? n / 30 : u === 'ano' ? n * 12 : n; }
function devBand(p) { const m = ageMonths(p); return m == null || m >= 72 ? '' : m < 4 ? 'Até 3 meses' : m < 7 ? '4 a 6 meses' : m < 10 ? '7 a 9 meses' : m < 13 ? '10 a 12 meses' : m < 19 ? '13 a 18 meses' : m < 25 ? '19 a 24 meses' : '2 a 5 anos'; }
/* Última meta ainda não avaliada. */
function pendingGoal(p) { for (let i = p.records.length - 1; i >= 0; i--) { const f = p.records[i].f; if (f.meta) return { text: f.meta, date: p.records[i].date }; if (f.metaRes) return null; } return null; }
function prepDraft(p, f) { const g = pendingGoal(p); if (g) f.metaAnt = g.text + ' (' + dateBR(g.date) + ')'; if (p.sector === 'ped' && !f.devFaixa) f.devFaixa = devBand(p); }
const lastWith = (p, fn) => { for (let i = p.records.length - 1; i >= 0; i--) if (fn(p.records[i].f)) return p.records[i]; return null; };
const MARKS = [['Sedestação', 'Sedestação'], ['Ortostatismo', 'Ortostatismo'], ['Deambulação', 'Deambulação']];
const firstMark = (p, c) => p.records.find(r => hasMot(r.f) && (r.f.condM || []).includes(c)) || null;
const dayDiff = (a, b) => Math.max(0, Math.round((new Date(b) - new Date(a)) / 864e5));

/* ---------- ficha ---------- */
function motorSections(sector, condM) {
  const U = sector === 'ucin', A = sector === 'adu';
  const pain = [{ id: 'dorA', label: 'Dor antes do atendimento (0 a 10)', type: 'nrs' }, { id: 'dorD', label: 'Dor depois do atendimento (0 a 10)', type: 'nrs' }];
  const assess = U ? [
    { id: 'succao', label: 'Sucção', type: 'one', opts: ['Presente', 'Débil', 'Ausente'] },
    { id: 'tonus', label: 'Tônus', type: 'one', opts: ['Adequado', 'Hipotonia', 'Hipertonia'] },
    { id: 'reflexM', type: 'yn', label: 'Reflexos', items: [['mBusca', 'Reflexo de busca', ['Presente', 'Débil', 'Ausente']], ['mPalmar', 'Preensão palmar', ['Presente', 'Débil', 'Ausente']], ['mPlantar', 'Preensão plantar', ['Presente', 'Débil', 'Ausente']]] },
    { id: 'adm', label: 'Limitação de amplitude de movimento', type: 'text', ph: 'Ex.: sem limitação' }
  ] : [
    { id: 'mrc', label: 'Força muscular MRC', type: 'mrc' },
    { id: 'tonusG', label: 'Tônus', type: 'one', opts: ['Normal', 'Hipotonia', 'Espasticidade', 'Rigidez'] },
    { id: 'ash', label: 'Ashworth modificada', type: 'ash', when: f => f.tonusG === 'Espasticidade' },
    { id: 'admLim', label: 'Limitação de amplitude de movimento', type: 'many', none: 'Sem limitação', opts: ['Ombro', 'Cotovelo', 'Punho e mão', 'Quadril', 'Joelho', 'Tornozelo'] },
    { id: 'forca', label: 'Detalhes de força, tônus e amplitude', type: 'text', ph: 'Ex.: extensão do joelho direito limitada a -10°' },
    ...(A ? pain : [
      { id: 'dorTipo', label: 'Escala de dor', type: 'one', opts: ['FLACC', 'Numérica 0 a 10'] },
      { id: 'fla', type: 'scale', scale: 'fla', when: f => f.dorTipo === 'FLACC' }, { id: 'fld', type: 'scale', scale: 'fld', when: f => f.dorTipo === 'FLACC' },
      ...pain.map(g => ({ ...g, when: f => f.dorTipo === 'Numérica 0 a 10' })),
      { id: 'devFaixa', label: 'Desenvolvimento motor: faixa etária', type: 'one', opts: Object.keys(DEV_STD) },
      { id: 'dev', label: 'Marcos observados', type: 'dev', when: f => !!f.devFaixa }])
  ];
  const ex = [
    { id: 'metaRes', label: 'Meta anterior', type: 'goal', when: f => !!f.metaAnt },
    ...(U ? [
      { id: 'posTer', label: 'Posicionamento terapêutico', type: 'many', opts: ['Supino', 'Prono', 'Decúbito lateral direito', 'Decúbito lateral esquerdo', 'Ninho', 'Rolos de contenção'] },
      { id: 'estim', label: 'Estimulação sensório-motora', type: 'many', opts: ['Tátil-cinestésica', 'Visual', 'Auditiva', 'Vestibular', 'Sucção não nutritiva', 'Contato pele a pele'] }
    ] : [{ id: 'seg', label: 'Segurança antes de mobilizar', type: 'safety' }]),
    ...(A ? [{ id: 'ims', label: 'Nível de mobilidade alcançado (escala IMS, 0 a 10)', type: 'ims' }] : []),
    { id: 'condM', label: 'Conduta motora', type: 'many', opts: condM },
    ...(U ? [] : [
      { id: 'exs', label: 'Dose de cada exercício', type: 'dose', when: f => (f.condM || []).length > 0 },
      { id: 'assist', label: 'Nível de assistência', type: 'one', opts: ['Independente', 'Supervisão', 'Mínima', 'Moderada', 'Máxima', 'Total'] },
      { id: 'marcha', label: 'Dispositivo de marcha', type: 'one', opts: ['Sem dispositivo', 'Andador', 'Muletas', 'Bengala', 'Barra paralela'], when: f => (f.condM || []).includes('Deambulação') },
      { id: 'distG', type: 'fields', fields: [['dist', 'Distância', 'm']], when: f => (f.condM || []).includes('Deambulação') },
      { id: 'ef', label: 'Resposta ao esforço', type: 'effort' }]),
    { id: 'meta', label: 'Meta funcional para o próximo atendimento', type: 'text', ph: 'Ex.: sentar na poltrona por 30 min' },
    { id: 'metaPlano', label: 'Meta funcional do plano (até a alta)', type: 'text', ph: 'Ex.: deambular 50 m sem auxílio' }
  ];
  return [
    { id: 'motora', title: 'Avaliação motora', icon: 'move', when: hasMot, groups: assess },
    { id: 'motoraEx', title: 'Mobilização e exercício', icon: 'bars', when: hasMot, groups: ex }
  ];
}

const DOSE = [['ser', 'Séries', ''], ['rep', 'Repetições', ''], ['min', 'Tempo', 'min'], ['kg', 'Carga', 'kg']];
const doseKey = (name, k) => 'ex_' + slug(name) + '_' + k;
const doseText = (f, name) => { const v = k => f[doseKey(name, k)]; return [v('ser') && v('rep') ? v('ser') + 'x' + v('rep') : v('ser') ? v('ser') + ' séries' : v('rep') ? v('rep') + ' repetições' : '', v('min') && v('min') + ' min', v('kg') && v('kg') + ' kg'].filter(Boolean).join(', '); };
const EFF = [['fc', 'FC', 'bpm'], ['spo', 'SpO₂', '%'], ['pa', 'PA', 'mmHg']];
const btn = (k, v, on, txt, tip) => '<button type="button" class="opt" data-act="' + (typeof v === 'number' ? 'score' : 'pick') + '" data-k="' + k + '" data-v="' + esc(v) + '" aria-pressed="' + on + '"' + (tip ? ' data-tip="' + esc(tip) + '" aria-label="' + esc(tip) + '"' : '') + '>' + esc(txt) + '</button>';
const lab = (g, extra = '') => '<div class="lab">' + g.label + extra + '</div>';
const nrsRow = (k, f, name) => '<div class="ims">' + IMS.map((_, i) => btn(k, i, f[k] === i, i, name + ' ' + i)).join('') + '</div>';
function smallField(k, l, u, f, text) { return '<div class="fld"><label for="f-' + k + '">' + l + '</label><div class="box"><input id="f-' + k + '" data-k="' + k + '" inputmode="' + (text ? 'text' : 'decimal') + '" autocomplete="off" value="' + esc(f[k] ?? '') + '" placeholder="—">' + (u ? '<span>' + u + '</span>' : '') + '</div></div>'; }

/* Cada tipo novo: html (tela), rows (ficha impressa) e has (seção preenchida). */
const MOTOR_TYPES = {
  mrc: {
    has: f => mrcScore(f).n > 0,
    rows: (g, f) => { const s = mrcScore(f); return s.n ? ['MRC (D/E): ' + MRC.map((m, i) => m + ' ' + (f['mrc_' + i + 'D'] ?? '—') + '/' + (f['mrc_' + i + 'E'] ?? '—')).join(' · ') + (s.full ? ' · Total ' + s.total + '/60' : ' · parcial')] : []; },
    html: (p, d, g) => {
      const f = d.f, s = mrcScore(f), old = p && lastWith(p, x => mrcScore(x).full);
      return '<div class="grp">' + lab(g, ' <span style="font-weight:400">· 0 sem contração a 5 normal</span>') + '<div class="mrc"><span></span><b>Direita</b><b>Esquerda</b>' + MRC.map((m, i) => '<span>' + m + '</span>' + ['D', 'E'].map(side => '<div class="six">' + [0, 1, 2, 3, 4, 5].map(v => btn('mrc_' + i + side, v, f['mrc_' + i + side] === v, v, m + (side === 'D' ? ' direita ' : ' esquerda ') + v + ': ' + MRC_HELP[v])).join('') + '</div>').join('')).join('') + '</div>' +
        '<div class="score"><b>' + (s.n ? s.total : '—') + '/60</b><span>' + (s.full ? (s.total < 48 ? 'Abaixo de 48: sugere fraqueza muscular adquirida. Confirme com o quadro clínico.' : 'Sem critério de fraqueza pelo total') : s.n ? 'Parcial: ' + s.n + ' de 12. Só entra no texto quando completa.' : 'Exige paciente desperto e colaborativo.') + (old ? '<br>Último: ' + mrcScore(old.f).total + '/60 em ' + dateBR(old.date) : '') + '</span></div></div>';
    }
  },
  ash: {
    has: f => ASH.some((_, i) => f['ash_' + i + 'D'] || f['ash_' + i + 'E']),
    rows: (g, f) => { const v = ASH.map((m, i) => f['ash_' + i + 'D'] || f['ash_' + i + 'E'] ? m + ' ' + (f['ash_' + i + 'D'] || '—') + '/' + (f['ash_' + i + 'E'] || '—') : '').filter(Boolean); return v.length ? ['Ashworth modificada (D/E): ' + v.join(' · ')] : []; },
    html: (p, d, g) => '<div class="grp">' + lab(g) + '<div class="mrc"><span></span><b>Direita</b><b>Esquerda</b>' + ASH.map((m, i) => '<span>' + m + '</span>' + ['D', 'E'].map(side => '<div class="six">' + ASH_OPTS.map(v => btn('ash_' + i + side, v, d.f['ash_' + i + side] === v, v, m + (side === 'D' ? ' direita ' : ' esquerda ') + v)).join('') + '</div>').join('')).join('') + '</div></div>'
  },
  nrs: { has: (f, g) => f[g.id] != null, rows: (g, f) => f[g.id] != null ? [g.label.replace(' (0 a 10)', '') + ': ' + f[g.id] + '/10'] : [], html: (p, d, g) => '<div class="grp">' + lab(g) + nrsRow(g.id, d.f, 'Dor') + '</div>' },
  goal: {
    has: f => !!f.metaRes, rows: (g, f) => f.metaAnt && f.metaRes ? ['Meta anterior: ' + f.metaAnt + ': ' + low(f.metaRes)] : [],
    html: (p, d, g) => '<div class="grp"><div class="read" style="margin:0 0 8px"><b>Meta anterior:</b> ' + esc(d.f.metaAnt) + '</div><div class="opts" role="group" aria-label="Resultado da meta anterior">' + ['Atingida', 'Parcial', 'Não atingida'].map(v => btn('metaRes', v, d.f.metaRes === v, v)).join('') + '</div></div>'
  },
  safety: {
    has: f => safetyVals(f).length > 0,
    rows: (g, f) => { const v = Object.keys(SAFETY_NAME).filter(k => f['seg_' + k]).map(k => SAFETY_NAME[k] + ' ' + low(f['seg_' + k])); return v.length ? ['Segurança para mobilizar: ' + v.join(' · ') + (f.segMot ? ' (' + f.segMot + ')' : '')] : []; },
    html: (p, d, g) => {
      const f = d.f, o = safetyOverall(f), n = safetyVals(f).length;
      return '<div class="grp"><div class="row spread">' + lab(g) + '<button class="btn sm ghost" type="button" data-act="critEdit">Editar critérios</button></div><div class="sa">' + Object.entries(SAFETY_NAME).map(([k, nm]) => '<div class="safe"><span><b>' + nm + '</b><small>' + esc(safetyText(k)) + '</small></span><div class="opts sem">' + ['Liberado', 'Cautela', 'Suspender'].map(v => btn('seg_' + k, v, f['seg_' + k] === v, v)).join('') + '</div></div>').join('') + '</div>' +
        '<div class="score sem-' + (o ? slug(o) : 'nada') + '"><span>' + (o === 'Suspender' ? '<b class="t">Não mobilizar agora.</b> Há item em Suspender.' : o === 'Cautela' ? '<b class="t">Mobilizar com cautela</b> e monitorização.' : o ? '<b class="t">Liberado para mobilizar.</b>' : n + ' de 4 itens conferidos. Critérios iniciais: a equipe deve revisar.') + '</span></div>' +
        (o === 'Suspender' || o === 'Cautela' ? '<input class="txt" id="f-segMot" data-k="segMot" autocomplete="off" aria-label="Motivo" placeholder="Motivo" style="margin-top:8px" value="' + esc(f.segMot || '') + '">' : '') + '</div>';
    }
  },
  dose: {
    has: f => (f.condM || []).some(c => doseText(f, c)),
    rows: (g, f) => { const v = (f.condM || []).map(c => doseText(f, c) && c + ' ' + doseText(f, c)).filter(Boolean); return v.length ? ['Dose: ' + v.join(' · ')] : []; },
    html: (p, d, g) => '<div class="grp">' + lab(g, ' <span style="font-weight:400">· preencha só o que se aplica</span>') + d.f.condM.map(c => '<div class="dose"><span>' + esc(c) + '</span><div class="fields">' + DOSE.map(([k, l, u]) => smallField(doseKey(c, k), l, u, d.f)).join('') + '</div></div>').join('') + '</div>'
  },
  effort: {
    has: f => EFF.some(e => f['ef_' + e[0] + 'A'] || f['ef_' + e[0] + 'D']) || f.borg != null,
    rows: (g, f) => { const v = EFF.map(([k, l, u]) => f['ef_' + k + 'A'] || f['ef_' + k + 'D'] ? l + ' ' + (f['ef_' + k + 'A'] || '—') + ' → ' + (f['ef_' + k + 'D'] || '—') + (u === '%' ? '%' : ' ' + u) : '').filter(Boolean); if (f.borg != null) v.push('Borg ' + f.borg + '/10'); return v.length ? ['Resposta ao esforço: ' + v.join(' · ')] : []; },
    html: (p, d, g) => '<div class="grp">' + lab(g) + '<div class="fields">' + EFF.flatMap(([k, l, u]) => [['A', ' antes'], ['D', ' depois']].map(([s, t]) => smallField('ef_' + k + s, l + t, u, d.f, k === 'pa'))).join('') + '</div><div class="lab" style="margin-top:12px">Percepção de esforço (Borg modificada, 0 a 10)</div>' + nrsRow('borg', d.f, 'Borg') + '</div>'
  },
  dev: {
    has: f => (f.dev || []).length > 0,
    rows: (g, f) => { const all = devList(f.devFaixa), on = all.filter(x => (f.dev || []).includes(x)), off = all.filter(x => !on.includes(x)); return f.devFaixa && on.length ? ['Marcos de ' + low(f.devFaixa) + ': ' + on.length + ' de ' + all.length + ' observados (' + on.join(', ') + ')' + (off.length ? '. Não observados: ' + off.join(', ') : '')] : []; },
    html: (p, d, g) => '<div class="grp"><div class="row spread">' + lab(g, ' <span style="font-weight:400">· lista de triagem, não é teste padronizado</span>') + '<button class="btn sm ghost" type="button" data-act="devEdit" data-id="' + esc(d.f.devFaixa) + '">Editar lista</button></div><div class="opts">' + devList(d.f.devFaixa).map(v => btn('dev', v, (d.f.dev || []).includes(v), v)).join('') + '</div></div>'
  }
};

/* ---------- texto, avisos e resumo ---------- */
function motorText(p, f) {
  const out = [], T = MOTOR_TYPES, say = s => s && out.push(s.replace(/\.?\s*$/, '.')), one = (t, id) => T[t].rows({ id, label: '' }, f)[0];
  if (f.metaAnt && f.metaRes) say('Meta anterior ' + low(f.metaRes) + ': ' + f.metaAnt);
  const m = [f.succao && 'sucção ' + low(f.succao), f.tonus && 'tônus ' + low(f.tonus), f.mBusca && 'busca ' + low(f.mBusca), f.mPalmar && 'preensão palmar ' + low(f.mPalmar), f.mPlantar && 'preensão plantar ' + low(f.mPlantar), f.tonusG && (f.tonusG === 'Normal' ? 'tônus normal' : low(f.tonusG)), f.adm && 'amplitude: ' + f.adm,
    (f.admLim || []).length && ((f.admLim || []).includes('Sem limitação') ? 'amplitude de movimento sem limitação' : 'limitação de amplitude em ' + low(list(f.admLim))), f.forca && f.forca.replace(/^[A-ZÀ-Ú](?=[a-zà-ú])/, c => c.toLowerCase())].filter(Boolean);
  say(m.length ? 'Avaliação motora: ' + m.join(', ') : '');
  const s = mrcScore(f); say(s.full ? 'Força MRC ' + s.total + '/60' + (s.total < 48 ? ' (abaixo de 48)' : '') : '');
  if (f.tonusG === 'Espasticidade') say(one('ash'));
  const pain = f.dorTipo === 'FLACC' ? ['fla', 'fld'].map(k => scaleScore(k, f)).map(x => x.full ? x.total : null) : [f.dorA, f.dorD];
  if (pain[0] != null || pain[1] != null) say('Dor' + (f.dorTipo === 'FLACC' ? ' (FLACC)' : '') + ': ' + [pain[0] != null && pain[0] + '/10 antes', pain[1] != null && pain[1] + '/10 depois'].filter(Boolean).join(' e ') + ' do atendimento');
  if (p.sector === 'ped') say(one('dev'));
  if (p.sector !== 'ucin' && safetyOverall(f)) {
    const bad = Object.keys(SAFETY_NAME).filter(k => f['seg_' + k] && f['seg_' + k] !== 'Liberado').map(k => low(SAFETY_NAME[k]) + ' em ' + low(f['seg_' + k]));
    say('Checagem de segurança para mobilizar: ' + (bad.length ? list(bad) + (f.segMot ? ' (' + f.segMot + ')' : '') : 'liberado nos quatro critérios'));
  }
  if (p.sector === 'adu') say(f.ims != null ? 'Mobilidade IMS ' + f.ims + '/10 (' + low(IMS[f.ims]) + ')' : '');
  say((f.posTer || []).length ? 'Posicionamento terapêutico: ' + low(list(f.posTer)) : ''); say((f.estim || []).length ? 'Estimulação sensório-motora: ' + low(list(f.estim)) : '');
  say((f.condM || []).length ? 'Conduta motora: ' + list(f.condM.map(c => c + (doseText(f, c) ? ' (' + doseText(f, c) + ')' : ''))) : '');
  const walk = (f.condM || []).includes('Deambulação'), a = [f.assist && (f.assist === 'Independente' ? 'independente' : f.assist === 'Supervisão' ? 'com supervisão' : 'com assistência ' + low(f.assist)), walk && f.marcha && 'dispositivo de marcha: ' + low(f.marcha), walk && f.dist && 'distância ' + f.dist + ' m'].filter(Boolean);
  say(a.length ? a.join(', ').replace(/^./, c => c.toUpperCase()) : '');
  say(one('effort')); say(f.meta ? 'Próxima meta: ' + f.meta : ''); say(f.metaPlano ? 'Meta do plano: ' + f.metaPlano : '');
  return out;
}
function motorChecks(p, f) {
  if (!hasMot(f)) return [];
  const c = [], s = mrcScore(f), o = safetyOverall(f), drop = spoDrop(f), min = refOf(p).spo2[0], after = num(f.ef_spoD), did = (f.condM || []).filter(x => !/Posicion|Orienta/.test(x));
  if (f.metaAnt && !f.metaRes) c.push('Avalie a meta anterior.');
  if (s.n && !s.full) c.push('MRC parcial: ' + s.n + ' de 12.');
  if (s.full && s.total < 48) c.push('MRC ' + s.total + '/60, abaixo de 48.');
  if (f.dorTipo === 'FLACC') for (const id of ['fla', 'fld']) { const x = scaleScore(id, f); if (x.n && !x.full) c.push(SCALES[id].name + ' parcial: ' + x.n + ' de 5 itens.'); }
  if (o === 'Suspender' && did.length) c.push('Segurança em Suspender, mas há conduta motora marcada.');
  else if (p.sector !== 'ucin' && did.length && safetyVals(f).length < 4) c.push('Checagem de segurança incompleta para a mobilização.');
  if (drop != null && drop >= 4) c.push('SpO₂ caiu ' + br(drop) + ' pontos com o esforço.');
  if (after != null && after < min) c.push('SpO₂ após o esforço abaixo de ' + br(min) + '%.');
  const dA = f.dorTipo === 'FLACC' ? null : num(f.dorA), dD = f.dorTipo === 'FLACC' ? null : num(f.dorD); if (dA != null && dD != null && dD > dA) c.push('Dor aumentou após o atendimento.');
  const r = restrOf(p); if (r.length && did.length) c.push('Precauções do paciente: ' + r.join(', ') + '.');
  return c;
}
function motorSummary(p) {
  const r = lastWith(p, hasMot); if (!r) return '';
  const f = r.f, goal = pendingGoal(p), mrc = p.records.filter(x => mrcScore(x.f).full).slice(-10).map(x => ({ x: dateBR(x.date), y: mrcScore(x.f).total })), ims = p.records.filter(x => x.f.ims != null && hasMot(x.f)).slice(-10).map(x => ({ x: dateBR(x.date), y: x.f.ims }));
  const marks = p.sector === 'ucin' ? '' : '<ul class="marks">' + MARKS.map(([c, n]) => { const m = firstMark(p, c); return '<li class="' + (m ? 'ok' : '') + '">' + (m ? ico('check') : '<i></i>') + '<span><b>Primeira ' + low(n) + '</b><small>'.replace('Primeira ortostatismo', 'Primeiro ortostatismo') + (m ? dateBR(m.date) + ', dia ' + dayDiff(p.admit, m.date) + ' de internação' : 'Ainda não registrada'.replace('registrada', c === 'Ortostatismo' ? 'registrado' : 'registrada')) + '</small></span></li>'; }).join('') + '</ul>';
  const charts = (ims.length ? '<div class="trend"><h3><span>Mobilidade <small>IMS, 0 a 10</small></span><b>' + ims[ims.length - 1].y + '</b></h3>' + lineChart(ims, null, '/10') + '</div>' : '') + (mrc.length ? '<div class="trend"><h3><span>Força <small>MRC, 0 a 60</small></span><b>' + mrc[mrc.length - 1].y + '</b></h3>' + lineChart(mrc, null, '/60') + '</div>' : '');
  const neo = p.sector === 'ucin' ? '<div class="scroll-x"><table class="tbl"><thead><tr><th>Data</th><th>Tônus</th><th>Sucção</th><th>Busca</th><th>Palmar</th><th>Plantar</th></tr></thead><tbody>' + p.records.filter(x => hasMot(x.f)).slice(-7).reverse().map(x => '<tr><td>' + dateBR(x.date) + '</td>' + ['tonus', 'succao', 'mBusca', 'mPalmar', 'mPlantar'].map(k => '<td>' + esc(x.f[k] || '—') + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>' : '';
  return '<div class="panel"><h2>Evolução funcional</h2>' + (goal ? '<p class="read" style="margin:0 0 12px"><b>Meta em aberto:</b> ' + esc(goal.text) + '<small>Definida em ' + dateBR(goal.date) + '</small></p>' : '') + (f.metaPlano ? '<p style="margin-bottom:12px"><b>Meta do plano:</b> ' + esc(f.metaPlano) + '</p>' : '') + marks + (charts ? '<div class="trends" style="margin-top:14px">' + charts + '</div>' : '') + neo + '</div>';
}
function motorSbar(p, f) {
  const a = [], s = lastWith(p, x => mrcScore(x).full), g = pendingGoal(p);
  if (hasMot(f) && f.ims != null) a.push('IMS ' + f.ims + '/10'); if (s) a.push('MRC ' + mrcScore(s.f).total + '/60 em ' + dateBR(s.date));
  return { B: restrOf(p).length ? ' Precauções: ' + restrOf(p).join(', ') + '.' : '', A: a.length ? ' Motora: ' + a.join(', ') + '.' : '', R: g ? ' Meta funcional: ' + g.text.replace(/\.?\s*$/, '.') : '' };
}

/* ---------- indicadores ---------- */
function motorIndicators(all) {
  const pts = [...state.patients, ...state.archived].filter(p => all || p.sector === state.sector), days = [6, 5, 4, 3, 2, 1, 0].map(isoDay);
  const mean = c => { const v = pts.filter(p => p.sector !== 'ucin').map(p => { const m = firstMark(p, c); return m ? dayDiff(p.admit, m.date) : null; }).filter(x => x != null); return v.length ? { d: br((v.reduce((a, b) => a + b, 0) / v.length).toFixed(1)), n: v.length } : null; };
  const rows = days.map(d => { const inn = pts.filter(p => p.admit <= d && (!p.out || p.out >= d)), mob = inn.filter(p => p.records.some(r => r.date === d && hasMot(r.f) && ((r.f.condM || []).length || (r.f.posTer || []).length))); return { d, i: inn.length, m: mob.length, pc: inn.length ? Math.round(100 * mob.length / inn.length) : 0 }; });
  const box = (n, v) => '<div class="fact"><span>' + n + '</span><b>' + (v ? v.d + '<small> dias, ' + v.n + (v.n === 1 ? ' paciente' : ' pacientes') + '</small>' : '—') + '</b></div>';
  return '<div class="panel" style="margin-top:16px"><h2>Mobilização</h2><div class="facts">' + box('Média até a 1ª sedestação', mean('Sedestação')) + box('Média até o 1º ortostatismo', mean('Ortostatismo')) + box('Média até a 1ª deambulação', mean('Deambulação')) + '</div><div class="scroll-x"><table class="tbl"><thead><tr><th>Dia</th><th>Internados</th><th>Com fisioterapia motora</th><th style="width:45%">Percentual</th></tr></thead><tbody>' + rows.map(x => '<tr><td>' + dateBR(x.d) + '</td><td>' + x.i + '</td><td>' + x.m + '</td><td><span class="pbar"><i style="width:' + x.pc + '%"></i></span> ' + x.pc + '%</td></tr>').join('') + '</tbody></table></div><p class="muted" style="font-size:13px;margin-top:8px">As médias consideram Pediatria e Adulto, e só quem já alcançou o marco.</p></div>';
}

/* ---------- orientações de alta ---------- */
const HOME = {
  'Cinesioterapia ativa': 'Movimentar braços e pernas sozinho, devagar, sem prender a respiração',
  'Cinesioterapia ativo-assistida': 'Fazer os movimentos com ajuda de um familiar, sem forçar',
  'Cinesioterapia passiva': 'Um familiar treinado movimenta as articulações devagar, até onde não houver dor',
  'Alongamento': 'Alongar devagar e manter a posição, sem balançar e sem dor',
  'Sedestação': 'Sentar em cadeira firme, com os pés apoiados, várias vezes ao dia',
  'Ortostatismo': 'Ficar em pé com apoio firme e alguém por perto',
  'Deambulação': 'Caminhar em piso plano, com calçado fechado, aumentando aos poucos',
  'Posicionamento': 'Mudar de posição com frequência e proteger as áreas de apoio',
  'Estimulação precoce': 'Brincar no chão com supervisão, oferecendo objetos para alcançar', 'Estimulação proprioceptiva': 'Oferecer toques firmes e apoios conforme demonstrado pela equipe'
};
function dischargeText(p, head) {
  const r = lastWith(p, hasMot), f = r ? r.f : {}, U = p.sector === 'ucin';
  const ex = (f.condM || []).filter(c => HOME[c]).map(c => '- ' + c + ': ' + HOME[c] + (doseText(f, c) ? ' (' + doseText(f, c) + ')' : '') + '.');
  return head + (restrOf(p).length ? '\nPRECAUÇÕES: ' + restrOf(p).join(', ') + '\n' : '') + (f.metaPlano ? '\nMETA: ' + f.metaPlano + '\n' : '') +
    '\nEXERCÍCIOS E CUIDADOS EM CASA\n' + (ex.length ? ex.join('\n') : '- ________________________________') +
    (U || (p.sector === 'ped' && (ageMonths(p) ?? 99) < 12) ? '\n- Para dormir: barriga para cima, em superfície firme e plana, sem ninho, rolos ou travesseiros.\n- Barriga para baixo só com o bebê acordado e com um adulto olhando.' : '') +
    (f.marcha && f.marcha !== 'Sem dispositivo' ? '\n- Usar ' + low(f.marcha) + ' para caminhar.' : '') +
    '\n\nFREQUÊNCIA: ________ vezes ao dia\n\nPARE E PROCURE ATENDIMENTO SE HOUVER\n- Falta de ar que não melhora com repouso, lábios arroxeados ou dor no peito.\n- Tontura forte, desmaio, queda ou dor nova e intensa.\n- ' + (U || p.sector === 'ped' ? 'Criança muito sonolenta, gemente ou que recusa alimentação.' : 'Fraqueza súbita, confusão ou dificuldade para falar.') +
    '\n\nRETORNO: ________________________\n\nDATA: ' + fullDate();
}

/* ---------- ações ---------- */
Object.assign(ACT, {
  restr: () => { const p = byId(state.pid); dialog('<div class="dlg-in"><h2>Precauções de ' + esc(p.name) + '</h2><p class="muted">Ficam visíveis no leito, na ficha e na passagem de plantão.</p><form id="restrForm"><div class="opts">' + RESTR.map((r, i) => '<label class="opt tick"><input type="checkbox" id="rs-' + i + '" value="' + esc(r) + '"' + ((p.restr || []).includes(r) ? ' checked' : '') + '> ' + esc(r) + '</label>').join('') + '</div><div><label for="rs-txt">Outra precaução</label><input class="txt" id="rs-txt" autocomplete="off" value="' + esc(p.restrTxt || '') + '"></div><div class="dlg-foot"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn accent" type="submit">Salvar precauções</button></div></form></div>'); },
  critEdit: () => dialog('<div class="dlg-in"><h2>Critérios de segurança</h2><p class="muted">Escreva o que a equipe exige para marcar Liberado. Vale para Pediatria e Adulto neste navegador.</p><form id="critForm">' + Object.entries(SAFETY_NAME).map(([k, n]) => '<div><label for="cr-' + k + '">' + n + '</label><textarea class="txt" id="cr-' + k + '" rows="2">' + esc(safetyText(k)) + '</textarea></div>').join('') + '<div class="dlg-foot"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn accent" type="submit">Salvar critérios</button></div></form></div>'),
  devEdit: b => dialog('<div class="dlg-in"><h2>Marcos: ' + esc(low(b)) + '</h2><p class="muted">Um marco por linha.</p><form id="devForm" data-band="' + esc(b) + '"><textarea class="txt" id="dv-list" rows="8" aria-label="Marcos">' + esc(devList(b).join('\n')) + '</textarea><div class="dlg-foot"><button class="btn" type="button" data-act="close">Cancelar</button><button class="btn accent" type="submit">Salvar lista</button></div></form></div>')
});
document.addEventListener('submit', e => {
  const id = e.target.id;
  if (id === 'restrForm') { const p = byId(state.pid); p.restr = $$('#restrForm input:checked').map(x => x.value); p.restrTxt = $('#rs-txt').value.trim(); closeDlg(); render(true); toast('Precauções salvas.'); }
  if (id === 'critForm') { state.safety = {}; for (const k in SAFETY_NAME) state.safety[k] = $('#cr-' + k).value.trim() || SAFETY_STD[k]; closeDlg(); refreshWrite(true); toast('Critérios salvos.'); }
  if (id === 'devForm') { const l = [...new Set($('#dv-list').value.split('\n').map(x => x.trim()).filter(Boolean))]; if (!l.length) { toast('Escreva ao menos um marco.'); return; } state.dev = { ...(state.dev || {}), [e.target.dataset.band]: l }; closeDlg(); refreshWrite(true); toast('Lista salva.'); }
});
