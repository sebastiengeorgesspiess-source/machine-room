let D, particles = [], currentModels = [], currentIncidents = [], playing = false, timer, incidentLoad;
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const tr = english => english;
const locale = () => 'en-GB';
const fmt = (number, digits = 0) => new Intl.NumberFormat(locale(), { maximumFractionDigits: digits }).format(number);
const dynamicCopy = {
  en: {
    scopeAll: 'Epoch AI documented universe', scopeSet: set => `Epoch AI ${set} subset`, noRecords: 'No records in this selection.',
    visible: 'VISIBLE RECORDS', dated: year => `DATED ${year}`, computeCoverage: 'COMPUTE COVERAGE', openShare: 'OPEN-WEIGHT SHARE',
    reading: (count, annual, year, median) => `<b>${count}</b> records in the current view<br><b>${annual}</b> dated ${year}<br><b>${median}</b> median training FLOP where available<br><br>Particle size uses disclosed or estimated training compute. Hollow markers mean unknown compute; position and distance are decorative.`,
    missing: 'missing', parameters: 'parameters', training: 'training FLOP', computeMissing: 'compute missing', confidence: 'estimate confidence',
    allDomains: 'All domains', allOrgs: 'All organisations', allCountries: 'All countries', allAccess: 'All access types', allSeverities: 'All severities', allCorpora: 'All source corpora', allTiers: 'All evidence classes', allIncidentYears: 'All incident years',
    noIncidents: 'No upstream-reviewed corpus records match this filter.', primary: 'PRIMARY REFERENCE ↗', coverageLead: null, coverage: count => `Showing ${count} upstream-reviewed records in the downloadable browser-local subset.`, footprintNote: null,
    sourceRecords: count => `${count} source records`, contextSource: 'Context / methodology source', license: 'License', retrieved: 'Retrieved by this observatory', sourceGenerated: 'Upstream snapshot generated', lastVerified: 'Last verified', original: 'ORIGINAL ARTEFACT ↗',
    states: ['CONTAINED','GUARDED','EXPOSED','CONTROL-CRITICAL'],
    stateText: ['The selected architecture keeps action scope narrow and preserves several independent interruption points.','Meaningful external action is possible, but approval, observability or isolation still provide multiple intervention points.','Broad action and persistence are combined with an incomplete control stack. Failures may propagate before operators can diagnose them.','High autonomy, access or replication coincide with weak human and technical interruption mechanisms. This is an architecture warning—not a takeover probability.'],
    paths: ['Unauthorized action','Persistence after error','Unobserved escalation','Replication pathway'], openPath: 'OPEN PATH', interrupted: 'INTERRUPTED',
    controls: {autonomy:'AUTONOMY',access:'ACCESS',persistence:'PERSISTENCE',replication:'REPLICATION',approval:'APPROVAL',audit:'AUDIT',sandbox:'SANDBOX'},
    gate: 'GATE', closed: 'CLOSED', assumed: 'ASSUMED OPEN'
  },
  de: {
    scopeAll: 'Dokumentiertes Epoch-AI-Universum', scopeSet: set => `Epoch-AI-Teilmenge ${set}`, noRecords: 'Keine Datensätze in dieser Auswahl.',
    visible: 'SICHTBARE DATENSÄTZE', dated: year => `DATIERT ${year}`, computeCoverage: 'RECHENAUFWAND-ABDECKUNG', openShare: 'ANTEIL OFFENER GEWICHTE',
    reading: (count, annual, year, median) => `<b>${count}</b> Datensätze in der aktuellen Ansicht<br><b>${annual}</b> auf ${year} datiert<br><b>${median}</b> mediane Trainings-FLOP, sofern verfügbar<br><br>Die Punktgröße verwendet offengelegten oder geschätzten Trainingsaufwand. Fehlende Werte erscheinen in Mindestgröße.`,
    missing: 'fehlend', parameters: 'Parameter', training: 'Trainings-FLOP', computeMissing: 'Rechenaufwand fehlt', confidence: 'Metadaten-Vertrauen',
    allDomains: 'Alle Domänen', allOrgs: 'Alle Organisationen', allCountries: 'Alle Länder', allAccess: 'Alle Zugangsarten', allSeverities: 'Alle Schweregrade', allCorpora: 'Alle Quellkorpora', allIncidentYears: 'Alle Vorfallsjahre',
    noIncidents: 'Keine geprüften Vorfallstitel entsprechen diesem Filter.', primary: 'PRIMÄRQUELLE ↗', coverageLead: 'Das Register dokumentiert publizierte Meldungen; Erfassungsintensität, Quellen und Klassifikation verändern sich über die Zeit. Die Anzahl ist keine Schätzung der tatsächlichen Vorfallshäufigkeit.', coverage: count => `${count} geprüfte Datensätze werden in der herunterladbaren Teilmenge angezeigt.`, footprintNote: 'Globale Rechenzentren; nicht ausschließlich KI, sofern nicht ausdrücklich angegeben. IEA-Basisfall: 2030 und 2035 sind Projektionen, keine Beobachtungen.',
    sourceRecords: count => `${count} Quelldatensätze`, contextSource: 'Kontext- / Methodenquelle', license: 'Lizenz', retrieved: 'Abgerufen', original: 'ORIGINALARTEFAKT ↗',
    states: ['EINGEGRENZT','ABGESICHERT','EXPONIERT','KONTROLLKRITISCH'],
    stateText: ['Die gewählte Architektur hält den Handlungsspielraum eng und bewahrt mehrere unabhängige Unterbrechungspunkte.','Bedeutsame externe Handlungen sind möglich, doch Freigabe, Beobachtbarkeit oder Isolation bieten weiterhin mehrere Eingriffspunkte.','Breite Handlungsmöglichkeiten und Persistenz treffen auf einen unvollständigen Kontrollstapel. Fehler können sich ausbreiten, bevor Betreiber sie erkennen.','Hohe Autonomie, Zugang oder Replikation fallen mit schwachen menschlichen und technischen Unterbrechungsmechanismen zusammen. Dies ist eine Architekturwarnung – keine Übernahmewahrscheinlichkeit.'],
    paths: ['Unbefugte Handlung','Persistenz nach Fehler','Unbeobachtete Eskalation','Replikationspfad'], openPath: 'OFFENER PFAD', interrupted: 'UNTERBROCHEN',
    controls: {autonomy:'AUTONOMIE',access:'ZUGANG',persistence:'PERSISTENZ',replication:'REPLIKATION',approval:'FREIGABE',audit:'PRÜFUNG',sandbox:'SANDBOX'},
    gate: 'TOR', closed: 'GESCHLOSSEN', assumed: 'ALS OFFEN ANGENOMMEN'
  },
  fr: {
    scopeAll: 'Univers documenté Epoch AI', scopeSet: set => `Sous-ensemble Epoch AI ${set}`, noRecords: 'Aucun enregistrement dans cette sélection.',
    visible: 'ENREGISTREMENTS VISIBLES', dated: year => `DATÉS ${year}`, computeCoverage: 'COUVERTURE DU CALCUL', openShare: 'PART À POIDS OUVERTS',
    reading: (count, annual, year, median) => `<b>${count}</b> enregistrements dans la vue actuelle<br><b>${annual}</b> datés de ${year}<br><b>${median}</b> FLOP d’entraînement médian lorsque disponible<br><br>La taille des particules utilise le calcul déclaré ou estimé. Les valeurs manquantes sont affichées à la taille minimale.`,
    missing: 'manquant', parameters: 'paramètres', training: 'FLOP d’entraînement', computeMissing: 'calcul manquant', confidence: 'confiance des métadonnées',
    allDomains: 'Tous les domaines', allOrgs: 'Toutes les organisations', allCountries: 'Tous les pays', allAccess: 'Tous les types d’accès', allSeverities: 'Tous les niveaux de gravité', allCorpora: 'Tous les corpus sources', allIncidentYears: 'Toutes les années',
    noIncidents: 'Aucun titre d’incident vérifié ne correspond à ce filtre.', primary: 'RÉFÉRENCE PRIMAIRE ↗', coverageLead: 'Le registre documente des signalements publiés; l’intensité de collecte, les sources et la classification évoluent dans le temps. Le nombre ne mesure pas l’incidence réelle.', coverage: count => `${count} enregistrements vérifiés sont affichés dans le sous-ensemble téléchargeable.`, footprintNote: 'Centres de données mondiaux; pas uniquement l’IA sauf indication explicite. Scénario de base de l’AIE: 2030 et 2035 sont des projections, non des observations.',
    sourceRecords: count => `${count} enregistrements sources`, contextSource: 'Source de contexte / méthodologie', license: 'Licence', retrieved: 'Récupéré', original: 'ARTEFACT ORIGINAL ↗',
    states: ['CONTENU','PROTÉGÉ','EXPOSÉ','CONTRÔLE CRITIQUE'],
    stateText: ['L’architecture sélectionnée limite l’action et conserve plusieurs points d’interruption indépendants.','Une action externe significative est possible, mais l’approbation, l’observabilité ou l’isolation offrent encore plusieurs points d’intervention.','Une action étendue et la persistance s’associent à un dispositif de contrôle incomplet. Les défaillances peuvent se propager avant leur diagnostic.','Une autonomie, un accès ou une réplication élevés coïncident avec de faibles mécanismes d’interruption humains et techniques. Il s’agit d’un avertissement architectural, non d’une probabilité de prise de contrôle.'],
    paths: ['Action non autorisée','Persistance après erreur','Escalade non observée','Voie de réplication'], openPath: 'VOIE OUVERTE', interrupted: 'INTERROMPUE',
    controls: {autonomy:'AUTONOMIE',access:'ACCÈS',persistence:'PERSISTANCE',replication:'RÉPLICATION',approval:'APPROBATION',audit:'AUDIT',sandbox:'BAC À SABLE'},
    gate: 'PORTE', closed: 'FERMÉE', assumed: 'SUPPOSÉE OUVERTE'
  }
};
const copy = () => dynamicCopy.en;
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
const safeUrl = value => { try { const url = new URL(value, location.href); return /^https?:$/.test(url.protocol) ? url.href : '#'; } catch { return '#'; } };
const hash = string => { let value = 2166136261; for (const character of string) { value ^= character.charCodeAt(0); value = Math.imul(value, 16777619); } return value >>> 0; };
const domainClass = domain => /language|text|speech/i.test(domain) ? 'language' : /vision|image/i.test(domain) ? 'vision' : /multi/i.test(domain) ? 'multi' : 'other';
const colors = { language: '#72ddff', vision: '#ffb454', multi: '#b79cff', other: '#71808d' };

function fieldValues(model, field) {
  const raw = String(model[field] || 'Unspecified').replace(/\s+/g,' ').trim();
  if(field !== 'organization') return [...new Set(raw.split(/[,;]/).map(v=>v.trim()).filter(Boolean))];
  // Epoch joins co-authors without spaces; punctuation within names is retained.
  // Preserve ambiguous comma-space groups rather than invent separate institutions.
  const names=[]; let start=0,depth=0;
  for(let i=0;i<raw.length;i++){
    if(raw[i]==='(')depth++;
    if(raw[i]===')')depth=Math.max(0,depth-1);
    const suffix=/^\s*(?:Ltd\.?|Inc\.?|LLC|L\.L\.C\.|Co\.?)(?:\s|,|$)/i.test(raw.slice(i+1));
    if(depth===0&&(raw[i]===';'||(raw[i]===','&&!/\s/.test(raw[i+1]||'')&&!suffix))){names.push(raw.slice(start,i).trim());start=i+1;}
  }
  names.push(raw.slice(start).trim());
  return [...new Set(names.filter(Boolean))];
}

function valuesFor(field, set = $('#dataset').value) {
  const values = D.models.filter(model => model.sets.includes(set)).flatMap(model => fieldValues(model, field)).filter(Boolean);
  if (field === 'organization') {
    const counts = new Map();
    values.forEach(value => counts.set(value, (counts.get(value) || 0) + 1));
    return [...counts].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(row => row[0]);
  }
  return [...new Set(values)].sort((a, b) => a.localeCompare(b));
}

function fillSelect(selector, rows, label, preferred = 'all') {
  const select = $(selector);
  select.innerHTML = `<option value="all">${label}</option>` + rows.map(value => `<option value="${esc(value)}">${esc(value)}</option>`).join('');
  select.value = rows.includes(preferred) ? preferred : 'all';
}

function populateModelFilters(preferred = {}) {
  fillSelect('#domain', valuesFor('domain'), copy().allDomains, preferred.domain || $('#domain').value);
  fillSelect('#organization', valuesFor('organization'), copy().allOrgs, preferred.org || $('#organization').value);
  fillSelect('#country', valuesFor('country'), copy().allCountries, preferred.country || $('#country').value);
  fillSelect('#access-filter', valuesFor('access'), copy().allAccess, preferred.access || $('#access-filter').value);
}

function populateIncidentFilters() {
  const previous = { severity: $('#severity').value, corpus: $('#corpus').value, tier: $('#incident-tier').value, year: $('#incident-year').value };
  fillSelect('#severity', Object.keys(D.incidents.severity).sort(), copy().allSeverities, previous.severity);
  fillSelect('#corpus', Object.keys(D.incidents.corpora).sort(), copy().allCorpora, previous.corpus);
  fillSelect('#incident-tier', Object.keys(D.incidents.evidence_classes || {}).sort(), copy().allTiers, previous.tier);
  const years = D.incidents.years.map(row => String(row.year)).sort((a, b) => b - a);
  fillSelect('#incident-year', years, copy().allIncidentYears, previous.year);
}

function selectedModelRows() {
  const set = $('#dataset').value;
  const year = +$('#year').value;
  const mode = $('#display-mode').value;
  const filters = [
    ['domain', $('#domain').value],
    ['organization', $('#organization').value],
    ['country', $('#country').value],
    ['access', $('#access-filter').value],
  ];
  return D.models.filter(model => {
    if (!model.sets.includes(set)) return false;
    if (mode === 'annual' ? model.year !== year : model.year > year) return false;
    return filters.every(([field, selected]) => selected === 'all' || fieldValues(model, field).includes(selected));
  });
}

function countRows(rows, field) {
  const counts = new Map();
  rows.forEach(row => fieldValues(row, field).forEach(value => counts.set(value, (counts.get(value) || 0) + 1)));
  return [...counts].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

function rank(selector, rows) {
  const max = rows[0]?.count || 1;
  $(selector).innerHTML = rows.slice(0, 9).map(row => `<div><span title="${esc(row.name)}">${esc(row.name)}</span><i><b style="width:${row.count / max * 100}%"></b></i><em>${fmt(row.count)}</em></div>`).join('') || `<p>${copy().noRecords}</p>`;
}

function median(numbers) {
  const values = numbers.filter(Number.isFinite).sort((a, b) => a - b);
  if (!values.length) return null;
  const middle = Math.floor(values.length / 2);
  return values.length % 2 ? values[middle] : (values[middle - 1] + values[middle]) / 2;
}

function pulse() {
  const set = $('#dataset').value;
  const rows = D.models.filter(model => model.sets.includes(set));
  const compute = rows.length ? rows.filter(model => model.compute).length / rows.length * 100 : 0;
  const latest = Math.max(...rows.map(model => model.year));
  $('#year').max = latest;
  if (+$('#year').value > latest) $('#year').value = latest;
  $('#model-total').textContent = fmt(rows.length);
  const reconciliation = D.meta.record_reconciliation;
  $('#model-scope').textContent = set === 'all' && reconciliation
    ? `${fmt(reconciliation.epoch_dated_records_rendered)} dated Epoch records · ${fmt(reconciliation.epoch_records_excluded_missing_or_invalid_date)} undated/invalid excluded`
    : set === 'all' ? copy().scopeAll : copy().scopeSet(set);
  $('#incident-total').textContent = D.incidents.reviewed ? fmt(D.incidents.reviewed.length) : '—';
  $('#compute-coverage').textContent = fmt(compute, 1) + '%';
  $('#latest-year').textContent = latest;
}

function updateSelectionSummary(rows) {
  const year = +$('#year').value;
  const annual = rows.filter(model => model.year === year).length;
  const computeCoverage = rows.length ? rows.filter(model => model.compute).length / rows.length * 100 : 0;
  const medianCompute = median(rows.map(model => model.compute));
  const knownAccess = rows.filter(model => model.access && model.access !== 'Unspecified');
  const openShare = knownAccess.length ? knownAccess.filter(model => /^Open weights/i.test(model.access)).length / knownAccess.length * 100 : null;
  $('#selection-summary').innerHTML = [
    [copy().visible, fmt(rows.length)],
    [copy().dated(year), fmt(annual)],
    [copy().computeCoverage, fmt(computeCoverage, 1) + '%'],
    [copy().openShare + ' · SPECIFIED ACCESS', openShare === null ? 'Unknown' : fmt(openShare, 1) + '%'],
    ['UNSPECIFIED ACCESS', fmt(rows.length-knownAccess.length)],
  ].map(([label, value]) => `<article><small>${label}</small><b>${value}</b></article>`).join('');
  $('#year-reading').innerHTML = copy().reading(fmt(rows.length), fmt(annual), year, medianCompute ? medianCompute.toExponential(2) : '—');
}

function updateModelTable(rows) {
  $('#model-table').innerHTML = rows.slice(0, 200).map(model => `<tr><td>${esc(model.name)}</td><td>${esc(model.date)}</td><td>${esc(model.organization)}</td><td>${esc(model.country)}</td><td>${esc(model.domain)}</td><td>${esc(model.access)}</td><td>${model.compute ? model.compute.toExponential(2) : copy().missing}</td><td>${esc(model.confidence)}</td></tr>`).join('');
}

function updateQuery() {
  const query = new URLSearchParams(location.search);
  const fields = { set: '#dataset', year: '#year', domain: '#domain', org: '#organization', country: '#country', access: '#access-filter', display: '#display-mode' };
  const defaults = { set: 'all', domain: 'all', org: 'all', country: 'all', access: 'all', display: 'cumulative' };
  Object.entries(fields).forEach(([key, selector]) => {
    const value = $(selector).value;
    if (value === defaults[key]) query.delete(key);
    else query.set(key, value);
  });
  const incidentFields = { incident_year: '#incident-year', severity: '#severity', corpus: '#corpus', evidence_class: '#incident-tier' };
  Object.entries(incidentFields).forEach(([key, selector]) => $(selector).value === 'all' ? query.delete(key) : query.set(key, $(selector).value));
  history.replaceState(null, '', location.pathname + (query.toString() ? '?' + query.toString() : '') + location.hash);
}

function galaxy() {
  const canvas = $('#galaxy');
  const rect = canvas.getBoundingClientRect();
  const dpr = devicePixelRatio || 1;
  const width = rect.width, height = rect.height;
  canvas.width = width * dpr; canvas.height = height * dpr;
  const context = canvas.getContext('2d');
  context.scale(dpr, dpr); context.clearRect(0, 0, width, height);
  currentModels = selectedModelRows();
  modelTrends();
  const year = +$('#year').value;
  particles = currentModels.map(model => {
    const value = hash(model.name + model.date);
    const angle = (value % 6283) / 1000;
    const radius = .1 + ((value >>> 8) % 900) / 1000 * .82;
    return { model, x: width / 2 + Math.cos(angle) * radius * width * .45, y: height / 2 + Math.sin(angle) * radius * height * .44, r: Math.max(1.2, Math.min(5, model.compute ? Math.log10(model.compute) - 19 : 1.5)), colour: domainClass(model.domain) };
  });
  const gradient = context.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) * .55);
  gradient.addColorStop(0, 'rgba(48,87,150,.28)'); gradient.addColorStop(.5, 'rgba(20,38,65,.14)'); gradient.addColorStop(1, 'rgba(2,5,8,0)');
  context.fillStyle = gradient; context.fillRect(0, 0, width, height);
  context.strokeStyle = 'rgba(114,221,255,.08)';
  for (let index = 1; index < 5; index++) { context.beginPath(); context.ellipse(width / 2, height / 2, width * .095 * index, height * .09 * index, 0, 0, Math.PI * 2); context.stroke(); }
  particles.forEach(particle => { context.globalAlpha = .7; context.fillStyle = colors[particle.colour]; context.beginPath(); context.arc(particle.x, particle.y, particle.model.compute ? particle.r : 3.5, 0, Math.PI * 2); if(particle.model.compute){context.fill()}else{context.strokeStyle=colors[particle.colour];context.lineWidth=1;context.stroke()} });
  context.globalAlpha = 1;
  $('#year-out').textContent = year;
  updateSelectionSummary(currentModels);
  updateModelTable(currentModels);
  rank('#domains', countRows(currentModels, 'domain'));
  rank('#organisations', countRows(currentModels, 'organization'));
  updateQuery();
}

function inspectGalaxy(event) {
  const rect = $('#galaxy').getBoundingClientRect();
  const point = event.touches ? event.touches[0] : event;
  const x = point.clientX - rect.left, y = point.clientY - rect.top;
  const particle = particles.reduce((best, candidate) => Math.hypot(candidate.x - x, candidate.y - y) < Math.hypot(best.x - x, best.y - y) ? candidate : best, { x: -999, y: -999 });
  if (!particle || Math.hypot(particle.x - x, particle.y - y) > 12) return;
  const model = particle.model;
  $('#model-name').textContent = model.name;
  $('#model-detail').textContent = [model.date, model.organization, model.country, model.domain, model.access, model.parameters ? fmt(model.parameters) + ' ' + copy().parameters : null, model.compute ? model.compute.toExponential(2) + ' ' + copy().training : copy().computeMissing, copy().confidence + ': ' + model.confidence].filter(Boolean).join(' · ');
  $('#model-source').href = model.link || '';
  $('#model-source').hidden = !model.link;
}

function play() {
  const latest = +$('#year').max;
  playing = !playing;
  $('#play').textContent = playing ? tr('PAUSE') : tr('PLAY HISTORY');
  clearInterval(timer);
  if (!playing) return;
  if (+$('#year').value >= latest) $('#year').value = 1950;
  timer = setInterval(() => {
    const year = +$('#year').value + 1;
    if (year > latest) { playing = false; clearInterval(timer); $('#play').textContent = tr('PLAY HISTORY'); return; }
    $('#year').value = year; galaxy();
  }, 90);
}

function incidentChart() {
  const canvas = $('#incident-chart');
  const rect = canvas.getBoundingClientRect();
  const dpr = devicePixelRatio || 1;
  const width = rect.width, height = rect.height;
  canvas.width = width * dpr; canvas.height = height * dpr;
  const context = canvas.getContext('2d'); context.scale(dpr, dpr); context.clearRect(0, 0, width, height);
  const counts = new Map();
  selectedIncidentRows().forEach(row => counts.set(row.year, (counts.get(row.year) || 0) + 1));
  const rows = [...counts].sort((a,b)=>a[0]-b[0]).map(([year,count])=>({year,count}));
  $('#incident-count-table').innerHTML = rows.length ? '<table><caption>Same filters as the record list</caption><thead><tr><th>Year</th><th>Records</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+esc(r.year)+'</td><td>'+fmt(r.count)+'</td></tr>').join('')+'</tbody></table>' : 'No records match the selection.';
  if(!rows.length){context.fillStyle='#b9cbd6';context.font='14px sans-serif';context.fillText(D.incidents.reviewed ? 'No matching records' : 'Load the reviewed subset to see filtered counts',20,40);return;}
  const max = Math.max(...rows.map(row => row.count)), padding = 38, barWidth = (width - padding * 2) / rows.length;
  const selected = $('#incident-year').value;
  context.strokeStyle = '#26313d'; context.fillStyle = '#8b9aa7'; context.font = '12px monospace';
  for (let index = 0; index <= 4; index++) { const y = padding + (height - padding * 2) * index / 4; context.beginPath(); context.moveTo(padding, y); context.lineTo(width - padding, y); context.stroke(); context.fillText(fmt(max * (1 - index / 4)), 4, y + 3); }
  rows.forEach((row, index) => { const barHeight = row.count / max * (height - padding * 2), x = padding + index * barWidth, y = height - padding - barHeight; context.fillStyle = selected === String(row.year) ? '#72ddff' : row.year >= 2023 ? '#ffb454' : '#5873ff'; context.fillRect(x + 1, y, Math.max(2, barWidth - 2), barHeight); if (row.year % 5 === 0) context.fillText(row.year, x, height - 12); });
}

function selectedIncidentRows() {
  const year = $('#incident-year').value, severity = $('#severity').value, corpus = $('#corpus').value, tier = $('#incident-tier').value, query = $('#incident-search').value.toLowerCase().trim();
  return (D.incidents.reviewed || []).filter(row => (year === 'all' || String(row.year) === year) && (severity === 'all' || row.severity === severity) && (corpus === 'all' || row.corpus === corpus) && (tier === 'all' || row.evidence_class === tier) && (!query || row.title.toLowerCase().includes(query) || row.tags?.join(' ').toLowerCase().includes(query)));
}

function incidents() {
  $('#incident-total').textContent = fmt(D.incidents.reviewed?.length || 0);
  $('#evidence-total-scope').textContent = 'Loaded evidence records · overlapping reports may remain';
  incidentFreshness();
  currentIncidents = selectedIncidentRows();
  $('#incident-list').innerHTML = currentIncidents.length ? currentIncidents.slice(0, 80).map(row => `<article><p><b>${esc(row.severity || 'Unspecified')}</b><span>${esc(row.date || row.year)}</span><span>${esc(row.corpus || '')}</span><span>${esc(row.evidence_class || 'Unspecified class')}</span></p><h3>${esc(row.title)}</h3><a href="${safeUrl(row.primary_reference)}" target="_blank" rel="noopener">${copy().primary}</a></article>`).join('') : `<article>${copy().noIncidents}</article>`;
  $('#incident-coverage').textContent = `${copy().coverageLead || D.incidents.coverage_note} ${currentIncidents.length} matching source records; the list displays the first ${Math.min(80,currentIncidents.length)}. CSV exports all matching records. Counts are source records, not deduplicated events.`;
  incidentChart(); updateQuery();
}

function loadIncidentRows() {
  if (D.incidents.reviewed) return Promise.resolve(D.incidents.reviewed);
  if (incidentLoad) return incidentLoad;
  $('#incident-coverage').textContent = `Loading ${fmt(D.incidents.reviewed_count)} upstream-reviewed records…`;
  incidentLoad = fetch(D.incidents.reviewed_path + '?generation=' + encodeURIComponent(D.meta.generated_utc), {cache:'no-store'}).then(response => { if (!response.ok) throw Error(response.status); return response.json(); }).then(document => {
    if (!Array.isArray(document.records)) throw Error('Invalid evidence records');
    if (document.generated_utc !== D.meta.generated_utc) throw Error('Snapshot/subset generation mismatch');
    D.incidents.reviewed = document.records;
    D.incidents.archiveLatest = document.records.map(r=>r.date).filter(Boolean).sort().at(-1);
    return fetch('data/aiid-direct.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('AIID unavailable');return r.json();}).then(direct=>{
      if(!Array.isArray(direct.records)||!direct.records.length)throw Error('Invalid AIID export');
      direct.records.forEach(row=>{row.source_snapshot=direct.snapshot_date;row.source_retrieved=direct.retrieved_utc;row.attribution=direct.source;});
      D.incidents.directMeta = direct;
      const merged=AIIDMerge.merge(document.records,direct);D.incidents.reviewed=merged.records;
      for(const row of direct.records){D.incidents.severity[row.severity]=1;D.incidents.corpora[row.corpus]=1;D.incidents.evidence_classes[row.evidence_class]=1;if(!D.incidents.years.some(y=>y.year===row.year))D.incidents.years.push({year:row.year,count:0});}
      populateIncidentFilters();
      const age=Math.floor((Date.now()-Date.parse(direct.snapshot_date))/86400000);
      $('#aiid-note').textContent='AIID direct export: '+direct.snapshot_date+' · '+direct.records.length+' incident records · '+merged.matched+' matching archive rows replaced by canonical AIID records. '+(age>14?'Export is over 14 days old. ':'')+'Matching uses AIID identifiers; unlinked duplicates across other sources may remain. Dates in the list are event dates, not export dates.';
      incidents();return D.incidents.reviewed;
    }).catch(()=>{$('#aiid-note').textContent='Direct AIID data unavailable. Only the historical archive is shown; recent coverage is incomplete.';D.incidents.reviewed=document.records;incidents();return document.records;});
  }).catch(error => {
    incidentLoad = null;
    D.incidents.reviewed = null;
    const notice = $('#incident-coverage');
    notice.textContent = error.message.includes('generation mismatch')
      ? 'The data were updated while this page was open. Reload to use a matching data set. '
      : 'The evidence records could not be loaded. This is a loading error, not an empty dataset. ';
    const retry = window.document.createElement('button');
    retry.type = 'button'; retry.textContent = 'Reload data';
    retry.onclick = () => window.location.reload();
    notice.append(retry);
    console.error('Evidence records could not be loaded:', error);
    throw error;
  });
  return incidentLoad;
}

function footprint() {
  const values = D.physical_footprint;
  const source=D.meta.sources.find(s=>s.id==='iea-energy-ai');
  const fresh=document.createElement('p');fresh.className='data-freshness';fresh.textContent='Data: 2024 estimate; 2030 and 2035 scenarios · Source vintage: IEA 2025 · Last verified source: '+(source?.last_verified_utc||source?.retrieved_utc||'Not supplied')+' · Coverage: all data centres worldwide, not AI alone.';
  $('#footprint .head').after(fresh);
  $('#energy-2024').textContent = fmt(values.electricity_2024_twh) + ' TWh';
  $('#energy-2030').textContent = fmt(values.electricity_2030_twh) + ' TWh';
  $('#energy-2035').textContent = fmt(values.electricity_2035_twh) + ' TWh';
  $('#footprint-note').textContent = 'IEA Energy and AI (2025): 2024 is estimated; 2030 and 2035 are base-case projections, not observations or statistical confidence bounds. Global data-centre electricity consumption—not AI-only, and not electricity generation.';
}

function initSectionNavigation() {
  const links = $$('.section-nav a');
  const sections = links.map(link => document.querySelector(link.getAttribute('href'))).filter(Boolean);
  const activate = id => links.forEach(link => {
    const active = link.getAttribute('href') === `#${id}`;
    link.classList.toggle('active', active);
    active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current');
  });
  let scheduled = false;
  const update = () => {
    const marker = 130;
    const current = sections.reduce((active,section) => section.getBoundingClientRect().top <= marker ? section : active, sections[0]);
    activate(current.id);
    scheduled = false;
  };
  addEventListener('scroll', () => { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }, {passive:true});
  links.forEach(link => link.addEventListener('click',()=>activate(link.getAttribute('href').slice(1))));
  update();
}

function incidentFreshness() {
  const source=D.meta.sources.find(s=>s.id==='genai-incidents'), direct=D.incidents.directMeta;
  const short=s=>s?String(s).slice(0,10):'Not supplied';
  $('#incident-freshness').textContent='Historical archive · latest recorded date: '+short(D.incidents.archiveLatest)+' · source build: '+short(source?.source_generated)+' · retrieved: '+short(source?.retrieved_utc)+'. '+(direct?'AIID · latest recorded event: '+short(direct.records.map(r=>r.date).sort().at(-1))+' · export: '+short(direct.snapshot_date)+' · checked: '+short(direct.checked_utc||direct.retrieved_utc)+'. ':'AIID dates appear when the records load. ')+'Coverage is incomplete; a latest recorded date is not a guarantee of coverage through that date.';
}
function modelTrends() {
  if(!D) return;
  MRDashboard.render(D,{year:+$('#year').value,set:$('#dataset').value,filters:{domain:$('#domain').value,organization:$('#organization').value,country:$('#country').value,access:$('#access-filter').value}},fieldValues);
}
function evidence() {
  incidentFreshness();

  $('#sources').innerHTML = D.meta.sources.map(source => { const dates=[]; if(source.source_generated)dates.push(`${copy().sourceGenerated}: ${esc(source.source_generated)}`); if(source.retrieved_utc)dates.push(`${copy().retrieved}: ${esc(source.retrieved_utc)}`); if(source.last_verified_utc)dates.push(`${copy().lastVerified}: ${esc(source.last_verified_utc)}`); return `<article><small>${esc(source.id)}</small><h3>${esc(source.title)}</h3><p>${source.records == null ? copy().contextSource : copy().sourceRecords(fmt(source.records))}<br>${copy().license}: ${esc(source.license)}<br>${dates.join('<br>')}<br>SHA-256: ${esc(source.sha256)}</p><a href="${safeUrl(source.url)}" target="_blank" rel="noopener">${copy().original}</a></article>`; }).join('');
}

function csvDownload(filename, rows, fields) {
  const quote = value => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const csv = [fields.map(field => quote(field[0])).join(','), ...rows.map(row => fields.map(field => quote(typeof field[1] === 'function' ? field[1](row) : row[field[1]])).join(','))].join('\r\n');
  const anchor = document.createElement('a'); anchor.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); anchor.download = filename; anchor.click(); setTimeout(() => URL.revokeObjectURL(anchor.href), 1000);
}

function exportModels() {
  csvDownload('machine-room-model-view.csv', currentModels, [['model', 'name'], ['date', 'date'], ['organisation', 'organization'], ['country', 'country'], ['domain', 'domain'], ['access', 'access'], ['parameters', 'parameters'], ['training_compute_flop', 'compute'], ['estimate_confidence', 'confidence'], ['training_cost_2023_usd','cost'], ['training_duration_hours','duration'], ['snapshot_generated_utc',()=>D.meta.generated_utc], ['source', 'link']]);
}
function exportIncidents() {
  csvDownload('machine-room-incident-view.csv', currentIncidents, [['id', 'id'], ['date', 'date'], ['year', 'year'], ['severity', 'severity'], ['corpus', 'corpus'], ['title', 'title'], ['tags', row => row.tags?.join('|')], ['primary_reference', 'primary_reference'], ['evidence_class','evidence_class'], ['review_status',row=>row.quality_tier||'upstream-reviewed; not independently verified here'], ['classification_rule',row=>row.corpus==='AIID direct'?'AIID incident collection; locally labelled reported real-world':'mr-evidence-class-v1'], ['snapshot_generated_utc',row=>row.source_retrieved||D.meta.generated_utc], ['upstream_generated',row=>row.source_snapshot||D.meta.sources.find(s=>s.id==='genai-incidents')?.source_generated||'unknown'], ['license',row=>row.license||'See upstream row-level terms'], ['attribution',row=>row.attribution||'GenAI Incidents Registry; see original references'], ['license_url',row=>row.corpus==='AIID direct'?'https://creativecommons.org/licenses/by-sa/4.0/':''], ['selection_url',()=>location.href]]);
}

function init() {
  const query = new URLSearchParams(location.search);
  if (query.get('set') && ['frontier', 'notable', 'large-scale', 'all'].includes(query.get('set'))) $('#dataset').value = query.get('set');
  populateModelFilters({ domain: query.get('domain'), org: query.get('org'), country: query.get('country'), access: query.get('access') });
  populateIncidentFilters();
  pulse();
  const requestedYear = query.has('year') ? +query.get('year') : +$('#year').max;
  if (Number.isFinite(requestedYear) && requestedYear >= +$('#year').min && requestedYear <= +$('#year').max) $('#year').value = requestedYear;
  if (query.get('display') === 'annual') $('#display-mode').value = 'annual';
  if (query.get('incident_year') && [...$('#incident-year').options].some(option => option.value === query.get('incident_year'))) $('#incident-year').value = query.get('incident_year');
  if (query.get('severity') && [...$('#severity').options].some(option => option.value === query.get('severity'))) $('#severity').value = query.get('severity');
  if (query.get('corpus') && [...$('#corpus').options].some(option => option.value === query.get('corpus'))) $('#corpus').value = query.get('corpus');
  if (query.get('evidence_class') && [...$('#incident-tier').options].some(option => option.value === query.get('evidence_class'))) $('#incident-tier').value = query.get('evidence_class');
  galaxy(); incidentChart(); footprint(); evidence(); initSectionNavigation();
  $('#incident-coverage').textContent = `Detailed records (${fmt(D.incidents.reviewed_count)}) load when this section enters view.`;
  const incidentQuery = ['incident_year','severity','corpus','evidence_class'].some(key => query.has(key));
  if (incidentQuery || location.hash === '#incidents') loadIncidentRows();
  else if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => { if (entries.some(entry => entry.isIntersecting)) { observer.disconnect(); loadIncidentRows(); } }, {rootMargin:'350px'});
    observer.observe($('#incidents'));
  } else loadIncidentRows();
}

$('#trend-group').onchange = modelTrends;
$('#trend-window').onchange = modelTrends;
MRDashboard.changes();
$('#dataset').onchange = () => { const preferred = { domain: $('#domain').value, org: $('#organization').value, country: $('#country').value, access: $('#access-filter').value }; populateModelFilters(preferred); pulse(); galaxy(); };
['#year', '#domain', '#organization', '#country', '#access-filter', '#display-mode'].forEach(selector => $(selector).oninput = galaxy);
$('#play').onclick = play;
$('#galaxy').addEventListener('mousemove', inspectGalaxy);
$('#galaxy').addEventListener('touchstart', inspectGalaxy, { passive: true });
['#incident-year', '#severity', '#corpus', '#incident-tier'].forEach(selector => $(selector).onchange = () => D.incidents.reviewed ? incidents() : loadIncidentRows());
$('#incident-search').oninput = () => D.incidents.reviewed ? incidents() : loadIncidentRows();
$('#copy-view').onclick = () => navigator.clipboard.writeText(location.href).then(() => { $('#copy-view').textContent = tr('COPIED'); setTimeout(() => $('#copy-view').textContent = tr('COPY VIEW'), 1200); });
$('#download').onclick = () => { const anchor = document.createElement('a'); anchor.href = 'data/snapshot-v2.json'; anchor.download = 'machine-room-base-snapshot.json'; anchor.click(); };
$('#model-export').onclick = exportModels;
$('#incident-export').onclick = () => loadIncidentRows().then(exportIncidents);
addEventListener('resize', () => { if (D) { galaxy(); incidentChart(); } });

fetch('data/snapshot-v2.json', {cache:'no-store'}).then(response => { if (!response.ok) throw Error(response.status); return response.json(); }).then(data => { D = data; init(); }).catch(error => { console.error(error); document.body.insertAdjacentHTML('afterbegin', '<div style="padding:15px;background:#641;color:#fff">Evidence snapshot failed to load. Please reload this page to try again.</div>'); });

const providerEscape = value => String(value ?? '').replace(/[&<>"']/g, character => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[character]));
async function initProviderOperations() {
  const kpis = $('#provider-kpis'), bars = $('#provider-pulse-bars'), states = $('#provider-state-list');
  if (!kpis || !bars || !states) return;
  try {
    const [statusResponse, historyResponse] = await Promise.all([
      fetch('/commissions/api/ai-provider-status', {cache:'no-store'}),
      fetch('/commissions/api/ai-provider-history', {cache:'no-store'})
    ]);
    if (!statusResponse.ok || !historyResponse.ok) throw Error(`Provider evidence HTTP ${statusResponse.status}/${historyResponse.status}`);
    const [status, history] = await Promise.all([statusResponse.json(), historyResponse.json()]);
    const counts = status.counts || {}, summary = history.summary || {};
    const observed = (counts.operational || 0) + (counts.degraded || 0) + (counts.outage || 0) + (counts.unknown || 0);
    const currentAlert = (counts.degraded || 0) + (counts.outage || 0);
    kpis.innerHTML = `<article><small>REGISTERED PROVIDERS</small><strong>${status.providers.length}</strong><span>official destinations</span></article><article class="${currentAlert ? 'alert' : ''}"><small>CURRENTLY OBSERVED</small><strong>${observed} / ${status.providers.length}</strong><span>${currentAlert ? `${currentAlert} reporting disruption` : 'no parsed disruption now'}</span></article><article class="${summary.published_incidents ? 'alert' : ''}"><small>PUBLISHED INCIDENTS · 30D</small><strong>${summary.published_incidents ?? '—'}</strong><span>supported histories only</span></article><article><small>MACHINE-READABLE HISTORY</small><strong>${summary.providers_with_machine_history ?? '—'} / ${summary.providers_registered ?? status.providers.length}</strong><span>coverage, not uptime</span></article>`;
    const days = history.days || [], maximum = Math.max(1, ...days.map(day => day.severity_points || 0));
    bars.innerHTML = days.map(day => `<i class="${day.severity_points ? '' : 'clear'}" style="height:${day.severity_points ? Math.max(8, day.severity_points / maximum * 100) : 3}%" title="${providerEscape(day.date)} · ${day.incident_providers} provider(s) with published incident evidence"></i>`).join('');
    bars.setAttribute('aria-label', `${summary.published_incidents || 0} published incidents across supported provider histories from ${history.period_start} to ${history.period_end}. This is not measured uptime.`);
    $('#provider-period').textContent = `${history.period_start} → ${history.period_end} · UTC`;
    const stateNames = {operational:'OPERATIONAL',degraded:'DEGRADED',outage:'OUTAGE',unknown:'LIMITED',unverified:'LINK ONLY',error:'UNAVAILABLE'};
    states.innerHTML = status.providers.map(provider => `<span class="${providerEscape(provider.state)}"><b>${providerEscape(provider.name)}</b><em>${providerEscape(stateNames[provider.state] || provider.state)}</em></span>`).join('');
  } catch (error) {
    console.error(error);
    kpis.innerHTML = '<article class="error"><small>PROVIDER EVIDENCE</small><strong>UNAVAILABLE</strong><span>No service condition inferred</span></article>';
    bars.innerHTML = '<span>Public provider evidence could not be retrieved.</span>';
    states.innerHTML = '<span class="error"><b>SOURCE CONNECTION FAILED</b><em>NO STATUS INFERRED</em></span>';
  }
}
initProviderOperations();
