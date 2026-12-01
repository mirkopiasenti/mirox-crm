'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { Element } = require('./permissions-dom-helper');
const page = fs.readFileSync(require.resolve('../moduli/verifica_contratti.html'), 'utf8');
const stateSetup = page.slice(page.indexOf('const CATEGORIE_IN_ATTESA'), page.indexOf('// UTILITY'));
const navigation = page.slice(page.indexOf('async function apriPraticaRichiesta()'), page.indexOf('async function caricaContratti('));
const loader = page.slice(page.indexOf('async function caricaContratti('), page.indexOf('\nfunction applicaFiltri'));
const renderer = page.slice(page.indexOf('function applicaFiltri('), page.indexOf('\nasync function caricaCategorie('));
const statusEditor = page.slice(page.indexOf('function noteAutomaticheEnergia('), page.indexOf('\nasync function caricaNuovoAllegato('));

test('Verifica Contratti espone la conferma manuale e lascia scollegato il collaudo automatico', () => {
  assert.doesNotMatch(page, /vcAutomatico|MiroxVerificaAuto|verifica-contratti-automatica|gestisci-verifica-automatica/);
  assert.match(page, /onclick="confermaVerifica\([^"]+\)"[^>]*>Conferma verifica<\/button>/);
  assert.match(page, /data-tab="mobile"[^>]*>In Attesa - Mobile /);
});

test('allegati Energia in attesa mostrano la bolletta e omettono il documento di identità', () => {
  const list = { innerHTML: '' };
  const context = vm.createContext({ document: { getElementById: () => list }, CONTRATTI_BUCKET: 'contratti-vendita',
    escapeHtml: value => String(value || ''), fmtDateTime: () => '', categoriaInAttesa: c => c.categoria_snapshot.toLowerCase() });
  vm.runInContext(page.slice(page.indexOf('function renderAllegatiPopup('), page.indexOf('async function gestisciVenditaContratto(')), context);
  const docs = [{ tipo_documento: 'documento_identita', storage_path: 'identity.pdf' },
    { tipo_documento: 'copia_bolletta', storage_path: 'bill.pdf' }];
  context.renderAllegatiPopup({ categoria_snapshot: 'Energia' }, docs, false);
  assert.match(list.innerHTML, /bill\.pdf/);
  assert.doesNotMatch(list.innerHTML, /identity\.pdf/);
  context.renderAllegatiPopup({ categoria_snapshot: 'Energia' }, docs, true);
  assert.match(list.innerHTML, /identity\.pdf/);
  context.renderAllegatiPopup({ categoria_snapshot: 'Mobile' }, docs, false);
  assert.match(list.innerHTML, /identity\.pdf/);
});

function fixture({ failure = false, deferred = false, review = null } = {}) {
  const nodes = { listaDaVerificare: { innerHTML: '' }, listaVerificati: { innerHTML: '' } };
  const counts = {}, calls = []; let release;
  const db = { from(table) {
    assert.equal(table, 'vendita_contratti');
    const call = { table, selection: '', filters: {} }; calls.push(call);
    const q = { select(value) { call.selection = value; return q; }, eq(key, value) { call.filters[key] = value; return q; },
      order() {
        // Production RLS exposes contracts and hides every practice from browser.
        const hiddenByJoin = /pratica:|vendita_pratiche|pratica_id!inner/.test(call.selection) || 'pratica.stato_pratica' in call.filters;
        const response = failure ? { error: new Error('Lettura non riuscita') } : { data: hiddenByJoin ? [] : [{ id: 'example', categoria_snapshot: 'Mobile', stato_controllo: call.filters.stato_controllo, revisione: review, anagrafica: { ragione_sociale: 'Cliente esempio' } }] };
        return deferred ? new Promise(resolve => { release = () => resolve(response); }) : Promise.resolve(response);
      } };
    return q;
  } };
  const context = vm.createContext({ sb: db, document: { getElementById: id => nodes[id] }, window: {},
    console: { log() {}, warn() {}, error() {} }, normalizeImei: value => value || '',
    setCount: (id, n) => { counts[id] = n; }, escapeHtml: value => String(value || ''), fmtDateTime: () => '27/10/2026', getContrattoCluster: () => 'Consumer' });
  vm.runInContext([stateSetup, navigation, loader, renderer].join('\n'), context);
  const state = vm.runInContext('VCState', context);
  return { context, state, nodes, counts, calls, release: () => release() };
}
for (const status of ['da_controllare', 'controllato']) {
  test(`elenco ${status} carica i contratti anche se RLS nasconde tutte le pratiche`, async () => {
    const f = fixture(); await f.context.caricaContratti(status);
    const key = status === 'controllato' ? 'verificati' : 'daVerificare';
    const node = status === 'controllato' ? 'listaVerificati' : 'listaDaVerificare';
    assert.equal(f.state[key].length, 1); assert.ok(f.nodes[node].innerHTML.includes('Cliente esempio'));
    assert.ok(f.nodes[node].innerHTML.includes(status === 'controllato' ? '>Controllato</span>' : '>In attesa</span>'));
    assert.match(f.calls[0].selection, /modalita_pagamento,\s*modalita_pagamento_assicurazione, ricorrenza_assicurazione/);
    assert.equal(f.calls[0].selection.includes('revisione:vendita_stati_verifica_manuale(stato,motivo,versione)'), status === 'da_controllare');
    assert.match(f.nodes[node].innerHTML, /<th>Stato<\/th>/);
    if (status === 'da_controllare') assert.match(f.nodes[node].innerHTML, /class="stato-pill da_controllare">In attesa<\/span>/);
    assert.equal(f.calls.length, 1); assert.equal(f.state.caricamenti[key], 'loaded');
  });
}
test('il filtro Esito seleziona le etichette in attesa e si combina con gli altri filtri', () => {
  const f = fixture();
  const statuses = [
    ['da_controllare', 'In attesa', null],
    ['da_verificare', 'Da verificare', { stato: 'da_verificare' }],
    ['da_confermare', 'Da confermare', { stato: 'da_confermare' }]
  ];
  const dropdown = page.match(/<select id="filterEsitoDaVerificare">([\s\S]*?)<\/select>/)[1];
  assert.match(dropdown, /<option value="">Tutti gli esiti<\/option>/);
  f.state.daVerificare = statuses.map(([id, , revisione]) => ({
    id, revisione, stato_controllo: 'da_controllare', categoria_snapshot: 'Mobile', anagrafica: { ragione_sociale: 'Cliente ' + id }
  }));
  f.state.daVerificare.push({ id: 'storico', stato_controllo: 'da_controllare', categoria_snapshot: 'Fisso' });
  f.state.verificati = [{ id: 'controllato', stato_controllo: 'controllato' }];
  f.state.caricamenti.daVerificare = 'loaded';
  let change;
  f.nodes.filterEsitoDaVerificare = { addEventListener(event, callback) {
    assert.equal(event, 'change');
    change = callback;
  } };
  vm.runInContext(page.match(/document\.getElementById\('filterEsitoDaVerificare'\)\.addEventListener\([\s\S]*?\n}\);/)[0], f.context);
  const select = value => change({ target: { value } });
  const visibleIds = () => [...f.nodes.listaDaVerificare.innerHTML.matchAll(/apriDettaglioContratto\('([^']+)'/g)].map(match => match[1]);
  for (const [id, label] of statuses) {
    const visibility = id === 'da_verificare' ? '' : ' data-vc-ordinary';
    assert.ok(dropdown.includes(`<option value="${id}"${visibility}>${label}</option>`));
    select(id);
    assert.deepEqual(visibleIds(), [id]);
    assert.ok(f.nodes.listaDaVerificare.innerHTML.includes(`>${label}</span>`));
    assert.equal(f.counts['cntInAttesa-mobile'], 3);
    assert.equal(f.counts['cntInAttesa-fisso'], 1);
  }
  assert.equal(f.context.applicaFiltri(f.state.verificati, 'verificati').length, 1);
  f.state.searchDaVerificare = 'assente';
  select('da_confermare');
  assert.match(f.nodes.listaDaVerificare.innerHTML, /Nessun contratto/);
  f.state.searchDaVerificare = '';
  select('da_controllare');
  assert.deepEqual(visibleIds(), ['da_controllare']);
  select('');
  assert.equal(visibleIds().length, 3);
});
test('le quattro schede In Attesa e Verificati hanno liste distinte e il deep-link segue lo stato', async () => {
  const f = fixture();
  const categories = [
    ['mobile', 'Mobile', ' Mobile '], ['fisso', 'Fisso', 'Fisso'],
    ['cb', 'CB', 'Customer Base'], ['energia', 'Energia', null]
  ];
  assert.doesNotMatch(page, /data-tab="(?:assicurazioni|allarme)"/);
  f.state.categorie = [{ id: 'catalogo-energia', nome: 'Energia' }];
  f.state.daVerificare = categories.map(([id, , categoria_snapshot]) => ({
    id, categoria_snapshot, categoria_id: id === 'energia' ? 'catalogo-energia' : null, stato_controllo: 'da_controllare'
  }));
  f.state.verificati = ['Assicurazioni', 'Allarmi'].map(categoria_snapshot => ({
    id: categoria_snapshot, categoria_snapshot, stato_controllo: 'controllato'
  }));
  f.state.caricamenti.daVerificare = f.state.caricamenti.verificati = 'loaded';
  f.nodes['tab-da-verificare'] = new Element();
  f.nodes['tab-verificati'] = new Element();
  f.nodes.vcCsvEnergia = new Element();
  f.nodes.filterEsitoDaVerificare = { value: '', querySelectorAll: () => [] };
  const buttons = Object.fromEntries([...categories.map(([id]) => id), 'verificati'].map(id => [id, new Element('button')]));
  f.context.document.querySelectorAll = () => Object.values(buttons);
  f.context.document.querySelector = selector => buttons[selector.match(/data-tab="([^"]+)"/)[1]];
  for (const [id, label] of categories) {
    assert.ok(page.includes(`switchTabVC('${id}', this)">In Attesa - ${label} <span id="cntInAttesa-${id}"`));
    f.context.switchTabVC(id, buttons[id]);
    const ids = [...f.nodes.listaDaVerificare.innerHTML.matchAll(/apriDettaglioContratto\('([^']+)'/g)].map(match => match[1]);
    assert.deepEqual(ids, [id]);
    assert.equal(f.counts['cntInAttesa-' + id], 1);
    assert.equal(buttons[id].getAttribute('aria-pressed'), 'true');
  }
  f.context.getContrattoIdRichiesto = () => 'energia';
  f.context.apriDettaglioContratto = async (id, stateKey) => {
    assert.equal(id, 'energia');
    assert.equal(stateKey, 'daVerificare');
    assert.equal(buttons.energia.getAttribute('aria-pressed'), 'true');
  };
  await f.context.apriPraticaRichiesta();
  assert.equal(f.nodes.vcCsvEnergia.hidden, false);
  f.context.getContrattoIdRichiesto = () => 'Allarmi';
  f.context.apriDettaglioContratto = async (id, stateKey) => {
    assert.equal(id, 'Allarmi');
    assert.equal(stateKey, 'verificati');
    assert.equal(buttons.verificati.getAttribute('aria-pressed'), 'true');
  };
  await f.context.apriPraticaRichiesta();
  f.context.renderListaContratti('verificati');
  assert.equal(buttons.energia.getAttribute('aria-pressed'), 'false');
  assert.equal(f.nodes['tab-da-verificare'].classList.contains('active'), false);
  assert.equal(f.nodes['tab-verificati'].classList.contains('active'), true);
  assert.match(f.nodes.listaVerificati.innerHTML, /apriDettaglioContratto\('Assicurazioni', 'verificati'\)/);
  assert.match(f.nodes.listaVerificati.innerHTML, /apriDettaglioContratto\('Allarmi', 'verificati'\)/);
});

test('il dettaglio dei Verificati mostra il pagamento salvato e la ricorrenza delle sole Assicurazioni', () => {
  const source = page.slice(page.indexOf('function apriPopupDettaglio('), page.indexOf('  const titolo = `Contratto'));
  const context = vm.createContext({
    window: { MiroxPda: require('../js/vendita-pda-core'), MiroxFisso: require('../js/fisso-core'),
      MiroxSegnalazioneMobileCore: { isSupported: () => false } },
    getContrattoCluster: () => '', renderCodiciCliente: () => '', toLocalDatetimeInput: () => '',
    fmtDateTime: () => '', bottoneEliminaContrattoHtml: () => '', escapeHtml: value => String(value ?? '')
  });
  vm.runInContext(source + 'return { bodyHtml, footerHtml }; }', context);
  const options = { categorie: [{ id: 'alarm', nome: 'Allarmi' }], offerte: [], opzioni: [], reload: [], profili: [], isReadOnly: true };
  const insurance = context.apriPopupDettaglio({ categoria_snapshot: 'Assicurazioni', modalita_pagamento_assicurazione: 'Carta di Debito',
    ricorrenza_assicurazione: 'Annuale' }, options);
  assert.match(insurance.bodyHtml, /Modalità pagamento<\/label><div class="field-readonly-value">Carta di Debito/);
  assert.match(insurance.bodyHtml, /Ricorrenza pagamento<\/label><div class="field-readonly-value">Annuale/);
  assert.doesNotMatch(insurance.footerHtml, /Rimetti in verifica/);
  for (const modalita_pagamento of ['Finanziamento', 'Anticipo', null]) {
    const alarm = context.apriPopupDettaglio({ categoria_id: 'alarm', modalita_pagamento }, options);
    assert.ok(alarm.bodyHtml.includes(`Modalità pagamento</label><div class="field-readonly-value">${modalita_pagamento ?? '—'}</div>`));
    assert.doesNotMatch(alarm.bodyHtml, /Ricorrenza pagamento/);
    assert.doesNotMatch(alarm.footerHtml, /Rimetti in verifica/);
  }
});
test('Energia proietta gli stati CSV e li filtra anche sulle pratiche preesistenti', () => {
  const f = fixture();
  const waiting = { id: 'pendente', categoria_snapshot: 'Energia', stato_controllo: 'da_controllare', revisione: { stato: 'da_confermare' } };
  const ready = { ...waiting, id: 'pronto', riscontro_energia: { stato: 'in_attesa_verifica' } };
  assert.equal(f.context.statoVisibileContratto(waiting), 'in_attesa_csv');
  assert.equal(f.context.statoVisibileContratto(ready), 'in_attesa_verifica');
  assert.equal(f.context.statoVisibileContratto({ ...ready, stato_controllo: 'controllato' }), 'controllato');
  assert.equal(f.context.statoVisibileContratto({ ...ready, categoria_snapshot: 'Fisso' }), 'da_confermare');
  f.state.filtroEsitoDaVerificare = 'in_attesa_csv';
  assert.equal(f.context.applicaFiltri([waiting, ready], 'daVerificare')[0].id, waiting.id);
  assert.equal(f.context.applicaFiltri([waiting, ready], 'daVerificare').length, 1);
});

test('Energia conferma con riscontro manuale o CSV e rispetta la richiesta di un nuovo CSV', async () => {
  const { context } = fixture();
  const source = page.slice(page.indexOf('async function confermaVerifica('), page.indexOf('window.confermaVerifica ='));
  vm.runInContext(source, context);
  const contract = { id: 'energia', categoria_snapshot: 'Energia', stato_controllo: 'da_controllare',
    pod_pdr: '00123456789012', numero_contratto_energia: '0023', updated_at: 'versione' };
  const calls = [], alerts = [];
  let confirmations = 0;
  Object.assign(context, {
    leggiPayloadDalPopup: () => ({ ana: {}, contratto: { pod_pdr: contract.pod_pdr,
      numero_contratto_energia: contract.numero_contratto_energia }, isEnergia: true }),
    gestisciVenditaContratto: async payload => { calls.push(payload); },
    setTimeout() {}
  });
  context.document.querySelector = () => null;
  context.window.__currentVerificaContratto = contract;
  context.window.MiroxUI = {
    alert: async message => { alerts.push(message); },
    confirm: async () => { confirmations++; return true; },
    loading: { show: () => ({ success() {}, error: assert.fail }) }
  };
  for (const [manual, csv, allowed] of [
    ['da_verificare', 'in_attesa_verifica', true],
    [null, 'in_attesa_verifica', true],
    ['in_attesa_csv', 'in_attesa_verifica', false],
    ['in_attesa_verifica', 'errore_csv', true],
    ['in_attesa_verifica', 'in_attesa_csv', true],
    ['in_attesa_verifica', null, true],
    ['da_verificare', 'in_attesa_csv', false],
    ['da_verificare', null, false]
  ]) {
    contract.revisione = manual && { stato: manual };
    contract.riscontro_energia = csv && { stato: csv };
    assert.equal(context.energiaProntaPerConferma(contract), allowed);
    await context.confermaVerifica(contract.id);
    assert.equal(contract.revisione?.stato ?? null, manual);
  }
  contract.revisione = { stato: 'in_attesa_verifica' };
  assert.equal(context.energiaProntaPerConferma({ ...contract, numero_contratto_energia: null }), false);
  assert.equal(context.energiaProntaPerConferma({ ...contract, pod_pdr: '  ' }), false);
  context.leggiPayloadDalPopup = () => ({ ana: {}, contratto: { pod_pdr: contract.pod_pdr,
    numero_contratto_energia: '0024' }, isEnergia: true });
  await context.confermaVerifica(contract.id);
  assert.match(alerts.at(-1), /Salva il POD\/PDR e il numero/);
  assert.equal(confirmations, 5);
  assert.equal(alerts.length, 4);
  assert.ok(calls.every(call => call.action === 'update' && call.mode === 'verify'
    && call.contratto_id === contract.id && call.expected_updated_at === contract.updated_at));
  assert.equal(calls.length, 5);
});

test('la scheda Energia rende visibili la coda e i riscontri incerti', () => {
  const f = fixture();
  const waiting = { categoria_snapshot: 'Energia', stato_controllo: 'da_controllare' };
  f.state.daVerificare = [
    { ...waiting, id: 'coda' },
    { ...waiting, id: 'errore', riscontro_energia: { stato: 'errore_csv', nota_csv: 'Data Firma non coincidente' } },
    { ...waiting, id: 'incerto', revisione: { stato: 'da_verificare', motivo: 'Controllare intestatario' },
      riscontro_energia: { stato: 'errore_csv', nota_csv: 'Vecchia nota CSV' } },
    { ...waiting, id: 'pronto', riscontro_energia: { stato: 'in_attesa_verifica' } }
  ];
  f.state.tabInAttesa = 'energia';
  f.state.caricamenti.daVerificare = 'loaded';
  f.nodes.vcEnergiaAvanzamento = { textContent: '' };
  f.context.renderListaContratti('daVerificare');
  assert.equal(f.nodes.vcEnergiaAvanzamento.textContent, '1 in attesa CSV · 1 errori CSV · 1 da verificare · 1 in attesa di verifica');
  assert.match(page, /<option value="errore_csv" data-vc-energy hidden disabled>ERRORE CSV/);
  assert.match(f.nodes.listaDaVerificare.innerHTML, /ERRORE CSV/);
  assert.match(f.nodes.listaDaVerificare.innerHTML, /DA VERIFICARE/);
  assert.doesNotMatch(f.nodes.listaDaVerificare.innerHTML, /POD\/PDR da riscontrare/);
  assert.match(f.nodes.listaDaVerificare.innerHTML, /leggiMotivoVerifica\('errore'\)/);
  assert.match(f.nodes.listaDaVerificare.innerHTML, /leggiMotivoVerifica\('incerto'\)/);
  f.state.filtroEsitoDaVerificare = 'da_verificare';
  f.context.renderListaContratti('daVerificare');
  assert.match(f.nodes.listaDaVerificare.innerHTML, /Dettagli/);
  assert.doesNotMatch(f.nodes.listaDaVerificare.innerHTML, /IN ATTESA CSV|IN ATTESA VERIFICA|ERRORE CSV/);
  f.state.filtroEsitoDaVerificare = 'errore_csv';
  f.context.renderListaContratti('daVerificare');
  assert.match(f.nodes.listaDaVerificare.innerHTML, /ERRORE CSV/);
  assert.doesNotMatch(f.nodes.listaDaVerificare.innerHTML, /DA VERIFICARE/);

  const popups = [];
  f.context.escapeHtml = value => String(value || '').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  f.context.window.MiroxUI = { _build(options) {
    popups.push(options);
    return { modal: { setAttribute() {} }, foot: { querySelector: () => ({ addEventListener() {}, focus() {} }) } };
  } };
  f.state.daVerificare[1].riscontro_energia.nota_csv = '<scarto> Data Firma non coincidente';
  vm.runInContext(statusEditor, f.context);
  for (const id of ['errore', 'incerto', 'pronto']) f.context.leggiMotivoVerifica(id);
  assert.deepEqual(popups.map(popup => popup.title), ['Motivazione di Errore CSV', 'Motivazione di Da verificare']);
  assert.match(popups[0].bodyHtml, /&lt;scarto&gt; Data Firma non coincidente/);
  assert.match(popups[1].bodyHtml, /Controllare intestatario/);
  assert.doesNotMatch(popups[1].bodyHtml, /Vecchia nota CSV/);
});
for (const energy of [false, true]) test(`il popup ${energy ? 'Energia' : 'Mobile'} richiede una nota e aggiorna l’esito solo dopo Salva`, async () => {
  const f = fixture();
  await f.context.caricaContratti('da_controllare');
  const contract = f.state.daVerificare[0];
  if (energy) {
    contract.categoria_snapshot = 'Energia';
    contract.pod_pdr = '00123456789012';
    contract.numero_contratto_energia = '0023';
    contract.riscontro_energia = { stato: 'errore_csv', nota_csv: 'Il POD/PDR inserito non è presente nel CSV WindTre caricato.' };
    f.state.tabInAttesa = 'energia';
  }
  const control = () => {
    const node = new Element();
    node.focus = () => {};
    return node;
  };
  const toggle = control(), current = control(), confirm = control();
  let popup, builds = 0;
  const controls = Object.fromEntries([
    '#vc_nuovo_stato', '[data-vc-motivo]', '#vc_motivo_stato', '[data-vc-stato-errore]',
    '[data-vc-salva]', '[data-vc-annulla]'
  ].map(key => [key, control()]));
  f.context.window.MiroxUI = { _build(options) {
    builds++;
    popup = { options, closed: false, modal: { setAttribute() {}, style: {} },
      body: { querySelector: key => controls[key], style: {} }, foot: { querySelector: key => controls[key] },
      close() { if (options.canClose()) { this.closed = true; options.onClose(); } }
    };
    return popup;
  } };
  vm.runInContext(statusEditor, f.context);
  f.context.collegaCambioStato({ querySelector: key => key === '[data-vc-cambia-stato]' ? toggle : current }, contract, confirm);
  await toggle.emit('click');
  assert.equal(builds, 1);
  assert.equal(toggle.disabled, true);
  const select = controls['#vc_nuovo_stato'], note = controls['#vc_motivo_stato'];
  const save = controls['[data-vc-salva]'], error = controls['[data-vc-stato-errore]'];
  if (energy) {
    assert.match(popup.options.bodyHtml, /IN ATTESA CSV[\s\S]*IN ATTESA VERIFICA[\s\S]*DA VERIFICARE/);
    assert.equal(note.value, '');
    assert.equal(select.value, '');
    assert.match(popup.options.bodyHtml, /Nota CSV[\s\S]*Il POD\/PDR inserito non è presente/);
    assert.doesNotMatch(popup.options.bodyHtml, /<option value="errore_csv"/);
    assert.doesNotMatch(popup.options.bodyHtml, /da_confermare/);
  }
  let calls = 0, finish;
  f.context.gestisciVenditaContratto = payload => {
    calls++;
    assert.equal(payload.motivo, 'Documento da integrare');
    assert.equal(payload.versione_revisione_attesa, null);
    assert.equal(payload.stato_atteso, null);
    return new Promise(resolve => { finish = resolve; });
  };
  await save.emit('click');
  assert.match(error.textContent, /Seleziona/);
  select.value = 'da_verificare'; await select.emit('change');
  assert.equal(controls['[data-vc-motivo]'].hidden, false);
  assert.equal(note.required, true);
  note.value = '  	  ';
  await save.emit('click');
  assert.match(error.textContent, /motivazione/);
  assert.equal(calls, 0);
  note.value = 'Documento da integrare';
  const pending = save.emit('click');
  await save.emit('click');
  popup.close();
  assert.equal(calls, 1);
  assert.equal(popup.closed, false);
  assert.equal(contract.revisione, null);
  finish({ stato: 'da_verificare', motivo: note.value, versione: 1 });
  await pending;
  assert.equal(contract.revisione.motivo, note.value);
  assert.equal(popup.closed, true);
  assert.match(f.nodes.listaDaVerificare.innerHTML, /leggiMotivoVerifica/);
  assert.equal(contract.stato_controllo, 'da_controllare');
  if (energy) assert.equal(confirm.disabled, true);

  await toggle.emit('click');
  const nextState = energy ? 'in_attesa_verifica' : 'da_confermare';
  select.value = nextState; await select.emit('change');
  assert.equal(controls['[data-vc-motivo]'].hidden, true);
  assert.equal(note.required, false);
  f.context.gestisciVenditaContratto = async payload => {
    assert.equal(payload.motivo, null);
    assert.equal(payload.versione_revisione_attesa, 1);
    throw new Error('Riapri il dettaglio.');
  };
  await save.emit('click');
  assert.equal(error.textContent, 'Riapri il dettaglio.');
  assert.equal(note.value, 'Documento da integrare');
  assert.equal(contract.revisione.stato, 'da_verificare');
  assert.equal(popup.closed, false);
  f.context.gestisciVenditaContratto = async () => ({ stato: nextState, motivo: null, versione: 2 });
  await save.emit('click');
  assert.equal(popup.closed, true);
  assert.equal(toggle.disabled, false);
  assert.match(current.innerHTML, energy ? /IN ATTESA VERIFICA/ : /Da confermare/);
  if (energy) assert.equal(confirm.disabled, false);
  assert.doesNotMatch(f.nodes.listaDaVerificare.innerHTML, /leggiMotivoVerifica/);
});
test('l’API limita lo stato operativo e tratta i conflitti come 409', async () => {
  const { setManualReviewStatus } = require('../netlify/functions/gestisci-vendita-contratto')._test;
  const id = '11111111-1111-4111-8111-111111111111';
  const auth = { user: { id } };
  const body = { contratto_id: id, stato: 'da_verificare', stato_atteso: null, expected_updated_at: '2026-11-10T09:00:00Z', motivo: 'Documento da integrare', versione_revisione_attesa: null };
  let calls = 0;
  const supabase = { async rpc(name, params) {
    calls++;
    assert.equal(name, 'vendita_imposta_stato_verifica_manuale');
    assert.deepEqual(params, { p_contratto_id: id, p_stato: body.stato, p_stato_atteso: null,
      p_versione_attesa: body.expected_updated_at, p_autore: id, p_motivo: body.motivo, p_versione_revisione_attesa: null });
    return { data: { stato: body.stato, motivo: body.motivo, versione: 1 } };
  } };
  assert.equal((await setManualReviewStatus({ supabase, auth, body: { ...body, stato: 'controllato' } })).statusCode, 400);
  for (const patch of [{ motivo: '' }, { motivo: '  \n  ' }, { motivo: 'a'.repeat(2001) }, { motivo: {} }, { versione_revisione_attesa: -1 }]) {
    assert.equal((await setManualReviewStatus({ supabase, auth, body: { ...body, ...patch } })).statusCode, 400);
  }
  assert.equal(calls, 0);
  assert.equal((await setManualReviewStatus({ supabase, auth, body: { ...body, versione_revisione_attesa: undefined } })).statusCode, 409);
  assert.equal(JSON.parse((await setManualReviewStatus({ supabase, auth, body })).body).stato, body.stato);
  supabase.rpc = async () => ({ error: { code: '40001', message: 'Riapri il dettaglio.' } });
  assert.equal((await setManualReviewStatus({ supabase, auth, body })).statusCode, 409);
});
test('il rendering conserva un errore di caricamento invece di mostrare lista vuota', async () => {
  const f = fixture({ failure: true }); await f.context.caricaContratti('da_controllare');
  const error = f.nodes.listaDaVerificare.innerHTML;
  f.context.renderListaContratti('daVerificare');
  assert.equal(f.nodes.listaDaVerificare.innerHTML, error); assert.ok(error.includes('Errore caricamento'));
});
test('il rendering conserva una lettura ancora pendente', async () => {
  const f = fixture({ deferred: true }); const pending = f.context.caricaContratti('controllato');
  const loading = f.nodes.listaVerificati.innerHTML;
  f.context.renderListaContratti('verificati'); assert.equal(f.nodes.listaVerificati.innerHTML, loading);
  f.release(); await pending;
  assert.ok(f.nodes.listaVerificati.innerHTML.includes('Cliente esempio'));
});
