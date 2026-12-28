/* Configuração dos setores, definição das fichas e pacientes fictícios de exemplo. */
'use strict';

const LEVELS = ['Ar ambiente', 'O₂ suplementar', 'VNI / CPAP', 'VMI'];
const PROFS = ['Ft. Camila Rocha', 'Ft. Diego Farias', 'Ft. Larissa Nóbrega'];
const ME = { id: 'me', name: 'Ft. Demonstração', reg: 'CREFITO 000000-F' };

const SECTORS = {
  ucin: {
    name: 'UCIN', full: 'Unidade de Cuidados Intermediários Neonatal', who: 'RN',
    ref: { spo2: [90, 100], fr: [40, 60], fc: [120, 160], temp: [36.5, 37.5] },
    areas: [{ name: 'Sala 1', beds: ['1-A', '1-B', '1-C', '1-D', '1-E', 'Extra'] }],
    sup: [['Ar ambiente', 0], ['O₂ suplementar', 1], ['CPAP nasal', 2], ['VNI', 2], ['VMI por TOT', 3]]
  },
  ped: {
    name: 'Pediatria', full: 'Enfermarias pediátricas', who: 'Criança',
    ref: { spo2: [92, 100], fr: [20, 30], fc: [80, 130], temp: [36, 37.5] },
    areas: [
      { name: 'Enfermaria 1', beds: ['1-A', '1-B', '1-C', '1-D', '1-E'] },
      { name: 'Enfermaria 2', beds: ['2-A', '2-B', '2-C', '2-D', '2-E'] },
      { name: 'Enfermaria 3', beds: ['3-A', '3-B', '3-C', '3-D', '3-E'] }
    ],
    sup: [['Ar ambiente', 0], ['O₂ suplementar', 1], ['TQT em macronebulização', 1], ['VNI', 2], ['VMI por TOT', 3], ['VMI por TQT', 3]]
  },
  adu: {
    name: 'Adulto', full: 'Emergência, ala e enfermarias', who: 'Paciente',
    ref: { spo2: [92, 100], fr: [12, 20], fc: [60, 100], temp: [36, 37.5] },
    areas: [
      { name: 'Emergência · Sala vermelha', beds: ['V-1', 'V-2', 'V-3'] },
      { name: 'Emergência · Sala amarela', beds: ['A-1', 'A-2', 'A-3', 'A-4'] },
      { name: 'Enfermarias', beds: ['E1-A', 'E1-B', 'E2-A', 'E2-B', 'E3-A'] }
    ],
    sup: [['Ar ambiente', 0], ['O₂ suplementar', 1], ['TQT em macronebulização', 1], ['VNI', 2], ['VMI por TOT', 3], ['VMI por TQT', 3]]
  }
};

/* Escalas por toque. Cada item: [chave, rótulo, [[pontos, descrição], ...]]. */
const SCALES = {
  sa: { name: 'Silverman-Andersen', max: 10, help: '0 sem desconforto · 1 a 3 leve · 4 a 6 moderado · 7 a 10 grave',
    cls: t => t === 0 ? 'sem desconforto' : t <= 3 ? 'leve' : t <= 6 ? 'moderado' : 'grave',
    items: [
      ['sa1', 'Movimento toracoabdominal', [[0, 'Sincronizado'], [1, 'Declínio inspiratório'], [2, 'Balancim']]],
      ['sa2', 'Retração intercostal', [[0, 'Ausente'], [1, 'Pouco visível'], [2, 'Marcada']]],
      ['sa3', 'Retração xifoide', [[0, 'Ausente'], [1, 'Pouco visível'], [2, 'Marcada']]],
      ['sa4', 'Batimento de asa nasal', [[0, 'Ausente'], [1, 'Discreto'], [2, 'Marcado']]],
      ['sa5', 'Gemido expiratório', [[0, 'Ausente'], [1, 'Audível com estetoscópio'], [2, 'Audível sem estetoscópio']]]] },
  wang: { name: 'Wang', max: 12, help: '0 a 3 leve · 4 a 6 moderado · 7 a 9 grave · 10 a 12 muito grave',
    cls: t => t <= 3 ? 'leve' : t <= 6 ? 'moderado' : t <= 9 ? 'grave' : 'muito grave',
    items: [
      ['wg1', 'Frequência respiratória', [[0, 'Até 30'], [1, '31 a 45'], [2, '46 a 60'], [3, 'Acima de 60']]],
      ['wg2', 'Sibilância', [[0, 'Ausente'], [1, 'Fim da expiração ou só com estetoscópio'], [2, 'Toda a expiração'], [3, 'Inspiração e expiração, sem estetoscópio']]],
      ['wg3', 'Retrações', [[0, 'Nenhuma'], [1, 'Intercostal'], [2, 'Traqueoesternal'], [3, 'Grave, com batimento de asa nasal']]],
      ['wg4', 'Condição geral', [[0, 'Normal'], [3, 'Irritável, letárgico ou baixa ingesta']]]] },
  nips: { name: 'NIPS', max: 7, help: 'Total de 0 a 7 · 4 ou mais indica presença de dor',
    cls: t => t >= 4 ? 'presença de dor' : 'sem dor',
    items: [
      ['np1', 'Expressão facial', [[0, 'Relaxada'], [1, 'Contraída']]],
      ['np2', 'Choro', [[0, 'Ausente'], [1, 'Resmungos'], [2, 'Vigoroso']]],
      ['np3', 'Respiração', [[0, 'Regular'], [1, 'Diferente do basal']]],
      ['np4', 'Braços', [[0, 'Relaxados'], [1, 'Fletidos ou estendidos']]],
      ['np5', 'Pernas', [[0, 'Relaxadas'], [1, 'Fletidas ou estendidas']]],
      ['np6', 'Estado de alerta', [[0, 'Dormindo ou calmo'], [1, 'Agitado']]]] }
};
const DEVICES = {
  ucin: ['SOG', 'SNG', 'CVU', 'CAU', 'PICC', 'AVP', 'Dreno de tórax', 'Incubadora', 'Berço aquecido', 'Fototerapia'],
  ped: ['SOG', 'SNG', 'SNE', 'AVP', 'CVC', 'PICC', 'SVD', 'Dreno de tórax', 'GTT'],
  adu: ['SNE', 'SNG', 'SVD', 'AVP', 'CVC', 'PAI', 'Cateter de hemodiálise', 'Dreno de tórax', 'GTT']
};
const MEDS_UCIN = ['Cafeína citrato', 'Surfactante', 'Ampicilina', 'Gentamicina', 'Vancomicina', 'Fentanil', 'Dopamina', 'Dobutamina', 'Furosemida', 'Fenobarbital', 'Sildenafila', 'Óxido nítrico inalatório', 'Hidrocortisona', 'Vitamina K'];
const IMS = ['Restrito ao leito, sem mobilização ativa', 'Exercícios no leito', 'Transferência passiva para a poltrona', 'Sentado à beira do leito', 'Ortostatismo', 'Transferência ativa do leito para a poltrona', 'Marcha estacionária', 'Deambula com auxílio de duas ou mais pessoas', 'Deambula com auxílio de uma pessoa', 'Deambula com dispositivo de marcha', 'Deambula sem auxílio'];

const levelOf = (sector, sup) => (SECTORS[sector].sup.find(s => s[0] === sup) || [0, 0])[1];
const hasMot = f => (f.tipo || []).includes('Motora');
const ventilated = (sector, f) => levelOf(sector, f.sup) >= 2;

/* Cada seção da ficha: grupos com tipo one (escolha única), many (várias), num, text, sa, ims. */
function formFor(sector) {
  const U = sector === 'ucin', A = sector === 'adu';
  const sup = SECTORS[sector].sup.map(s => s[0]);
  const desc = ['Tiragem subcostal', 'Tiragem intercostal', 'Tiragem supraclavicular', 'Tiragem supraesternal', 'Tiragem diafragmática', 'Taquipneia', 'Cianose', 'Estridor', 'Respiração paradoxal', 'Uso de musculatura acessória'];
  if (U) desc.splice(5, 0, 'Batimento de asa nasal');
  const condR = U
    ? ['TRS/MHB', 'AFEL', 'DDR', 'LN', 'EPLr', 'Aspiração', 'Ajuste de VNI/CPAP', 'Titulação de O₂', 'Posicionamento terapêutico', 'Auxílio à IOT']
    : A
      ? ['TRS/MHB', 'TEP', 'Tosse dirigida', 'Tosse provocada', 'Aspiração', 'Exercício respiratório ativo', 'VNI', 'Ajuste de cuff', 'Titulação de O₂', 'Desmame de O₂', 'Auxílio à IOT', 'Extubação', 'Orientação']
      : ['TRS/MHB', 'AFEL', 'AFER', 'TRP passivo', 'TRP ativo', 'Tosse provocada', 'Tosse dirigida', 'LN', 'DRRI', 'ELPLn', 'Aspiração', 'Titulação de O₂', 'Desmame de O₂'];
  const condM = U
    ? ['Cinesioterapia passiva', 'Estimulação precoce', 'Estimulação proprioceptiva', 'Posicionamento em ninho', 'Orientação à família']
    : ['Cinesioterapia ativa', 'Cinesioterapia ativo-assistida', 'Cinesioterapia passiva', 'Alongamento', 'Sedestação', 'Ortostatismo', 'Deambulação', ...(A ? [] : ['Estimulação precoce', 'Estimulação proprioceptiva']), 'Posicionamento'];
  return [
    { id: 'atend', title: 'Atendimento', icon: 'clock', groups: [
      { id: 'tipo', label: 'Tipo de fisioterapia', type: 'many', opts: ['Respiratória', 'Motora'] },
      { id: 'turno', label: 'Turno', type: 'one', opts: ['Manhã', 'Tarde', 'Noite'] }] },
    { id: 'sinais', title: 'Sinais vitais e estado geral', icon: 'pulse', groups: [
      { id: 'vitals', type: 'fields', fields: [['spo2', 'SpO₂', '%'], ['fr', 'FR', 'irpm'], ['fc', 'FC', 'bpm'], ['pa', 'PA', 'mmHg'], ['temp', 'Temp.', '°C']] },
      { id: 'estado', label: 'Estado geral', type: 'one', opts: ['Bom', 'Regular', 'Comprometido', 'Grave'] },
      U ? { id: 'ativ', label: 'Atividade', type: 'one', opts: ['Ativo', 'Reativo', 'Hipoativo'] }
        : { id: 'consc', label: 'Nível de consciência', type: 'many', opts: ['Alerta', 'Orientado', 'Contactuante', 'Sonolento', 'Torporoso', 'Comatoso', 'Sedado'] }] },
    { id: 'suporte', title: 'Suporte ventilatório', icon: 'lungs', groups: [
      { id: 'sup', label: 'Suporte atual', type: 'one', opts: sup, required: true },
      { id: 'supdet', label: 'Interface, fluxo ou observação', type: 'text', ph: 'Ex.: cateter nasal 1 L/min', when: f => f.sup && f.sup !== 'Ar ambiente' },
      { id: 'vm', type: 'fields', label: 'Parâmetros', when: f => ventilated(sector, f),
        fields: [['modo', 'Modo', ''], ['pi', 'Pi', 'cmH₂O'], ['peep', 'PEEP', 'cmH₂O'], ['vt', 'VT', 'mL'], ['frvm', 'FR prog.', 'ipm'], ['ti', 'Ti', 's'], ['fio2', 'FiO₂', '%']] },
      { id: 'fio2only', type: 'fields', when: f => levelOf(sector, f.sup) === 1, fields: [['fio2', 'FiO₂ estimada', '%']] }] },
    { id: 'exame', title: 'Exame respiratório', icon: 'exam', groups: [
      { id: 'desc', label: 'Desconforto ventilatório', type: 'many', opts: desc, none: 'Sem desconforto' },
      { id: 'padrao', label: 'Padrão ventilatório', type: 'one', opts: ['Apical', 'Diafragmático', 'Misto', 'Paradoxal', 'Superficial'] },
      ...(U ? [{ id: 'ritmo', label: 'Ritmo ventilatório', type: 'one', opts: ['Regular', 'Irregular', 'Com pausas'] }] : []),
      { id: 'expA', label: 'Expansibilidade torácica', type: 'one', opts: ['Normal', 'Diminuída'] },
      { id: 'expS', label: 'Simetria', type: 'one', opts: ['Simétrica', 'Assimétrica'] }] },
    { id: 'vias', title: U ? 'Secreção e ausculta' : 'Vias aéreas, tosse e ausculta', icon: 'wind', groups: [
      ...(U ? [] : [
        { id: 'vas', label: 'Obstrução de vias aéreas superiores', type: 'one', opts: ['Não', 'Sim'] },
        { id: 'tosse', label: 'Tosse', type: 'one', opts: ['Presente', 'Ausente'] },
        { id: 'tosseEf', label: 'Eficácia', type: 'one', opts: ['Eficaz', 'Ineficaz'], when: f => f.tosse === 'Presente' },
        { id: 'tosseProd', label: 'Característica', type: 'one', opts: ['Produtiva, expectora', 'Produtiva, deglute', 'Seca'], when: f => f.tosse === 'Presente' }]),
      { id: 'sec', label: 'Secreção', type: 'one', opts: ['Ausente', 'Pequena quantidade', 'Moderada quantidade', 'Grande quantidade'] },
      { id: 'secAsp', label: 'Aspecto', type: 'many', opts: ['Hialina', 'Mucoide', 'Mucopurulenta', 'Purulenta', 'Sanguinolenta'], when: f => f.sec && f.sec !== 'Ausente' },
      { id: 'ausc', label: 'Ausculta pulmonar', type: 'many', opts: ['MV presente bilateral', 'MV diminuído em bases', 'MV diminuído à direita', 'MV diminuído à esquerda', 'Roncos', 'Sibilos', 'Estertores crepitantes', 'Estertores bolhosos'] },
      { id: 'auscTxt', label: 'Complemento da ausculta', type: 'text', ph: 'Opcional' }] },
    ...(U ? [{ id: 'escala', title: 'Escalas', icon: 'scale', groups: [
      { id: 'sa', type: 'scale', scale: 'sa' }, { id: 'wang', type: 'scale', scale: 'wang' }, { id: 'nips', type: 'scale', scale: 'nips' },
      { id: 'nipsInt', label: 'Intervenção para dor (registrar)', type: 'text', ph: 'Ex.: sucção não nutritiva, contenção facilitada' }] }] : []),
    { id: 'gaso', title: 'Gasometria', icon: 'drop', groups: [
      { id: 'gas', type: 'fields', fields: [['ph', 'pH', ''], ['pao2', 'PaO₂', 'mmHg'], ['pco2', 'PaCO₂', 'mmHg'], ['hco3', 'HCO₃', 'mEq/L'], ['be', 'BE', '']] },
      { id: 'ajustes', label: 'Ajustes após gasometria', type: 'text', ph: 'Opcional' }] },
    { id: 'exames', title: 'Exames e medicações', icon: 'flask', groups: [
      { id: 'raiox', label: 'Raio X', type: 'text', area: true, ph: 'Achados do laudo ou da imagem' },
      { id: 'tomo', label: 'Tomografia', type: 'text', area: true, ph: 'Opcional' },
      { id: 'lab', label: 'Laboratório', type: 'text', area: true, ph: 'Ex.: Hb, leucócitos, PCR' },
      ...(U ? [{ id: 'meds', label: 'Medicações em uso', type: 'many', opts: MEDS_UCIN }] : []),
      { id: 'medsTxt', label: U ? 'Outras medicações' : 'Medicações em uso', type: 'text', ph: 'Opcional' }] },
    ...motorSections(sector, condM),
    { id: 'conduta', title: 'Conduta e resposta', icon: 'note', groups: [
      { id: 'condR', label: 'Conduta respiratória', type: 'many', opts: condR },
      { id: 'resp', label: 'Resposta ao atendimento e intercorrências', type: 'text', area: true, ph: 'Ex.: boa tolerância, sem intercorrências' },
      { id: 'plano', label: 'Plano e pendências para o próximo turno', type: 'text', area: true, ph: 'Entra na passagem de plantão' }] }
  ];
}

/* Avaliação inicial: anamnese e dados que não mudam a cada evolução. */
function avalForm(sector, p) {
  const U = sector === 'ucin', yn = ['Sim', 'Não'], pad = ['Presente', 'Débil', 'Ausente'];
  const dev = [...new Set([...DEVICES[sector], ...((p && p.devices) || [])])];
  return [
    { id: 'ident', title: 'Identificação e procedência', icon: 'note', groups: [
      { id: 'pront', label: 'Nº do prontuário', type: 'text' },
      { id: 'proced', label: 'Procedência', type: 'text', ph: U ? 'Ex.: sala de parto, alojamento conjunto, outro serviço' : 'Ex.: domicílio, UPA, outro hospital' },
      { id: 'diag', label: 'Diagnóstico', type: 'text' }] },
    ...(U ? [{ id: 'nasc', title: 'Dados de nascimento', icon: 'baby', groups: [
      { id: 'nascf', type: 'fields', fields: [['nascData', 'Nascimento', ''], ['nascPeso', 'Peso', 'g'], ['nascIG', 'IG', 'sem'], ['nascEst', 'Estatura', 'cm'], ['apgar', 'Apgar', '']] },
      { id: 'sexo', label: 'Sexo', type: 'one', opts: ['Masculino', 'Feminino'] },
      { id: 'parto', label: 'Tipo de parto', type: 'one', opts: ['Vaginal', 'Cesáreo', 'Fórcipe'] },
      { id: 'nascyn', type: 'yn', label: 'Intercorrências', items: [['surf', 'Surfactante', yn], ['reanim', 'Reanimação', yn], ['convul', 'Convulsões', yn], ['icter', 'Icterícia', yn]] },
      { id: 'anteObst', label: 'Antecedentes obstétricos', type: 'text', area: true }] }] : []),
    { id: 'hist', title: 'História clínica', icon: 'book', groups: [
      ...(U ? [] : [{ id: 'antePat', label: 'Antecedentes patológicos', type: 'text', area: true }]),
      { id: 'hda', label: 'HDA (história da doença atual)', type: 'text', area: true },
      ...(U ? [{ id: 'meds', label: 'Medicações em uso', type: 'many', opts: MEDS_UCIN }] : []),
      { id: 'medsTxt', label: U ? 'Outras medicações' : 'Medicações em uso', type: 'text' },
      { id: 'devices', label: 'Dispositivos em uso', type: 'many', opts: dev }] },
    U ? { id: 'neuro', title: 'Avaliação neuromuscular · DNPM e reflexos primitivos', icon: 'move', groups: [
      { id: 'reflex', type: 'yn', label: 'Reflexos', items: [['rSuccao', 'Sucção', pad], ['rBusca', 'Reflexo de busca', pad], ['rPalmar', 'Preensão palmar', yn], ['rPlantar', 'Preensão plantar', yn], ['rBabinski', 'Babinski', yn], ['rTonus', 'Tônus adequado', yn]] },
      { id: 'supina', type: 'yn', label: 'Posição supina', items: [['sFlexor', 'Padrão total flexor normal', yn], ['sOmbros', 'Ombros protraídos', yn], ['sQuadril', 'Quadris elevados do apoio', yn], ['sPunhoF', 'Punhos em flexão', yn], ['sPunhoP', 'Punhos pronados', yn], ['sPolegar', 'Polegar aduzido', yn], ['sPesF', 'Pés fletidos', yn], ['sPesE', 'Pés evertidos', yn], ['sMao', 'Mão fechada', yn]] }] }
      : { id: 'neuro', title: 'Avaliação neuromuscular e osteoarticular', icon: 'move', groups: [
        { id: 'neuroTxt', label: 'Tônus, trofismo, reflexos, ADM e força muscular', type: 'text', area: true }] },
    { id: 'exames', title: 'Exames da admissão', icon: 'flask', groups: [
      { id: 'raiox', label: 'Raio X', type: 'text', area: true }, { id: 'tomo', label: 'Tomografia', type: 'text', area: true }, { id: 'lab', label: 'Laboratório', type: 'text', area: true }] }
  ];
}
const OBST_FORM = [
  { id: 'ident', title: 'Identificação do atendimento', icon: 'note', groups: [
    { id: 'nome', label: 'Nome da paciente', type: 'text' }, { id: 'pront', label: 'Nº do prontuário', type: 'text' },
    { id: 'turno', label: 'Turno', type: 'one', opts: ['Manhã', 'Tarde', 'Noite'] }] },
  { id: 'orient', title: 'Orientações e condutas realizadas', icon: 'check', groups: [
    { id: 'aleit', label: 'Aleitamento materno', type: 'many', opts: ['Importância do aleitamento materno exclusivo', 'Amamentação em livre demanda', 'Benefícios e manutenção do aleitamento materno'] },
    { id: 'pega', label: 'Pega e posicionamento do recém-nascido', type: 'many', opts: ['Pega adequada ao seio materno', 'Posicionamento e alinhamento do recém-nascido', 'Posicionamento confortável da puérpera', 'Sinais de sucção e deglutição eficazes'] },
    { id: 'mamas', label: 'Cuidados com as mamas e amamentação', type: 'many', opts: ['Ordenha manual', 'Prevenção de fissuras mamilares', 'Orientações sobre ingurgitamento mamário', 'Manejo inicial de dificuldades na amamentação'] },
    { id: 'obs', label: 'Observações, intercorrências e orientações adicionais', type: 'text', area: true }] }
];

/* ---------- pacientes de exemplo ---------- */
function isoDay(offset) {
  const d = new Date(); d.setDate(d.getDate() - offset);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function seedPatients() {
  const out = []; let n = 0;
  const add = (sector, bed, name, age, diag, days, devices, base, s, extra = {}) => {
    const len = s.spo2.length, shift = extra.today ? 0 : 1, records = [];
    for (let i = 0; i < len; i++) {
      const last = i === len - 1;
      const f = { tipo: ['Respiratória'], ...base, sup: s.sup[i], supdet: (s.det || [])[i] || '', spo2: String(s.spo2[i]), fr: String(s.fr[i]), fc: String(s.fc[i]), turno: ['Manhã', 'Tarde', 'Noite'][(i + n) % 3] };
      if (!last) { delete f.ph; delete f.pao2; delete f.pco2; delete f.hco3; delete f.be; delete f.plano; }
      if (s.sa) { let left = s.sa[i]; ['sa2', 'sa1', 'sa4', 'sa3', 'sa5'].forEach(k => { f[k] = Math.min(2, left); left -= f[k]; }); }
      if (s.ims) { f.ims = s.ims[i]; f.condM = (f.condM || []).filter(c => !((c === 'Sedestação' && f.ims < 3) || (c === 'Ortostatismo' && f.ims < 4) || (c === 'Deambulação' && f.ims < 7))); }
      if (s.mrc) { const lo = Math.floor(s.mrc[i] / 12), extra = s.mrc[i] - lo * 12; for (let q = 0; q < 12; q++) f['mrc_' + Math.floor(q / 2) + (q % 2 ? 'E' : 'D')] = lo + (q < extra ? 1 : 0); }
      if (!last) delete f.meta;
      if (s.fio2) f.fio2 = String(s.fio2[i]);
      records.push({ date: isoDay(len - 1 - i + shift), time: ['08:40', '14:15', '20:30'][(i + n) % 3], prof: PROFS[(i + n) % 3], f });
    }
    out.push({ id: 'p' + (++n), sector, bed, name, age, diag, admit: isoDay(days), devices, ref: extra.ref || null, restr: extra.restr || [], records });
  };

  add('ucin', '1-A', 'RN de Ana Lúcia S.', 'IG 31 sem · 6 dias · 1.480 g', 'SDR, prematuridade moderada', 6, ['Incubadora', 'SOG', 'PICC'],
    { tipo: ['Respiratória', 'Motora'], temp: '36,6', estado: 'Regular', ativ: 'Reativo', modo: 'CPAP', peep: '5', desc: ['Tiragem subcostal'], padrao: 'Diafragmático', ritmo: 'Regular', expA: 'Normal', expS: 'Simétrica', sec: 'Pequena quantidade', secAsp: ['Hialina'], ausc: ['MV presente bilateral'], succao: 'Débil', tonus: 'Adequado', condM: ['Posicionamento em ninho', 'Estimulação proprioceptiva'], condR: ['AFEL', 'Posicionamento terapêutico', 'Ajuste de VNI/CPAP'], resp: 'Boa tolerância ao manuseio, sem queda de saturação.', plano: 'Tentar reduzir FiO₂ para 21% se mantiver SpO₂ estável.', ph: '7,34', pao2: '68', pco2: '44', hco3: '22', be: '-2' },
    { sup: ['VMI por TOT', 'VMI por TOT', 'VMI por TOT', 'CPAP nasal', 'CPAP nasal', 'CPAP nasal'], det: ['', '', '', 'Pronga', 'Pronga', 'Pronga'], spo2: [91, 93, 94, 93, 95, 96], fr: [58, 56, 54, 56, 52, 48], fc: [158, 154, 150, 152, 146, 142], fio2: [45, 40, 30, 30, 25, 25], sa: [6, 5, 4, 4, 3, 3] });

  add('ucin', '1-B', 'RN de Joana P.', 'IG 38 sem · 2 dias · 3.120 g', 'Taquipneia transitória do RN', 2, ['Berço aquecido', 'AVP'],
    { temp: '36,8', estado: 'Bom', ativ: 'Ativo', desc: ['Sem desconforto'], padrao: 'Diafragmático', ritmo: 'Regular', expA: 'Normal', expS: 'Simétrica', sec: 'Ausente', ausc: ['MV presente bilateral'], condR: ['Posicionamento terapêutico', 'Titulação de O₂'], resp: 'Desmame de O₂ concluído, mantém SpO₂ em ar ambiente.', plano: 'Reavaliar padrão respiratório no próximo turno.' },
    { sup: ['O₂ suplementar', 'Ar ambiente'], det: ['Cateter nasal 0,5 L/min', ''], spo2: [94, 97], fr: [64, 52], fc: [150, 138], sa: [2, 0] }, { today: true });

  add('ucin', '1-C', 'RN de Carla M.', 'IG 29 sem · 12 dias · 1.090 g', 'Prematuridade extrema, sepse tardia', 12, ['Incubadora', 'SOG', 'PICC', 'Fototerapia'],
    { temp: '36,4', estado: 'Grave', ativ: 'Hipoativo', modo: 'SIMV+PS', pi: '18', peep: '6', vt: '6', frvm: '40', desc: ['Tiragem subcostal', 'Tiragem intercostal', 'Batimento de asa nasal'], padrao: 'Superficial', ritmo: 'Irregular', expA: 'Diminuída', expS: 'Simétrica', sec: 'Moderada quantidade', secAsp: ['Mucopurulenta'], ausc: ['MV diminuído em bases', 'Estertores crepitantes'], condR: ['Aspiração', 'AFEL', 'Posicionamento terapêutico'], resp: 'Queda de SpO₂ até 85% durante aspiração, recuperação em 40 s.', plano: 'Gasometria de controle às 06h. Discutir ajuste de PEEP com a equipe médica.', ph: '7,24', pao2: '52', pco2: '58', hco3: '21', be: '-4' },
    { sup: Array(7).fill('VMI por TOT'), det: Array(7).fill('TOT 2,5 · rima 7'), spo2: [93, 92, 92, 91, 90, 90, 88], fr: [50, 52, 54, 56, 58, 60, 66], fc: [150, 152, 156, 158, 162, 164, 172], fio2: [30, 30, 35, 35, 40, 45, 50], sa: [4, 4, 5, 5, 6, 6, 7] });

  add('ucin', '1-E', 'RN de Rita F.', 'IG 35 sem · 4 dias · 2.240 g', 'Sepse neonatal precoce', 4, ['Berço aquecido', 'AVP', 'SOG'],
    { temp: '37,0', estado: 'Regular', ativ: 'Reativo', desc: ['Taquipneia'], padrao: 'Misto', ritmo: 'Regular', expA: 'Normal', expS: 'Simétrica', sec: 'Pequena quantidade', secAsp: ['Hialina'], ausc: ['MV presente bilateral', 'Roncos'], condR: ['AFEL', 'DDR', 'Titulação de O₂'], resp: 'Sem intercorrências.', plano: 'Progredir desmame de O₂.' },
    { sup: ['CPAP nasal', 'O₂ suplementar', 'O₂ suplementar', 'O₂ suplementar'], det: ['Pronga', 'Cateter nasal 1 L/min', 'Cateter nasal 0,5 L/min', 'Cateter nasal 0,5 L/min'], spo2: [93, 95, 96, 96], fr: [62, 58, 56, 54], fc: [156, 150, 146, 144], fio2: [30, 28, 25, 25], sa: [4, 3, 2, 2] });

  add('ucin', 'Extra', 'RN de Bianca T.', 'IG 40 sem · 1 dia · 3.480 g', 'Síndrome de aspiração de mecônio', 1, ['Berço aquecido', 'CVU'],
    { temp: '36,7', estado: 'Comprometido', ativ: 'Reativo', modo: 'NIPPV', pi: '16', peep: '6', frvm: '30', desc: ['Tiragem subcostal', 'Tiragem intercostal', 'Taquipneia'], padrao: 'Misto', ritmo: 'Regular', expA: 'Diminuída', expS: 'Simétrica', sec: 'Moderada quantidade', secAsp: ['Mucoide'], ausc: ['Estertores bolhosos', 'Roncos'], condR: ['Aspiração', 'AFEL', 'Ajuste de VNI/CPAP'], resp: 'Melhora do desconforto após higiene brônquica.', plano: 'Manter VNI. Reavaliar Silverman-Andersen em 6 h.' },
    { sup: ['VNI', 'VNI'], det: ['Máscara nasal', 'Máscara nasal'], spo2: [92, 94], fr: [68, 62], fc: [160, 152], fio2: [40, 35], sa: [6, 5] });

  add('ped', '1-A', 'Davi L. O.', '8 meses · 8,2 kg', 'Bronquiolite viral aguda', 3, ['AVP'],
    { temp: '37,2', estado: 'Regular', consc: ['Alerta'], desc: ['Tiragem subcostal', 'Taquipneia'], padrao: 'Misto', expA: 'Normal', expS: 'Simétrica', vas: 'Sim', tosse: 'Presente', tosseEf: 'Ineficaz', tosseProd: 'Produtiva, deglute', sec: 'Moderada quantidade', secAsp: ['Hialina'], ausc: ['Sibilos', 'Roncos'], condR: ['DRRI', 'AFEL', 'Tosse provocada', 'Aspiração'], resp: 'Melhora da ausculta e redução da FR após higiene nasal.', plano: 'Repetir DRRI antes das mamadas. Avaliar desmame de O₂ amanhã.' },
    { sup: ['O₂ suplementar', 'O₂ suplementar', 'O₂ suplementar'], det: ['Cateter nasal 2 L/min', 'Cateter nasal 1 L/min', 'Cateter nasal 1 L/min'], spo2: [91, 93, 95], fr: [58, 52, 46], fc: [156, 148, 138], fio2: [28, 24, 24] }, { ref: { spo2: [92, 100], fr: [30, 50], fc: [100, 150], temp: [36, 37.5] } });

  add('ped', '1-C', 'Helena S. M.', '5 anos · 18 kg', 'Pneumonia lobar direita', 2, ['AVP'],
    { tipo: ['Respiratória', 'Motora'], temp: '37,6', estado: 'Regular', consc: ['Alerta', 'Contactuante'], desc: ['Sem desconforto'], padrao: 'Diafragmático', expA: 'Diminuída', expS: 'Assimétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Eficaz', tosseProd: 'Produtiva, deglute', sec: 'Pequena quantidade', secAsp: ['Mucoide'], ausc: ['MV diminuído à direita', 'Estertores crepitantes'], forca: 'Força e ADM preservadas', condM: ['Sedestação', 'Deambulação'], condR: ['TRP ativo', 'Tosse dirigida', 'ELPLn'], resp: 'Colaborativa, deambulou no corredor sem dessaturar.', plano: 'Manter exercícios de reexpansão 2x ao dia.' },
    { sup: ['O₂ suplementar', 'Ar ambiente'], det: ['Cateter nasal 1 L/min', ''], spo2: [93, 96], fr: [30, 26], fc: [118, 104] }, { today: true });

  add('ped', '2-A', 'Lucas R. A.', '9 anos · 31 kg', 'Asma exacerbada', 1, ['AVP'],
    { temp: '36,5', estado: 'Regular', consc: ['Alerta', 'Orientado'], desc: ['Uso de musculatura acessória', 'Taquipneia'], padrao: 'Apical', expA: 'Diminuída', expS: 'Simétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Eficaz', tosseProd: 'Seca', sec: 'Ausente', ausc: ['Sibilos'], condR: ['TRP ativo', 'Tosse dirigida', 'Titulação de O₂'], resp: 'Redução dos sibilos após broncodilatador e exercícios.', plano: 'Reavaliar após a próxima dose de broncodilatador.' },
    { sup: ['O₂ suplementar', 'O₂ suplementar'], det: ['Máscara 5 L/min', 'Cateter nasal 2 L/min'], spo2: [90, 93], fr: [34, 28], fc: [132, 118], fio2: [40, 28] }, { ref: { spo2: [92, 100], fr: [18, 25], fc: [70, 110], temp: [36, 37.5] } });

  add('ped', '2-B', 'Sofia M. C.', '3 anos · 14 kg', 'Pneumonia com derrame pleural à esquerda', 5, ['AVP', 'Dreno de tórax'],
    { tipo: ['Respiratória', 'Motora'], temp: '37,1', estado: 'Regular', consc: ['Alerta'], desc: ['Tiragem intercostal'], padrao: 'Superficial', expA: 'Diminuída', expS: 'Assimétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Ineficaz', tosseProd: 'Produtiva, deglute', sec: 'Moderada quantidade', secAsp: ['Mucopurulenta'], ausc: ['MV diminuído à esquerda'], forca: 'Limitação antálgica de MSE', condM: ['Sedestação', 'Cinesioterapia ativo-assistida'], condR: ['TRP passivo', 'ELPLn', 'Tosse provocada'], resp: 'Dor à mobilização do dreno, analgesia solicitada à enfermagem.', plano: 'Atender 30 min após analgesia. Acompanhar débito do dreno.' },
    { sup: ['O₂ suplementar', 'O₂ suplementar', 'O₂ suplementar', 'O₂ suplementar'], det: Array(4).fill('Cateter nasal 2 L/min'), spo2: [92, 93, 93, 94], fr: [38, 36, 36, 34], fc: [136, 132, 130, 126], fio2: [28, 28, 28, 28] });

  add('ped', '3-A', 'Pedro H. N.', '11 anos · 38 kg', 'Pós-operatório de fratura de fêmur', 4, ['AVP'],
    { tipo: ['Motora'], temp: '36,4', estado: 'Bom', consc: ['Alerta', 'Orientado'], desc: ['Sem desconforto'], padrao: 'Diafragmático', expA: 'Normal', expS: 'Simétrica', vas: 'Não', tosse: 'Ausente', sec: 'Ausente', ausc: ['MV presente bilateral'], forca: 'Força grau 4 em MID, sem carga', condM: ['Cinesioterapia ativa', 'Sedestação', 'Ortostatismo'], condR: [], resp: 'Ortostatismo com andador por 5 min, sem dor.', plano: 'Treino de marcha sem carga em MID amanhã.' },
    { sup: ['Ar ambiente', 'Ar ambiente', 'Ar ambiente'], spo2: [98, 98, 99], fr: [20, 19, 18], fc: [92, 88, 84] }, { today: true, restr: ['Sem carga em MID', 'Precaução de queda'], ref: { spo2: [92, 100], fr: [16, 24], fc: [60, 105], temp: [36, 37.5] } });

  add('adu', 'V-1', 'José A. F.', '67 anos', 'DPOC exacerbada', 2, ['AVP', 'SVD'],
    { pa: '148/86', temp: '36,9', estado: 'Comprometido', consc: ['Alerta', 'Orientado'], modo: 'BiPAP S/T', pi: '16', peep: '6', frvm: '14', desc: ['Uso de musculatura acessória', 'Taquipneia'], padrao: 'Apical', expA: 'Diminuída', expS: 'Simétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Ineficaz', tosseProd: 'Produtiva, expectora', sec: 'Moderada quantidade', secAsp: ['Mucopurulenta'], ausc: ['MV diminuído em bases', 'Sibilos', 'Roncos'], condR: ['VNI', 'TEP', 'Tosse dirigida', 'Titulação de O₂'], resp: 'Redução da FR de 30 para 24 irpm em VNI, melhora do uso de acessória.', plano: 'Gasometria de controle após 2 h de VNI. Tentar pausas para alimentação.', ph: '7,31', pao2: '62', pco2: '58', hco3: '29', be: '2' },
    { sup: ['O₂ suplementar', 'VNI', 'VNI'], det: ['Máscara de Venturi 35%', 'Máscara oronasal', 'Máscara oronasal'], spo2: [86, 90, 91], fr: [32, 28, 24], fc: [118, 110, 102], fio2: [35, 35, 30] });

  add('adu', 'V-2', 'Maria das Dores P.', '74 anos', 'AVC isquêmico, rebaixamento do nível de consciência', 5, ['CVC', 'SNE', 'SVD', 'PAI'],
    { tipo: ['Respiratória', 'Motora'], pa: '132/78', temp: '37,4', estado: 'Grave', consc: ['Sedado'], modo: 'PCV', pi: '22', peep: '8', vt: '420', frvm: '16', desc: ['Sem desconforto'], padrao: 'Misto', expA: 'Normal', expS: 'Simétrica', vas: 'Não', tosse: 'Ausente', sec: 'Moderada quantidade', secAsp: ['Mucoide'], ausc: ['MV diminuído em bases', 'Roncos'], forca: 'Hemiplegia à direita, tônus reduzido', condM: ['Cinesioterapia passiva', 'Posicionamento'], condR: ['Aspiração', 'TRS/MHB', 'Ajuste de cuff'], resp: 'Sem assincronias. Cuff ajustado para 25 cmH₂O.', plano: 'Discutir teste de respiração espontânea quando reduzir sedação.', ph: '7,41', pao2: '92', pco2: '38', hco3: '24', be: '0' },
    { sup: Array(5).fill('VMI por TOT'), det: Array(5).fill('TOT 7,5 · rima 22'), spo2: [95, 96, 96, 97, 97], fr: [18, 16, 16, 16, 16], fc: [96, 92, 90, 88, 86], fio2: [50, 45, 40, 40, 35], ims: [0, 0, 0, 0, 0] }, { today: true });

  add('adu', 'A-1', 'Antônio B. S.', '58 anos', 'Pneumonia comunitária', 3, ['AVP'],
    { tipo: ['Respiratória', 'Motora'], pa: '126/80', temp: '37,8', estado: 'Regular', consc: ['Alerta', 'Orientado'], desc: ['Taquipneia'], padrao: 'Misto', expA: 'Diminuída', expS: 'Assimétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Eficaz', tosseProd: 'Produtiva, expectora', sec: 'Moderada quantidade', secAsp: ['Purulenta'], ausc: ['MV diminuído à direita', 'Estertores crepitantes'], forca: 'Força grau 4 global', condM: ['Sedestação', 'Ortostatismo', 'Deambulação'], condR: ['TEP', 'Tosse dirigida', 'Exercício respiratório ativo', 'Desmame de O₂'], resp: 'Deambulou 30 m com SpO₂ mínima de 91%.', plano: 'Testar ar ambiente em repouso amanhã.', meta: 'Deambular 60 m sem parar', metaPlano: 'Subir um lance de escada antes da alta' },
    { sup: ['O₂ suplementar', 'O₂ suplementar', 'O₂ suplementar'], det: ['Cateter nasal 4 L/min', 'Cateter nasal 3 L/min', 'Cateter nasal 2 L/min'], spo2: [91, 93, 94], fr: [26, 24, 22], fc: [104, 98, 94], fio2: [36, 32, 28], ims: [3, 5, 8], mrc: [46, 48, 50] }, { restr: ['Precaução de queda'] });

  add('adu', 'A-3', 'Francisca L. T.', '81 anos', 'Insuficiência cardíaca descompensada', 1, ['AVP', 'SVD'],
    { pa: '104/62', temp: '36,2', estado: 'Comprometido', consc: ['Alerta', 'Sonolento'], desc: ['Taquipneia', 'Uso de musculatura acessória'], padrao: 'Superficial', expA: 'Diminuída', expS: 'Simétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Ineficaz', tosseProd: 'Seca', sec: 'Ausente', ausc: ['Estertores crepitantes', 'MV diminuído em bases'], condR: ['Exercício respiratório ativo', 'Titulação de O₂', 'Orientação'], resp: 'Dispneia aos mínimos esforços, mantida em cabeceira elevada.', plano: 'Avaliar indicação de VNI se FR persistir acima de 28 irpm.' },
    { sup: ['O₂ suplementar', 'O₂ suplementar'], det: ['Máscara com reservatório 8 L/min', 'Máscara com reservatório 8 L/min'], spo2: [90, 89], fr: [28, 30], fc: [112, 116], fio2: [60, 60] });

  add('adu', 'E1-A', 'Severino G. M.', '45 anos', 'Pós-operatório de laparotomia exploradora', 3, ['AVP', 'Dreno abdominal'],
    { tipo: ['Respiratória', 'Motora'], pa: '122/76', temp: '36,6', estado: 'Bom', consc: ['Alerta', 'Orientado'], desc: ['Sem desconforto'], padrao: 'Apical', expA: 'Diminuída', expS: 'Simétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Eficaz', tosseProd: 'Seca', sec: 'Ausente', ausc: ['MV diminuído em bases'], forca: 'Força preservada, dor à mobilização do tronco', condM: ['Sedestação', 'Ortostatismo', 'Deambulação'], condR: ['Exercício respiratório ativo', 'Tosse dirigida', 'Orientação'], resp: 'Tosse com contenção da ferida operatória, bem tolerada.', plano: 'Progredir distância de marcha.' },
    { sup: ['O₂ suplementar', 'Ar ambiente', 'Ar ambiente'], det: ['Cateter nasal 2 L/min', '', ''], spo2: [94, 96, 97], fr: [22, 20, 18], fc: [98, 90, 84], ims: [4, 7, 9] }, { today: true });

  add('adu', 'E2-B', 'Luíza C. R.', '39 anos', 'Crise asmática', 1, ['AVP'],
    { pa: '118/74', temp: '36,5', estado: 'Regular', consc: ['Alerta', 'Orientado'], desc: ['Sem desconforto'], padrao: 'Misto', expA: 'Normal', expS: 'Simétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Eficaz', tosseProd: 'Seca', sec: 'Ausente', ausc: ['Sibilos'], condR: ['Exercício respiratório ativo', 'Orientação'], resp: 'Orientada quanto à técnica inalatória.', plano: 'Revisar técnica inalatória antes da alta.' },
    { sup: ['O₂ suplementar', 'Ar ambiente'], det: ['Cateter nasal 2 L/min', ''], spo2: [93, 96], fr: [24, 19], fc: [108, 92] });

  add('adu', 'E3-A', 'Raimundo N. V.', '70 anos', 'Desmame de traqueostomia após ventilação prolongada', 21, ['GTT', 'AVP'],
    { tipo: ['Respiratória', 'Motora'], pa: '136/82', temp: '36,7', estado: 'Regular', consc: ['Alerta', 'Contactuante'], desc: ['Sem desconforto'], padrao: 'Diafragmático', expA: 'Normal', expS: 'Simétrica', vas: 'Não', tosse: 'Presente', tosseEf: 'Ineficaz', tosseProd: 'Produtiva, expectora', sec: 'Grande quantidade', secAsp: ['Mucoide'], ausc: ['Roncos', 'MV presente bilateral'], forca: 'Fraqueza adquirida, força grau 3 global', condM: ['Cinesioterapia ativo-assistida', 'Sedestação', 'Ortostatismo'], condR: ['Aspiração', 'TRS/MHB', 'Tosse provocada', 'Ajuste de cuff'], resp: 'Tolerou 4 h com cuff desinsuflado e válvula de fala.', plano: 'Ampliar tempo de cuff desinsuflado. Avaliar oclusão da cânula.', meta: 'Ortostatismo por 5 min com andador', metaPlano: 'Deambular no quarto com auxílio' },
    { sup: ['VMI por TQT', 'VMI por TQT', 'VNI', 'TQT em macronebulização', 'TQT em macronebulização', 'TQT em macronebulização'], det: ['TQT 8,0', 'TQT 8,0', 'Períodos alternados', 'Macro 5 L/min', 'Macro 5 L/min', 'Macro 3 L/min'], spo2: [95, 95, 94, 94, 95, 96], fr: [20, 20, 22, 22, 20, 19], fc: [92, 90, 94, 92, 88, 86], fio2: [40, 35, 35, 30, 30, 28], ims: [1, 1, 3, 3, 4, 4], mrc: [30, 32, 34, 36, 38, 40] }, { restr: ['Precaução de queda'] });

  return out;
}
