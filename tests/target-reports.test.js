'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const core=require('../js/dashboard-report-core');
const reports=require('../netlify/functions/_lib/target-reports');
const telegram=require('../netlify/functions/_lib/target-telegram');
const dialogue=require('../netlify/functions/_lib/target-dialogue');
const queue=require('../netlify/functions/_lib/target-queue');
const webhook=require('../netlify/functions/target-telegram-webhook');
const worker=require('../netlify/functions/target-worker-background');
const cron=require('../netlify/functions/cron-target-reports');
const NOW=new Date('2026-10-05T17:45:00Z');
const fastPause=async()=>{};
const ENV={TARGET_ENABLED:'true',MIROX_DEPLOY_ENV:'production',BRANCH:'main',CONTEXT:'production',TELEGRAM_TARGET_BOT_TOKEN:'synthetic-token',TELEGRAM_TARGET_OWNER_CHAT_ID:'123',TELEGRAM_TARGET_WEBHOOK_SECRET:'a'.repeat(40),TARGET_WORKER_SECRET:'b'.repeat(40),OPENAI_TARGET_API_KEY:'synthetic-target-openai',OPENAI_API_KEY:'synthetic-guardian-openai'};
function env(fn) {return async()=>{const saved={...process.env};Object.assign(process.env,ENV);try{await fn();}finally{for(const k of Object.keys(process.env)) if(!(k in saved)) delete process.env[k];Object.assign(process.env,saved);}};}
function fakeDb(initial={}) {
  const tables=structuredClone(initial),log=[];let nextId=0;
  const db={tables,log,fail:null,from(table){
    tables[table]||=[];
    let action='read',fields='',values,filters=[],orders=[],range=null,limit=null,single=false;
    const q={select(f){fields=f;return q;},eq(k,v){filters.push(r=>r[k]===v);return q;},is(k,v){filters.push(r=>v===null?r[k]==null:r[k]===v);return q;},not(k,op,v){assert.equal(op,'is');assert.equal(v,null);filters.push(r=>r[k]!=null);return q;},in(k,v){filters.push(r=>v.includes(r[k]));return q;},gte(k,v){filters.push(r=>r[k]>=v);return q;},lte(k,v){filters.push(r=>r[k]<=v);return q;},lt(k,v){filters.push(r=>r[k]<v);return q;},or(text){const [a,b]=text.split(',');const key=a.split('.')[0],date=b.split('.lt.')[1];filters.push(r=>r[key]==null||r[key]<date);return q;},order(k,opts={}){orders.push([k,opts.ascending!==false]);return q;},range(a,b){range=[a,b];return q;},limit(n){limit=n;return q;},maybeSingle(){single=true;return q;},single(){single=true;return q;},insert(v){action='insert';values=v;return q;},upsert(v){action='upsert';values=v;return q;},update(v){action='update';values=v;return q;},delete(){action='delete';return q;},async then(resolve,reject){
      try {
        if(db.beforeQuery) await db.beforeQuery({table,action,fields,values});
        log.push({table,action,fields,values});
        if(db.fail?.({table,action,fields,values})) return Promise.resolve({data:null,error:{code:'synthetic_error'}}).then(resolve,reject);
        let rows=tables[table].filter(r=>filters.every(f=>f(r)));
        if(action==='insert') {
          if(values.dedupe_key!==undefined&&tables[table].some(r=>r.dedupe_key===values.dedupe_key)) return Promise.resolve({data:null,error:{code:'23505'}}).then(resolve,reject);
          const r={id:String(++nextId),stato:'in_coda',messaggi:[],inviati:0,in_flight:false,tentativi:0,next_attempt_at:'2020-01-01T00:00:00Z',created_at:new Date().toISOString(),...values};tables[table].push(r);rows=[r];
        } else if(action==='upsert') {
          const existing=tables[table].find(r=>r.chat_id===values.chat_id);
          if(!existing) tables[table].push({conversazione:[],lease_until:null,updated_at:new Date().toISOString(),...values});rows=[];
        } else if(action==='update') rows.forEach(r=>Object.assign(r,values));
        else if(action==='delete') tables[table]=tables[table].filter(r=>!rows.includes(r));
        rows.sort((a,b)=>{for(const [k,asc] of orders) {if(a[k]<b[k]) return asc?-1:1;if(a[k]>b[k]) return asc?1:-1;}return 0;});
        if(range) rows=rows.slice(range[0],range[1]+1);if(limit!==null) rows=rows.slice(0,limit);
        const data=single?(rows[0]||null):rows;
        return Promise.resolve({data:structuredClone(data),error:null}).then(resolve,reject);
      } catch(e){return Promise.reject(e).then(resolve,reject);}
    }};return q;
  }};return db;
}
function contract(id,cat,extra={}) {return {id,operatore_id:'op',categoria_snapshot:cat,data_contratto:'2026-10-05T12:00:00Z',codice_rivenditore:core.LEGNAGO,stato_inserimento:'nuovo',cluster_cliente:'Consumer',punteggio_gara_totale:1,punteggio_extra_gara_totale:2,...extra};}
function fixture() {
  return {vendita_contratti:[contract('a','Mobile'),contract('b','Mobile',{codice_rivenditore:'9000822241'}),contract('c','Mobile',{stato_inserimento:'reinserimento'}),contract('d','Fisso'),contract('e','Fisso',{data_contratto:'2026-09-05T12:00:00Z'}),contract('f','Energia'),contract('g','Allarmi'),contract('h','Assicurazioni',{punteggio_gara_totale:3})],
    profili:[{id:'op',nome:'MIRKO',attivo:true,in_gara:true},{id:'alias',nome:'Vecchio',attivo:true,alias_di:'op'}],
    dashboard_righe_giornaliera:[{id:1,nome:'Mobili',ordine:1,attiva:true,regola:{categoria:'Mobile'}},{id:2,nome:'Nessuna',ordine:2,attiva:true,regola:{categoria:'Nessuna'}}],
    gara_metriche:['Mobile','Fisso','Energia','Allarmi','Assicurazioni'].map((cat,i)=>({id:i+1,nome:cat,ordine:i,attiva:true,tabella:'avanzamento_standard',regola:{categoria:cat}})).concat([{id:6,nome:'EXTRA GARA P.IVA',ordine:1,attiva:true,tabella:'avanzamento_extra_piva',regola:{cluster:'Business'}}]),
    gara_obiettivi_mensili:[{id:1,anno:2026,mese:10,metrica_id:1,operatore_id:null,obiettivo:26}],
    post_vendita_controllo_fissi:[{id:'pv1',contratto_id:'d',stato:'In Attivazione',tecnologia:'FTTH'},{id:'pv2',contratto_id:'e',stato:'Attivo',tecnologia:'FTTC',data_attivazione:'2026-10-05'}],
    post_vendita_controllo_lg:[{id:'lg',contratto_id:'f',stato:'Rifiutato'}],post_vendita_controllo_allarmi:[{id:'all',contratto_id:'g',stato:'OK'}],
    chiamate:[{id:'c1',operatore_id:'op',esito:'non_risposto',data_ora:'2026-10-05T08:00:00.000Z'},{id:'c2',operatore_id:'alias',esito:'ricontattare',data_ora:'2026-10-05T09:00:00.000Z'}],
    call_center_lead_outbound_chiamate:[{id:'o1',operatore_id:'op',esito:'non_interessato',data_ora:'2026-10-05T10:00:00.000Z'}],
    appuntamenti:[{id:'ap1',fissato_da_operatore_id:'op',created_at:'2026-10-05T09:00:00.000Z',data_ora:'2026-10-15T09:00:00Z',originato_da_id:null,chiamata_outbound_id:null},{id:'ap2',fissato_da_operatore_id:'op',created_at:'2026-10-05T10:00:00.000Z',originato_da_id:'ap-old',chiamata_outbound_id:'o1'}]};
}
test('calendario italiano: 19:45, sabato, domenica, Pasquetta e cambi ora',()=> {
  assert.equal(reports.due(new Date('2026-10-05T17:44:59Z')),false);
  assert.equal(reports.due(NOW),true);
  assert.equal(reports.due(new Date('2026-12-07T18:45:00Z')),true);
  assert.equal(reports.due(new Date('2026-12-08T18:45:00Z')),false);
  assert.equal(reports.due(new Date('2026-10-10T17:45:00Z')),true);
  assert.equal(reports.due(new Date('2026-10-11T17:45:00Z')),false);
  assert.equal(core.isWorkday('2026-04-06'),false);
  assert.equal(core.isWorkday('2027-03-29'),false);
  assert.equal((Date.parse(reports.romeMidnight('2026-03-30'))-Date.parse(reports.romeMidnight('2026-03-29')))/3600000,23);
  assert.equal((Date.parse(reports.romeMidnight('2026-10-26'))-Date.parse(reports.romeMidnight('2026-10-25')))/3600000,25);
});
test('andamento: soglia esatta, arrotondamento, raggiunto e obiettivo assente',()=> {
  assert.deepEqual(core.workingDays(2026,10,'2026-10-05'),{total:27,elapsed:4});
  assert.equal(core.progress(4,27,2026,10,'2026-10-05').andamento,'IN LINEA');
  assert.equal(core.progress(2.8,27,2026,10,'2026-10-05').eccedenza,-2);
  assert.equal(core.progress(5.2,27,2026,10,'2026-10-05').eccedenza,2);
  assert.equal(core.progress(27,27,2026,10,'2026-10-05').eccedenza,null);
  assert.equal(core.progress(2,0,2026,10,'2026-10-05').andamento,'OBIETTIVO NON CONFIGURATO');
});
test('report completi: Legnago, zero omessi, FTTC fuori mese contratto, stati, punteggi, alias e fissati',async()=> {
  const db=fakeDb(fixture()),p=await reports.buildReports(db,'2026-10-05',NOW);
  assert.equal(p.vendite.totale,1);assert.equal(p.vendite.categorie.length,1);
  assert.equal(p.mensile.find(r=>r.nome==='Fisso').punteggio,2);
  assert.equal(p.mensile.find(r=>r.nome==='Energia').punteggio,0);
  assert.equal(p.mensile.find(r=>r.nome==='Assicurazioni').punteggio,3);
  assert.deepEqual(p.chiamate.totale,{fatte:3,risposte:2,non_risposte:1,fissati:1,spostamenti:1});
  assert.equal(p.chiamate.operatori.length,1);
  assert.equal(p.chiamate.canali[1].totale.fissati,0);
  assert.equal(reports.formatReports(p).length,3);
  assert.doesNotMatch(JSON.stringify(p),/anagrafica_id|imei|cf_piva|voice_id/);
  assert.ok(db.log.every(q=>q.action==='read'));
});
const FRANCESCA='0284cf55-d97a-4709-9ece-d3f4894b80a7';
const VINCENZO='c8c45da2-0cda-41eb-86cc-0272b8baa200';
const teamMetric={id:777,nome:'PARTITA IVA',attiva:true,ordine:60,tabella:'gara_individuale',
  tipo_conteggio:'individuale',tipo_compenso:'squadra',regola:{cluster:'Business'}};
const teamGoal={id:777,anno:2026,mese:10,metrica_id:777,operatore_id:null,obiettivo:45,
  compenso_regola:{tipo:'scaglioni',scaglioni:[{da:35,importo:150,tipo_calcolo:'flat'},{da:45,importo:250,tipo_calcolo:'flat'},{da:55,importo:350,tipo_calcolo:'flat'}]}};
function periodFixture(period='2026-10') {
  const f=fixture();
  f.profili.push({id:FRANCESCA,nome:'Francesca',attivo:false,in_gara:false,alias_di:null,ordine_gara:20},
    {id:VINCENZO,nome:'Vincenzo',attivo:true,in_gara:true,alias_di:null,ordine_gara:20});
  f.vendita_contratti.push(contract('storico-francesca','Mobile',{operatore_id:FRANCESCA}),
    contract('nuovo-vincenzo','Mobile',{operatore_id:VINCENZO}),
    ...Array.from({length:48},(_,i)=>contract('business-'+i,'Mobile',{cluster_cliente:'Business'})));
  f.gara_metriche.push(teamMetric);
  f.gara_obiettivi_mensili.push(teamGoal);
  f.vendita_contratti.forEach(c=>{c.data_contratto=c.data_contratto.replace('2026-10',period);});
  f.gara_obiettivi_mensili=f.gara_obiettivi_mensili.map(o=>({...o,anno:Number(period.slice(0,4)),mese:Number(period.slice(5))}));
  return f;
}
function pageContext(file,db,extra={}) {
  const html=fs.readFileSync(require('node:path').join(__dirname,'..',file),'utf8');
  const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const sb'));
  const nodes=new Map();
  const document={getElementById(id){if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:'',querySelectorAll:()=>[]});return nodes.get(id);}};
  const ctx=vm.createContext({db,window:{db},document,MiroxDashboardReport:core,MiroxSafe:{escapeHtml:v=>String(v??'')},...extra});
  vm.runInContext(script.split(file==='admin-gare.html'?'async function init()':'(function init()')[0],ctx);
  return {ctx,nodes};
}
for(const period of ['2026-01','2026-07','2026-09','2026-10']) {
 test(`avvicendamento ${period}: tre schede, PNG e Target seguono il periodo, bonus squadra soltanto all'operatore ammesso`,async()=> {
  const historical=period<'2026-11',eligible=historical?FRANCESCA:VINCENZO,ineligible=historical?VINCENZO:FRANCESCA;
  const name=historical?'Francesca':'Vincenzo',other=historical?'Vincenzo':'Francesca';
  const db=fakeDb(periodFixture(period)),before=JSON.stringify(db.tables);
  const {ctx,nodes}=pageContext('moduli/dashboard_pezzi.html',db);
  const state=vm.runInContext('DPState',ctx);
  Object.assign(state,{anno:Number(period.slice(0,4)),mese:Number(period.slice(5)),dataSelezionata:period+'-05'});
  await ctx.caricaDatiMensili();
  assert.ok(state.operatoriInGara.some(p=>p.id===eligible));
  assert.ok(!state.operatoriInGara.some(p=>p.id===ineligible));
  assert.ok(state.operatoriAttiviMese.some(p=>p.id===eligible));
  assert.ok(!state.operatoriAttiviMese.some(p=>p.id===ineligible));
  const monthlyMap=state.profiliMap;
  await ctx.caricaDay();
  assert.equal(state.profiliMap,monthlyMap,'Day non sostituisce la mappa alias del mensile in cache');
  assert.equal(await ctx.caricaDatiMensili(),true);
  vm.runInContext('renderGare(); renderAvanzamento();',ctx);
  assert.match(nodes.get('pezziTable').innerHTML,new RegExp('>'+name.toUpperCase()+'<\\/th>'));
  for(const id of ['pezziTable','tabContentGare','tabContentAvanzamento']) {
    assert.match(nodes.get(id).innerHTML,new RegExp(name,'i'));
    assert.doesNotMatch(nodes.get(id).innerHTML,new RegExp(other,'i'));
  }
  // Il nodo catturato nel PNG della gara contiene l'operatore storico corretto e 400 EUR.
  const card=nodes.get('tabContentGare').innerHTML.split(`data-operatore-nome="${name}"`)[1];
  assert.ok(card);assert.match(card,/400/);
  assert.match(ctx.nomeFilePng('gara-individuale',name),new RegExp(name.toLowerCase()));
  const args=[teamMetric,teamGoal,state.contrattiMese,ineligible,state.resolveOperatore,period];
  const excluded=core.valutaGara(...args);
  assert.equal(excluded.euro,0);assert.equal(excluded.ammissibile,false);
  const qualified=core.valutaGara(teamMetric,teamGoal,state.contrattiMese,eligible,state.resolveOperatore,period);
  assert.equal(qualified.attualePersonale,0);assert.equal(qualified.attualeSquadra,48);assert.equal(qualified.euro,400);
  const p=await reports.buildReports(db,period+'-05',new Date('2027-02-01T12:00:00Z'));
  assert.equal(p.vendite.totale,50);
  assert.equal(p.vendite.categorie[0].operatori[name.toUpperCase()],1);
  assert.equal(p.vendite.categorie[0].operatori[other.toUpperCase()],undefined);
  assert.equal(p.mensile.find(r=>r.nome==='Mobile').pezzi,50);
  assert.equal(JSON.stringify(db.tables),before);
  assert.ok(db.log.every(q=>q.action==='read'));
  assert.equal(db.tables.vendita_contratti.find(c=>c.id==='storico-francesca').operatore_id,FRANCESCA);
 });
}
test('decorrenza: confine ottobre/novembre, anni successivi, UUID e input profili immutati',()=> {
 const profiles=Object.freeze(periodFixture().profili.map(p=>Object.freeze(p))),before=JSON.stringify(profiles);
 for(const [period,name] of [['2026-10-31','FRANCESCA'],['2026-11-01','CEREA'],['2027-01','CEREA']]) {
  assert.equal(core.dayOperators(period)[2],name);
  const selected=core.reportProfiles(profiles,period).filter(p=>p.attivo&&p.in_gara);
  assert.equal(selected.some(p=>p.id===FRANCESCA),name==='FRANCESCA');
  assert.equal(selected.some(p=>p.id===VINCENZO),name==='VINCENZO');
 }
 assert.equal(JSON.stringify(profiles),before);
 assert.equal(core.reportProfiles([{id:'omonimo',nome:'Vincenzo',attivo:true}],'2026-10').length,1);
 const business=periodFixture().vendita_contratti;
 assert.equal(core.valutaGara(teamMetric,teamGoal,business,VINCENZO).euro,0,'anche senza argomento esplicito usa il mese dell\'obiettivo');
 assert.equal(core.valutaGara(teamMetric,teamGoal,business,FRANCESCA).euro,400);
 for(const period of [null,'','2026-00','2026-13','ottobre']) assert.throws(()=>core.dayOperators(period),/Periodo report/);
});
test('Admin segue il mese per scelta, obiettivi, guard scrittura e copia senza riattivare Francesca',async()=> {
 const f=periodFixture(),db=fakeDb(f);
 const {ctx,nodes}=pageContext('admin-gare.html',db,{MiroxUI:{confirm:async()=>true,toast:()=>{},alert:()=>{}}});
 const state=vm.runInContext('State',ctx);Object.assign(state,{anno:2026,mese:10,operatoreSelezionato:VINCENZO});
 await ctx.loadOperatori();await ctx.loadObiettivi();
 assert.ok(state.operatoriInGara.some(p=>p.id===FRANCESCA));
 assert.ok(!state.operatoriInGara.some(p=>p.id===VINCENZO));
 assert.ok(!state.operatoriTutti.some(p=>p.id===FRANCESCA),'configurazione account attuali non riattiva la cessata');
 ctx.renderSelectOperatoreGara();assert.match(nodes.get('selOperatoreGara').innerHTML,/Francesca/);
 assert.doesNotMatch(nodes.get('selOperatoreGara').innerHTML,/Vincenzo/);
 await assert.rejects(ctx.upsertObiettivo(1,VINCENZO,{obiettivo:35}),/fuori dal periodo/);
 f.gara_obiettivi_mensili.push({id:778,anno:2026,mese:10,metrica_id:1,operatore_id:FRANCESCA,obiettivo:35},
   {id:779,anno:2026,mese:10,metrica_id:1,operatore_id:'op',obiettivo:35});
 db.tables.gara_obiettivi_mensili=structuredClone(f.gara_obiettivi_mensili);
 state.mese=11;state.operatoreSelezionato=FRANCESCA;await ctx.loadObiettivi();
 assert.ok(!state.operatoriInGara.some(p=>p.id===VINCENZO));assert.ok(!state.operatoriInGara.some(p=>p.id===FRANCESCA));
 assert.notEqual(state.operatoreSelezionato,FRANCESCA);
 await assert.rejects(ctx.upsertObiettivo(1,FRANCESCA,{obiettivo:35}),/fuori dal periodo/);
 await ctx.duplicaDaMesePrecedente();
 const inserts=db.log.filter(q=>q.table==='gara_obiettivi_mensili'&&q.action==='insert');
 assert.ok(inserts.length>0);assert.ok(inserts.every(q=>q.values.operatore_id!==FRANCESCA&&q.values.operatore_id!==VINCENZO));
 assert.ok(db.log.every(q=>q.table!=='profili'||q.action==='read'));
});
function holdFirst(db,table) {
 let release,notify;
 const gate=new Promise(resolve=>{release=resolve;}),started=new Promise(resolve=>{notify=resolve;});
 let held=false;
 db.beforeQuery=async q=>{if(q.table===table&&!held){held=true;notify();await gate;}};
 return {started,release};
}
test('cambio rapido ottobre -> novembre: risposte mensili e giornaliere obsolete non sostituiscono il periodo nuovo',async()=> {
 const f=periodFixture(),november=periodFixture('2026-11');
 f.vendita_contratti.push(...november.vendita_contratti.map(c=>({...c,id:'nov-'+c.id})));
 const db=fakeDb(f),{ctx,nodes}=pageContext('moduli/dashboard_pezzi.html',db);
 const state=vm.runInContext('DPState',ctx);Object.assign(state,{anno:2026,mese:10});
 let held=holdFirst(db,'profili'),old=ctx.caricaDatiMensili();await held.started;
 state.mese=11;assert.equal(await ctx.caricaDatiMensili(),true);held.release();assert.equal(await old,false);
 assert.equal(state.loadedMonthKey,'2026-11');assert.equal(state.mese,11);
 assert.ok(!state.operatoriInGara.some(p=>p.id===FRANCESCA));assert.ok(!state.operatoriInGara.some(p=>p.id===VINCENZO));
 assert.ok(state.contrattiMese.every(c=>c.data_contratto.startsWith('2026-11')));
 held=holdFirst(db,'profili');state.dataSelezionata='2026-10-05';old=ctx.caricaDay();await held.started;
 state.dataSelezionata='2026-11-05';await ctx.caricaDay();held.release();await old;
 assert.doesNotMatch(nodes.get('pezziTable').innerHTML,/>VINCENZO<\/th>/);assert.doesNotMatch(nodes.get('pezziTable').innerHTML,/FRANCESCA/);
 assert.ok(state.contrattiDay.every(c=>c.data_contratto.startsWith('2026-11')));
 assert.equal(state.loadedMonthKey,'2026-11');
 state.mese=10;assert.equal(await ctx.caricaDatiMensili(),true);
 assert.ok(state.operatoriInGara.some(p=>p.id===FRANCESCA));assert.ok(!state.operatoriInGara.some(p=>p.id===VINCENZO));
});
test('Admin cambio periodo durante lettura: obiettivi ottobre tardivi non vengono mostrati a novembre',async()=> {
 const f=periodFixture(),db=fakeDb(f),{ctx}=pageContext('admin-gare.html',db);
 const state=vm.runInContext('State',ctx);Object.assign(state,{anno:2026,mese:10});await ctx.loadOperatori();
 const held=holdFirst(db,'gara_obiettivi_mensili'),old=ctx.loadObiettivi();await held.started;
 state.mese=11;await ctx.loadObiettivi();held.release();assert.equal(await old,false);
 assert.equal(state.obiettivi.length,0);assert.ok(!state.operatoriInGara.some(p=>p.id===VINCENZO));
 assert.ok(!state.operatoriInGara.some(p=>p.id===FRANCESCA));
});
test('paginazione oltre 1000 e errori post-vendita non diventano report parziali',async()=> {
  const db=fakeDb({x:Array.from({length:1501},(_,i)=>({id:String(i).padStart(5,'0')}))});
  assert.equal((await reports.paged(db,'x','id')).length,1501);
  const broken=fakeDb(fixture());broken.fail=q=>q.table==='post_vendita_controllo_lg';
  await assert.rejects(reports.buildReports(broken,'2026-10-05',NOW),/Lettura/);
});
test('W3 Protetti P.IVA attribuisce i 5 punti al mese di attivazione in Dashboard, Target e monitor',async()=> {
  const f=fixture();
  f.profili.push({id:'solo-attivazioni',nome:'Operatore fuori gara',attivo:true,in_gara:false});
  f.gara_metriche.push({id:7,nome:'W3 PROTETTI P.IVA',tabella:'avanzamento_piva',
    ordine:1,attiva:true,regola:{categoria:'Allarmi',cluster:'Business'}});
  const cases=[
    ['firmato-ottobre','2026-11-01',{operatore_id:'solo-attivazioni'}],
    ['firmato-novembre','2026-11-30',{data_contratto:'2026-11-05T12:00:00Z'}],
    ['dicembre','2026-12-01',{}],
    ['cerea','2026-11-01',{codice_rivenditore:core.CEREA}],
    ['consumer','2026-11-01',{cluster_cliente:'Consumer'}],
    ['reinserimento','2026-11-01',{stato_inserimento:'reinserimento'}],
    ['ok-storico',null,{}],
    ['in-attesa',null,{},'In Attivazione']
  ];
  cases.forEach(([id,data_attivazione,patch,stato='OK'])=>{
    f.vendita_contratti.push(contract(id,'Allarmi',{cluster_cliente:'Business',punteggio_extra_gara_totale:5,...patch}));
    f.post_vendita_controllo_allarmi.push({id:'pv-'+id,contratto_id:id,stato,data_attivazione});
  });
  const db=fakeDb(f);
  const {ctx}=pageContext('moduli/dashboard_pezzi.html',db);
  const state=vm.runInContext('DPState',ctx);
  const now=new Date('2026-11-30T15:00:00Z');
  for(const [month,expected] of [[10,0],[11,10]]) {
    Object.assign(state,{anno:2026,mese:month});
    await vm.runInContext('caricaDatiMensili()',ctx);
    const date='2026-'+month+'-05';
    const rows=core.monthlyRows(state,date);
    assert.equal(rows.find(r=>r.id===7).punteggio,expected);
    assert.equal(rows.find(r=>r.id===6).punteggio,expected);
    assert.equal(rows.find(r=>r.nome==='Allarmi').attuale,month===10?6:1);
    assert.equal(state.contrattiMese.some(c=>c.id==='firmato-ottobre'),month===10);
    const accesso=core.accessoBonusGare(state,'solo-attivazioni',date);
    assert.equal(accesso.soglie.find(s=>s.id==='extra_gara_piva')?.attuale,month===10?undefined:5);
    const target=await reports.buildReports(db,date,now);
    assert.equal(target.mensile.find(r=>r.nome==='EXTRA GARA P.IVA').punteggio,expected);
    assert.equal(target.mensile.find(r=>r.nome==='EXTRA GARA P.IVA').pezzi,expected/5);
  }
  assert.ok(state.operatoriAttiviMese.some(p=>p.id==='solo-attivazioni'));
  const monitor=await require('../netlify/functions/_lib/monitor-snapshot').buildSnapshot(db,now);
  assert.equal(monitor.mensile.find(r=>r.nome==='EXTRA GARA P.IVA').punti,10);
  assert.equal(monitor.mensile.find(r=>r.nome==='W3 PROTETTI P.IVA').punti,10);
});
test('Controllo Allarmi salva OK e data insieme, con annullamento e protezione da una scheda non aggiornata',async()=>{
  const riga={id:'allarme',stato:'In Attivazione',data_attivazione:null,updated_at:'versione-1'};
  const db=fakeDb({post_vendita_controllo_allarmi:[riga]});
  const callbacks={};
  let confermaData;
  const ui={
    _build({bodyHtml,onClose}) {
      assert.match(bodyHtml,/type="date"[^>]+required/);
      const input={value:'',reportValidity(){return Boolean(this.value);},focus(){}};
      confermaData=value=>{input.value=value;callbacks['[data-alr-confirm]']();};
      return {body:{querySelector:()=>input},foot:{querySelector:key=>({addEventListener:(_,fn)=>{callbacks[key]=fn;}})},close:onClose};
    },confirm:async()=>true,toast(){},alert(message){assert.fail(message);}
  };
  const lista={innerHTML:''};
  const {ctx}=pageContext('moduli/controllo_allarmi.html',db,{
    window:{addEventListener(){},__profilo:{id:'op'}},
    document:{getElementById(id){
      return id==='searchAlr'?{addEventListener(){}}:lista;
    }},
    MiroxUI:ui
  });
  await ctx.loadAll();
  assert.match(lista.innerHTML,/In Attesa/);
  const selezione=(prev,value)=>({dataset:{rowId:'allarme',prev},value,classList:{add(){},remove(){}}});
  const sel=selezione('In Attivazione','OK');
  const annulla=ctx.window.onCambiaStato(sel);
  confermaData('');
  assert.equal(db.log.some(q=>q.action==='update'),false);
  callbacks['[data-alr-cancel]']();
  await annulla;
  assert.equal(sel.value,'In Attivazione');
  assert.equal(sel.disabled,false);
  const salva=ctx.window.onCambiaStato(selezione('In Attivazione','OK'));
  confermaData('2026-10-31');
  await salva;
  const [salvato]=db.tables.post_vendita_controllo_allarmi;
  assert.equal(salvato.stato,'OK');
  assert.equal(salvato.data_attivazione,'2026-10-31');
  assert.match(lista.innerHTML,/31\/10\/2026/);
  assert.equal(salvato.stato_cambiato_da,'op');
  salvato.updated_at='versione-2';
  await ctx.window.onCambiaStato(selezione('OK','KO'));
  assert.equal(salvato.stato,'OK');
  await ctx.window.onCambiaStato(selezione('OK','In Attivazione'));
  assert.equal(salvato.stato,'In Attivazione');
  assert.equal(salvato.data_attivazione,null);
});
test('Luce & Gas P.IVA ed Extra escludono Annullato e Rifiutato da pezzi e punti, conservando gli altri stati e lo Standard',async()=> {
  const f=fixture();
  f.gara_metriche.push({id:7,nome:'LUCE & GAS P.IVA',ordine:1,attiva:true,tabella:'avanzamento_piva',regola:{cluster:'Business',categoria:'Energia'}});
  const cases=[
    ['annullato','Annullato',3],['rifiutato','Rifiutato',4],['attivato','Attivato',2],
    ['lavorazione','In lavorazione',1.5],['nullo',null,0.5],['senza-controllo',undefined,1],
    ['consumer','Attivato',5,{cluster_cliente:'Consumer'}],
    ['cerea','Attivato',7,{codice_rivenditore:core.CEREA}],
    ['reinserimento','Attivato',9,{stato_inserimento:'reinserimento'}]
  ];
  cases.forEach(([id,stato,points,patch])=> {
    f.vendita_contratti.push(contract(id,'Energia',{cluster_cliente:'Business',punteggio_extra_gara_totale:points,...patch}));
    if(stato!==undefined) f.post_vendita_controllo_lg.push({id:'lg-'+id,contratto_id:id,stato});
  });
  const p=await reports.buildReports(fakeDb(f),'2026-10-05',NOW);
  const extra=p.mensile.find(r=>r.nome==='EXTRA GARA P.IVA');
  assert.equal(extra.pezzi,4);assert.equal(extra.punteggio,5);
  const state=reports.monthlyState(f.vendita_contratti,f.gara_metriche,[],f.profili,
    {fisso:f.post_vendita_controllo_fissi,energia:f.post_vendita_controllo_lg,allarmi:f.post_vendita_controllo_allarmi},[],2026,10);
  const rows=core.monthlyRows(state,'2026-10-05');
  for(const nome of ['LUCE & GAS P.IVA','EXTRA GARA P.IVA']) {
    const row=rows.find(r=>r.nome===nome);
    assert.deepEqual(row.conteggi,[4]);assert.equal(row.punteggio,5);
  }
  assert.equal(rows.find(r=>r.nome==='Energia').attuale,6);
  assert.equal(rows.find(r=>r.nome==='Energia').punteggio,6);
  assert.equal(rows.find(r=>r.nome==='Energia').conteggioNetto,3);
  const {ctx}=pageContext('moduli/dashboard_pezzi.html',fakeDb(f));
  const browserState=vm.runInContext('DPState',ctx);
  Object.assign(browserState,{anno:2026,mese:10});
  await ctx.caricaDatiMensili();
  const browser=core.monthlyRows(browserState,'2026-10-05');
  assert.equal(browser.find(r=>r.nome==='EXTRA GARA P.IVA').punteggio,5);
});
test('Netto Luce & Gas: solo stati valorizzati validi nel perimetro mensile, data CSV globale e resa dopo Eccedenza',async()=> {
  const f=fixture();
  f.profili.push({id:'inactive',nome:'Inattivo',attivo:false});
  const cases=[
    ['attivato','Attivato'],['attivazione','In attivazione',{cluster_cliente:'Business',operatore_id:'alias'}],
    ['lavorazione','In lavorazione'],['nuovo','Nuovo'],['manuale','NON TROVATO'],
    ['nullo',null],['vuoto',''],['spazi','   '],['trattino','—'],['breve','-'],['medio','–'],
    ['annullato',' Annullato '],['rifiutato','Rifiutato'],['rifiutato-maiuscolo',' RIFIUTATO '],['assente',undefined],
    ['cerea','Attivato',{codice_rivenditore:core.CEREA}],
    ['reinserito','Attivato',{stato_inserimento:'reinserimento'}],
    ['inattivo','Attivato',{operatore_id:'inactive'}],
    ['altro-mese','Attivato',{data_contratto:'2026-09-05T12:00:00Z'}]
  ];
  cases.forEach(([id,stato,patch])=> {
    f.vendita_contratti.push(contract(id,'Energia',patch));
    if(stato!==undefined) f.post_vendita_controllo_lg.push({id:'lg-'+id,contratto_id:id,stato,
      ultimo_csv_upload_at:id==='attivato'?'2026-10-20T12:00:00Z':null,
      updated_at:'2026-10-26T18:00:00Z'});
  });
  // L'ultimo CSV va cercato nell'intero controllo, anche fuori dal mese mostrato.
  f.post_vendita_controllo_lg.find(r=>r.contratto_id==='altro-mese').ultimo_csv_upload_at='2026-10-22T15:37:52.487Z';
  const db=fakeDb(f);
  const html=fs.readFileSync(require('node:path').join(__dirname,'../moduli/dashboard_pezzi.html'),'utf8');
  const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const sb'));
  const nodes=new Map();
  const document={getElementById(id){if(!nodes.has(id))nodes.set(id,{innerHTML:'',textContent:''});return nodes.get(id);}};
  const ctx=vm.createContext({db,document,MiroxDashboardReport:core,MiroxSafe:{escapeHtml:v=>String(v??'')}});
  vm.runInContext(script.split('(function init()')[0],ctx);
  vm.runInContext('DPState.anno=2026; DPState.mese=10;',ctx);
  await vm.runInContext('caricaDatiMensili()',ctx);
  const state=vm.runInContext('DPState',ctx);
  const rows=core.monthlyRows(state,'2026-10-26');
  const energy=rows.find(r=>r.nome==='Energia');
  assert.equal(energy.conteggioNetto,5);
  assert.equal(energy.attuale,14);assert.equal(energy.punteggio,14);
  assert.ok(rows.filter(r=>r.nome!=='Energia').every(r=>!('conteggioNetto' in r)));
  assert.equal(state.ultimoCsvLgAt,'2026-10-22T15:37:52.487Z');
  vm.runInContext('renderAvanzamento()',ctx);
  let output=nodes.get('tabContentAvanzamento').innerHTML;
  const row=output.match(/<tr>\s*<td class="metrica"[^>]*>Energia<\/td>[\s\S]*?<\/tr>/)[0];
  assert.match(row,/<td class="eccedenza[^\"]*">[^<]*<\/td>\s*<td class="lg-netto">/);
  assert.match(row,/Conteggio Netto: 5/);
  assert.match(row,/Ultimo CSV: 22\/10\/2026, 17:37/);
  assert.equal((output.match(/Conteggio Netto:/g)||[]).length,1);
  assert.match(ctx.fmtUltimoCsvLg('2026-10-26T15:37:00Z'),/26\/10\/2026, 16:37/);
  assert.equal(ctx.fmtUltimoCsvLg('valore non valido'),'non disponibile');
  // Nessun fallback su updated_at e nessuna data precedente rimasta in cache.
  db.tables.post_vendita_controllo_lg.forEach(r=>{r.ultimo_csv_upload_at=null;});
  vm.runInContext('DPState.loadedMonthKey=null;',ctx);
  await vm.runInContext('caricaDatiMensili()',ctx);
  vm.runInContext('renderAvanzamento()',ctx);
  output=nodes.get('tabContentAvanzamento').innerHTML;
  assert.match(output,/Ultimo CSV: non disponibile/);
  assert.equal(state.ultimoCsvLgAt,null);
  db.fail=q=>q.table==='post_vendita_controllo_lg'&&q.fields==='ultimo_csv_upload_at';
  vm.runInContext('DPState.loadedMonthKey=null;',ctx);
  await assert.rejects(vm.runInContext('caricaDatiMensili()',ctx),e=>e.code==='synthetic_error');
  assert.equal(state.loadedMonthKey,null);
});
test('dettaglio L&G: senza stato prima/uguale al CSV non trovato, dopo da verificare; date con fuso, fallback e nessuna scrittura',()=> {
  const cases=[
    ['prima','2026-10-22T15:37:51Z',null,'Contratto non trovato'],
    ['uguale','2026-10-22T17:37:52+02:00','—','Contratto non trovato'],
    ['dopo','2026-10-22T15:37:53Z','  -  ','Da verificare'],
    ['fallback',null,'','Contratto non trovato'],
    ['data-ignota','non valida',null,'Da verificare'],
    ['valido','2026-10-25T10:00:00Z','In attivazione','In attivazione'],
    ['ko','2026-10-25T10:00:00Z','Rifiutato','Rifiutato']
  ];
  const contracts=cases.map(([id,data_contratto])=>contract(id,'Energia',{data_contratto,created_at:'2026-10-05T10:00:00Z'}));
  const state={contrattiMese:[...contracts,contract('reinsert','Energia',{stato_inserimento:'reinserimento'}),contract('cerea','Energia',{codice_rivenditore:core.CEREA}),contract('inactive','Energia',{operatore_id:'inactive'}),contract('mobile','Mobile')],
    operatoriAttiviMese:[{id:'op'}],resolveOperatore:id=>id,ultimoCsvLgAt:'2026-10-22T15:37:52Z',statoPostVendita:{energia:new Map(cases.map(([id,date,stato])=>[id,stato]))}};
  const before=JSON.stringify(state.contrattiMese);
  const result=core.dettaglioEnergiaMensile(state,{categoria:'Energia'});
  assert.deepEqual(result.map(r=>[r.contratto.id,r.esito]),cases.map(([id,date,stato,esito])=>[id,esito]));
  assert.equal(result.filter(r=>r.inclusoNelNetto).length,1);
  assert.equal(JSON.stringify(state.contrattiMese),before);
  assert.ok(core.dettaglioEnergiaMensile({...state,ultimoCsvLgAt:null},{categoria:'Energia'}).filter(r=>!['valido','ko'].includes(r.contratto.id)).every(r=>r.esito==='Da verificare'));
  assert.ok(core.dettaglioEnergiaMensile(state,{categoria:'Energia',cluster:'Business'}).length===0);
});
test('popup L&G: solo esiti e conteggi aggregati, senza dettagli dei contratti e con stati escaped',async()=> {
  const cases=[['valido','Attivato'],['annullato','Annullato'],['rifiutato','Rifiutato'],['prima',null],['dopo','—'],['lavorazione1','In lavorazione'],['lavorazione2','in lavorazione'],['controllare','Da controllare'],['manuale','<img src=x onerror=alert(1)>']];
  const contracts=cases.map(([id])=>contract(id,'Energia',{data_contratto:id==='dopo'?'2026-10-23T08:00:00Z':'2026-10-05T08:00:00Z',anagrafica:{ragione_sociale:'<img src=x onerror=alert(1)>'},nome_offerta_snapshot:'Offerta & test',numero_contratto_energia:'PC-TEST',pod_pdr:'POD-TEST'}));
  const html=fs.readFileSync(require('node:path').join(__dirname,'../moduli/dashboard_pezzi.html'),'utf8');
  const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const sb'));
  const safeWindow={};
  vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../js/mirox-safe.js'),'utf8'),{window:safeWindow});
  let popup;
  const ctx=vm.createContext({db:{},MiroxDashboardReport:core,MiroxSafe:safeWindow.MiroxSafe,MiroxUI:{_build:options=>{popup={body:options.bodyHtml,options};return {foot:{querySelector:()=>({addEventListener:()=>{}})},close:()=>{}};}}});
  vm.runInContext(script.split('(function init()')[0],ctx);
  Object.assign(vm.runInContext('DPState',ctx),{contrattiMese:contracts,metricheGara:[{id:3,tabella:'avanzamento_standard',regola:{categoria:'Energia'}}],operatoriAttiviMese:[{id:'op'}],resolveOperatore:id=>id,profiliMap:new Map([['op',{nome:'Operatore & test'}]]),ultimoCsvLgAt:'2026-10-22T15:37:52Z',statoPostVendita:{energia:new Map(cases)}});
  await ctx.apriDettaglioLgNetto(3);
  assert.equal(popup.options.title,'Luce & Gas - riepilogo esiti');assert.match(popup.options.footerHtml,/Chiudi/);
  for(const label of ['Attivato','Annullato','Rifiutato','Da verificare','Contratto non trovato','Da controllare'])assert.ok(popup.body.includes(label+': <strong>1</strong>'));
  assert.match(popup.body,/In lavorazione: <strong>2<\/strong>/);
  assert.equal((popup.body.match(/<li>/g)||[]).length,8);
  assert.doesNotMatch(popup.body,/PC-TEST|POD-TEST|Offerta|Operatore|Cliente|<ol>|<section>/);
  assert.equal([...popup.body.matchAll(/<strong>(\d+)<\/strong>/g)].reduce((sum,m)=>sum+Number(m[1]),0),contracts.length);
  assert.match(popup.body,/&lt;img/);assert.doesNotMatch(popup.body,/<img/);
});
test('FISSI Standard: Cerea e pendenti anche prima della verifica, KO e reinserimenti non finalizzati esclusi, pagina e Target coerenti',async()=> {
  const f=fixture();
  f.gara_obiettivi_mensili.push({id:2,anno:2026,mese:10,metrica_id:2,operatore_id:null,obiettivo:13});
  f.vendita_contratti.find(c=>c.id==='d').cluster_cliente='Business';
  f.profili.push({id:'cerea',nome:'CEREA',attivo:true,in_gara:false},
    {id:'cerea-old',nome:'Alias Cerea',attivo:true,alias_di:'cerea'},
    {id:'fttc-op',nome:'SOLO FTTC',attivo:true,in_gara:false});
  const add=(id,store,status,technology,patch={},activation)=> {
    f.vendita_contratti.push(contract(id,'Fisso',{codice_rivenditore:store,...patch}));
    if(status!==null) f.post_vendita_controllo_fissi.push({id:'pv-'+id,contratto_id:id,stato:status,tecnologia:technology,data_attivazione:activation});
  };
  add('lg-pending',core.LEGNAGO,'Da completare',null,{cluster_cliente:'Business',punteggio_gara_totale:2});
  add('ce-pending',core.CEREA,'Da completare','FTTH_OF',{operatore_id:'cerea-old',cluster_cliente:'Business',punteggio_gara_totale:2.5});
  add('ce-active',core.CEREA,'Attivo','FWA OUT',{operatore_id:'cerea',punteggio_gara_totale:3});
  add('ce-fttc',core.CEREA,'Attivo','FTTC',{operatore_id:'fttc-op',data_contratto:'2026-09-05T12:00:00Z',punteggio_gara_totale:1.5},'2026-10-03');
  for(const store of [core.LEGNAGO,core.CEREA]) {
    add(store+'-ko',store,'KO','FTTH_OF');
    add(store+'-reinsert',store,'Attivo','FTTH_OF',{stato_inserimento:'reinserimento'});
    add(store+'-fttc-reinsert',store,'Attivo','FTTC',{stato_inserimento:'reinserimento',data_contratto:'2026-09-05T12:00:00Z'},'2026-10-03');
    add(store+'-fttc-pending',store,'Da completare','FTTC');
    add(store+'-fttc-next',store,'Attivo','FTTC',{},'2026-11-01');
    add(store+'-missing',store,null,null);
    add(store+'-missing-reinsert',store,null,null,{stato_inserimento:'reinserimento'});
  }
  f.vendita_contratti.push(contract('ce-mobile','Mobile',{operatore_id:'cerea',codice_rivenditore:core.CEREA,cluster_cliente:'Business'}));
  const p=await reports.buildReports(fakeDb(f),'2026-10-05',NOW);
  const fixed=p.mensile.find(r=>r.nome==='Fisso');
  assert.equal(fixed.pezzi,8);assert.equal(fixed.punteggio,13);
  assert.equal(fixed.andamento,'RAGGIUNTO');
  assert.equal(p.mensile.find(r=>r.nome==='Mobile').pezzi,1);
  assert.equal(p.mensile.find(r=>r.nome==='EXTRA GARA P.IVA').punteggio,4);
  assert.equal(p.vendite.totale,1);

  // Esegue il caricamento reale del browser: deve includere anche operatori Cerea
  // non in gara e l'operatore che ha solo una FTTC firmata il mese precedente.
  const html=fs.readFileSync(require('node:path').join(__dirname,'../moduli/dashboard_pezzi.html'),'utf8');
  const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const sb'));
  const ctx=vm.createContext({db:fakeDb(f),MiroxDashboardReport:core});
  vm.runInContext(script.split('(function init()')[0],ctx);
  vm.runInContext('DPState.anno=2026; DPState.mese=10;',ctx);
  await vm.runInContext('caricaDatiMensili()',ctx);
  const state=vm.runInContext('DPState',ctx);
  assert.deepEqual(Array.from(state.operatoriAttiviMese,p=>p.id).sort(),['cerea','fttc-op','op']);
  const browser=core.monthlyRows(state,'2026-10-05');
  const browserFixed=browser.find(r=>r.nome==='Fisso');
  assert.equal(browserFixed.attuale,8);assert.equal(browserFixed.punteggio,13);
  const perOperator=Object.fromEntries(state.operatoriAttiviMese.map((op,i)=>[op.id,browserFixed.conteggi[i]]));
  assert.deepEqual(perOperator,{op:5,cerea:2,'fttc-op':1});
  const byName=(a,b)=>a.nome.localeCompare(b.nome);
  assert.deepEqual(JSON.parse(JSON.stringify(browser.map(({nome,tabella,attuale,punteggio,obiettivo,andamento,eccedenza})=>
    ({nome,tabella,pezzi:attuale,punteggio,obiettivo,andamento,eccedenza})).sort(byName))),[...p.mensile].sort(byName));
});
test('reinserimento Fisso inviato: mensile conta il nuovo, Day by Day solo originale, pagina e Target concordano',async()=> {
  const f=fixture();
  f.dashboard_righe_giornaliera=[{id:'fixed',nome:'FISSI',attiva:true,ordine:1,regola:{categoria:'Fisso'}}];
  f.vendita_contratti=[contract('original','Fisso',{punteggio_gara_totale:2}),
    contract('replacement','Fisso',{data_contratto:'2026-10-19T10:00:00Z',stato_inserimento:'reinserimento',
      reinserimento_fisso_finalizzato:true,reinserimento_di_contratto_id:'original',punteggio_gara_totale:2.5})];
  f.post_vendita_controllo_fissi=[{id:'old',contratto_id:'original',stato:'KO',tecnologia:'FWA OUT'},
    {id:'new',contratto_id:'replacement',stato:'In Attivazione',tecnologia:'FTTH_OF'}];
  const report=await reports.buildReports(fakeDb(f),'2026-10-19',new Date('2026-10-31T12:00:00Z'));
  assert.equal(report.mensile.find(r=>r.nome==='Fisso').pezzi,1);
  assert.equal(report.mensile.find(r=>r.nome==='Fisso').punteggio,2.5);
  assert.equal(report.vendite.totale,0);
  const originalDay=await reports.buildReports(fakeDb(f),'2026-10-05',new Date('2026-10-31T12:00:00Z'));
  assert.equal(originalDay.vendite.totale,1);
  const html=fs.readFileSync(require('node:path').join(__dirname,'../moduli/dashboard_pezzi.html'),'utf8');
  const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const sb'));
  const ctx=vm.createContext({db:fakeDb(f),MiroxDashboardReport:core});
  vm.runInContext(script.split('(function init()')[0],ctx);
  vm.runInContext('DPState.anno=2026; DPState.mese=10;',ctx);
  await vm.runInContext('caricaDatiMensili()',ctx);
  const state=vm.runInContext('DPState',ctx);
  const fixed=core.monthlyRows(state,'2026-10-31').find(r=>r.nome==='Fisso');
  assert.equal(fixed.attuale,1);assert.equal(fixed.punteggio,2.5);
  assert.equal(core.valutaGara({regola:{categoria:'Fisso'}},null,state.contrattiMese,'op').attuale,1);
});
test('Fissi Extra Gara P.IVA e soglia personale seguono Standard per stato e mese, col perimetro Business Legnago',async()=>{
  const f=fixture();
  f.vendita_contratti=[];
  f.post_vendita_controllo_fissi=[];
  const add=(id,punti,{data_contratto='2026-11-06T09:00:00Z',controllo,...fields}={})=>{
    f.vendita_contratti.push(contract(id,'Fisso',{cluster_cliente:'Business',
      data_contratto,punteggio_extra_gara_totale:punti,...fields}));
    if(controllo) f.post_vendita_controllo_fissi.push({id:'pv-'+id,contratto_id:id,...controllo});
  };
  const fttc=data_attivazione=>({stato:'Attivo',tecnologia:'FTTC',data_attivazione});
  add('firmato-ottobre',5.5,{data_contratto:'2026-10-30T09:00:00Z',controllo:fttc('2026-11-01')});
  add('attivo-stesso-mese',1.25,{controllo:fttc('2026-11-30')});
  add('attivo-mese-successivo',5,{controllo:fttc('2026-12-01')});
  add('fttc-da-verificare',100,{tecnologia_fisso:'FTTC 200 - Professional Box',nome_offerta_snapshot:'FTTH - Fritz Box'});
  add('ftth-da-verificare',2,{tecnologia_fisso:'FTTH Aree Bianche'});
  add('tecnologia-assente',0.75);
  add('da-completare',0.5,{controllo:{stato:'Da completare',tecnologia:'FWA IN'}});
  add('ko',100,{controllo:{stato:'KO',tecnologia:'FWA OUT'}});
  add('cerea',100,{codice_rivenditore:core.CEREA,controllo:fttc('2026-11-15')});
  add('consumer',100,{cluster_cliente:'Consumer',controllo:fttc('2026-11-15')});
  add('reinserimento-inviato',0.5,{stato_inserimento:'reinserimento',reinserimento_fisso_finalizzato:true});
  add('reinserimento-bozza',100,{stato_inserimento:'reinserimento',reinserimento_fisso_finalizzato:false});
  const db=fakeDb(f);
  const {ctx}=pageContext('moduli/dashboard_pezzi.html',db);
  const state=vm.runInContext('DPState',ctx);
  const now=new Date('2026-12-05T12:00:00Z');
  for(const [month,points,pieces] of [[10,0,0],[11,10.5,6],[12,5,1]]) {
    Object.assign(state,{anno:2026,mese:month});
    await ctx.caricaDatiMensili();
    const date='2026-'+month+'-05';
    const result=core.monthlyRows(state,date).find(r=>r.nome==='EXTRA GARA P.IVA');
    assert.equal(result.punteggio,points);
    assert.equal(result.attuale,pieces);
    const soglia=core.accessoBonusGare(state,'op',date).soglie.find(s=>s.id==='extra_gara_piva');
    if(month!==10) assert.deepEqual([soglia.attuale,soglia.raggiunta],[points,points>=10]);
    const report=await reports.buildReports(db,date,now);
    assert.equal(report.mensile.find(r=>r.nome==='EXTRA GARA P.IVA').punteggio,points);
  }
  const snapshot=await require('../netlify/functions/_lib/monitor-snapshot').buildSnapshot(db,new Date('2026-11-30T16:00:00Z'));
  assert.equal(snapshot.mensile.find(r=>r.nome==='EXTRA GARA P.IVA').punti,10.5);
});
test('reinserimenti Fisso: stati, P.IVA/extra, bozze, alias, Cerea e regola FTTC conservata',()=> {
  const profiles=[{id:'op',nome:'MIRKO',attivo:true,in_gara:true},{id:'alias',nome:'Vecchio',attivo:true,alias_di:'op'}];
  const metrics=['avanzamento_standard','avanzamento_piva','avanzamento_extra_piva'].map((tabella,i)=>
    ({id:i,nome:tabella,tabella,regola:{categoria:'Fisso'}}));
  for(const status of ['In Attivazione','Attivo','KO']) for(const finalized of [true,false]) {
    const c=contract('r','Fisso',{operatore_id:'alias',stato_inserimento:'reinserimento',reinserimento_fisso_finalizzato:finalized,
      punteggio_gara_totale:2.5,punteggio_extra_gara_totale:0.75});
    const state=reports.monthlyState([c],metrics,[],profiles,{fisso:[{contratto_id:'r',stato:status,tecnologia:'FTTH_OF'}],energia:[],allarmi:[]},[],2026,10);
    const rows=core.monthlyRows(state,'2026-10-31');
    const valid=finalized && status!=='KO';
    assert.equal(rows[0].attuale,valid?1:0);assert.equal(rows[0].punteggio,valid?2.5:0);
    assert.equal(rows[1].punteggio,valid?0.75:0);assert.equal(rows[2].punteggio,valid?0.75:0);
    c.codice_rivenditore=core.CEREA;
    assert.equal(core.inMonthlyScope(c,true),finalized);assert.equal(core.inMonthlyScope(c),false);
  }
  const c=contract('fttc','Fisso',{stato_inserimento:'reinserimento',reinserimento_fisso_finalizzato:true});
  const state=reports.monthlyState([c],metrics,[],profiles,{fisso:[{contratto_id:'fttc',stato:'In Attivazione',tecnologia:'FTTC'}],energia:[],allarmi:[]},[],2026,10);
  assert.equal(core.monthlyRows(state,'2026-10-31')[0].attuale,0);
  state.fissoFTTCAttivatiMese=[c];
  assert.equal(core.monthlyRows(state,'2026-10-31')[0].attuale,1);
  for(const categoria_snapshot of ['Energia','Allarmi','Assicurazioni','Mobile'])
    assert.equal(core.isMonthlyCandidate({...c,categoria_snapshot}),false);
});
test('errore di lettura controlli nel browser blocca il conteggio invece di includere i KO come pendenti',async()=> {
  const html=fs.readFileSync(require('node:path').join(__dirname,'../moduli/dashboard_pezzi.html'),'utf8');
  const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const sb'));
  for(const failedRead of ['stati','attivazioni','contratti-attivati']) {
    const db=fakeDb(fixture());
    db.fail=q=>q.action==='read' && (failedRead==='stati' ? q.table==='post_vendita_controllo_fissi' && q.fields.includes('tecnologia')
      : failedRead==='attivazioni' ? q.table==='post_vendita_controllo_fissi' && q.fields==='contratto_id'
      : q.table==='vendita_contratti' && q.fields===core.CONTRACT_FIELDS);
    const ctx=vm.createContext({db,MiroxDashboardReport:core});
    vm.runInContext(script.split('(function init()')[0],ctx);
    vm.runInContext('DPState.anno=2026; DPState.mese=10;',ctx);
    await assert.rejects(vm.runInContext('caricaDatiMensili()',ctx),e=>e.code==='synthetic_error');
    assert.equal(vm.runInContext('DPState.loadedMonthKey',ctx),null);
  }
});
test('date manuali validate e richiesta naturale report di ieri',()=> {
  assert.throws(()=>reports.validateDate('2026-02-30',NOW));
  assert.throws(()=>reports.validateDate('2026-10-06',NOW));
  assert.deepEqual(queue.command('mandami il report di ieri',NOW),{action:'report',date:'2026-10-04'});
  assert.deepEqual(queue.command('/report 2026-10-01',NOW),{action:'report',date:'2026-10-01'});
  assert.equal(queue.command('Come possiamo migliorare questo mese?',NOW),null);
});
test('accesso webhook: secret, proprietario, gruppo e deduplicazione',env(async()=> {
  const db=fakeDb();let nudges=0;
  const event={httpMethod:'POST',headers:{'X-Telegram-Bot-Api-Secret-Token':ENV.TELEGRAM_TARGET_WEBHOOK_SECRET},body:JSON.stringify({update_id:1,message:{chat:{type:'private',id:123},from:{id:123},text:'/report'}})};
  const deps={db,nudge:async()=>{nudges++;}};
  assert.equal((await webhook.handler({...event,headers:{}},deps)).statusCode,403);
  const alien=JSON.parse(event.body);alien.message.from.id=456;
  await webhook.handler({...event,body:JSON.stringify(alien)},deps);assert.equal(db.tables.mirox_target_jobs,undefined);
  const group=JSON.parse(event.body);group.message.chat.type='group';
  await webhook.handler({...event,body:JSON.stringify(group)},deps);assert.equal(nudges,0);
  assert.equal((await webhook.handler(event,deps)).statusCode,200);
  await webhook.handler(event,deps);assert.equal(nudges,1);assert.equal(db.tables.mirox_target_jobs.length,1);
}));
test('guard production e HMAC: Target resta spento senza configurazione e su preview',env(async()=> {
  assert.equal(telegram.configured(),true);
  assert.equal(telegram.configured({...ENV,BRANCH:'preview'}),false);
  assert.equal(telegram.configured({...ENV,CONTEXT:'deploy-preview'}),false);
  assert.equal(telegram.configured({...ENV,TARGET_ENABLED:'false'}),false);
  const body=JSON.stringify({ts:Date.now()});
  assert.equal(telegram.verify(body,telegram.sign(body)),true);
  assert.equal(telegram.verify(body+' ',telegram.sign(body)),false);
  assert.equal(telegram.verify(body,telegram.sign(body),Date.now()+600000),false);
  assert.equal((await worker.handler({httpMethod:'POST',body,headers:{}})).statusCode,403);
  process.env.TARGET_ENABLED='false';
  assert.equal(JSON.parse((await cron.handler({httpMethod:'POST'})).body).skipped,true);
}));
test('cron deduplica la sera e esclude domeniche/festivi',env(async()=> {
  const db=fakeDb();let nudges=0;const deps={db,now:NOW,nudge:async()=>{nudges++;}};
  await cron.handler({},deps);await cron.handler({},deps);
  assert.equal(db.tables.mirox_target_jobs.length,1);assert.equal(nudges,2);
  const empty=fakeDb();await cron.handler({},{...deps,db:empty,now:new Date('2026-12-08T18:45:00Z')});
  assert.equal(empty.tables.mirox_target_jobs.length,0);
}));
test('coda: tre messaggi ordinati, checkpoint, memoria e niente duplicati',env(async()=> {
  const db=fakeDb();await queue.enqueue(db,{key:'day',chat:'123',tipo:'report',payload:{data:'2026-10-05'}});
  const sent=[],p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW);
  await queue.processQueue(db,{pause:fastPause,read:async()=>p,send:async text=>sent.push(text)});
  assert.equal(sent.length,3);assert.match(sent[0],/Vendite/);assert.match(sent[1].text,/Call Center/);assert.match(sent[2].text,/Avanzamento/);assert.equal(sent[1].type,'photo');assert.equal(sent[2].type,'photo');
  assert.equal(db.tables.mirox_target_jobs[0].inviati,3);assert.equal(db.tables.mirox_target_jobs[0].stato,'inviato');
  await queue.processQueue(db,{pause:fastPause,send:async()=>assert.fail('doppio invio')});
  assert.equal(db.tables.mirox_target_sessioni[0].conversazione.length,3);
}));
test('coda: 429 riprende dal messaggio mancante, errore ambiguo sospende',env(async()=> {
  const db=fakeDb();await queue.enqueue(db,{key:'retry',chat:'123',tipo:'report',payload:{data:'2026-10-05'}});
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW);let calls=0;
  await queue.processQueue(db,{pause:fastPause,read:async()=>p,send:async()=> {calls++;if(calls===2){const e=new Error('telegram_429');e.retryable=true;throw e;}}});
  assert.equal(db.tables.mirox_target_jobs[0].inviati,1);
  db.tables.mirox_target_jobs[0].next_attempt_at='2020-01-01T00:00:00Z';
  const remaining=[];await queue.processQueue(db,{pause:fastPause,send:async text=>remaining.push(text)});
  assert.equal(remaining.length,2);assert.match(remaining[0].text,/Call Center/);
  await queue.enqueue(db,{key:'uncertain',chat:'123',tipo:'dialogo',payload:{testo:'/start'}});
  await queue.processQueue(db,{pause:fastPause,send:async()=>{const e=new Error('telegram_ambiguous');e.ambiguous=true;throw e;}});
  assert.equal(db.tables.mirox_target_jobs[1].stato,'incerto');
  await queue.processQueue(db,{pause:fastPause,send:async()=>assert.fail('retry ambiguo')});
}));
test('claim della sessione impedisce due worker e checkpoint perso non viene reinviato',env(async()=> {
  const db=fakeDb();await queue.enqueue(db,{key:'one',chat:'123',tipo:'dialogo',payload:{testo:'/start'}});
  let started,release;const began=new Promise(r=>started=r),hold=new Promise(r=>release=r);
  const first=queue.processQueue(db,{pause:fastPause,send:async()=>{started();await hold;}});await began;
  assert.deepEqual(await queue.processQueue(db),{busy:true});release();await first;
  await queue.enqueue(db,{key:'lost',chat:'123',tipo:'dialogo',payload:{testo:'/start'}});
  Object.assign(db.tables.mirox_target_jobs[1],{stato:'in_corso',in_flight:true,messaggi:['test']});
  await queue.processQueue(db,{pause:fastPause,send:async()=>assert.fail('doppio invio dopo crash')});
  assert.equal(db.tables.mirox_target_jobs[1].stato,'incerto');
}));
test('Telegram: testo lungo conservato integralmente in un solo allegato; errore rete ambiguo',env(async()=> {
  let captured;const text='a'.repeat(5000);
  await telegram.send(text,async(url,opts)=>{captured={url,opts};return {ok:true,json:async()=>({ok:true,result:{message_id:1}})};});
  assert.match(captured.url,/sendDocument$/);assert.equal(await captured.opts.body.get('document').text(),text);
  await assert.rejects(telegram.send('ciao',async()=>{throw new Error('network');}),e=>e.ambiguous===true);
}));
test('dialogo Responses: memoria, dati freschi, tool read-only e confronto su due date',env(async()=> {
  let calls=0;const reads=[],requests=[];
  const fetcher=async(url,opts)=> {
    assert.equal(opts.headers.Authorization,'Bearer synthetic-target-openai');
    requests.push(JSON.parse(opts.body));calls++;
    const output=calls<3?[{type:'function_call',name:'leggi_report',call_id:'c'+calls,arguments:JSON.stringify({data:calls===1?'2026-10-05':'2026-10-04'})}]:[{type:'message',content:[{type:'output_text',text:'Oggi il totale è maggiore di ieri.'}]}];
    return {ok:true,json:async()=>({status:'completed',output})};
  };
  const answer=await dialogue.reply(null,'Confronta oggi e ieri',[{role:'user',content:'Parliamo di chiamate'}],{now:NOW,fetcher,read:async date=>{reads.push(date);return {totale:3};}});
  assert.match(answer,/maggiore/);assert.deepEqual(reads,['2026-10-05','2026-10-04']);
  assert.equal(requests[0].store,false);assert.deepEqual(requests[0].tools.map(t=>t.name),['leggi_report','invia_report']);
  assert.equal(requests[2].input.filter(i=>i.type==='function_call_output').length,2);
  assert.equal(requests[0].input[0].content,'Parliamo di chiamate');
}));
test('OpenAI dedicata: vocali Target e nessun fallback sulla chiave Guardian',env(async()=> {
  const file={bytes:new Uint8Array([1,2,3]),mimeType:'audio/ogg',filename:'vocale.ogg'};
  let called=0;
  const fetcher=async(url,opts)=> {
    called++;assert.match(url,/audio\/transcriptions$/);
    assert.equal(opts.headers.Authorization,'Bearer synthetic-target-openai');
    assert.equal(opts.body.get('model'),'gpt-transcribe');
    assert.equal(opts.body.get('languages[]'),'it');
    assert.match(opts.body.get('prompt'),/MIROX AI - Target/);
    assert.doesNotMatch(opts.body.get('prompt'),/Guardian/);
    return {ok:true,json:async()=>({text:'Come vanno le vendite?'})};
  };
  assert.equal(await dialogue.transcribe(file,fetcher),'Come vanno le vendite?');
  assert.equal(called,1);
  delete process.env.OPENAI_TARGET_API_KEY;
  await assert.rejects(dialogue.transcribe(file,()=>assert.fail('chiave Guardian usata')),/openai_target_not_configured/);
  await assert.rejects(dialogue.reply(null,'ciao',[],{fetcher:()=>assert.fail('chiave Guardian usata')}),/openai_target_not_configured/);
}));
test('schema Target server-only: niente alterazione di tabelle CC o RPC esistenti',()=> {
  const sql=fs.readFileSync(require('node:path').join(__dirname,'../database/20261005185700_mirox_ai_target.sql'),'utf8');
  assert.match(sql,/ENABLE ROW LEVEL SECURITY/g);assert.match(sql,/FROM PUBLIC,anon,authenticated/);
  assert.match(sql,/TO service_role/);assert.doesNotMatch(sql,/ALTER TABLE public\.(profili|chiamate|appuntamenti|anagrafica)\b|SECURITY DEFINER|CREATE.*FUNCTION/i);
});
test('renderer browser usa lo stesso motore e conserva le sezioni Standard/P.IVA',()=> {
  const html=fs.readFileSync(require('node:path').join(__dirname,'../moduli/dashboard_pezzi.html'),'utf8');
  const script=[...html.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const sb'));
  const nodes=new Map();
  const document={getElementById(id){if(!nodes.has(id)) nodes.set(id,{innerHTML:'',textContent:''});return nodes.get(id);}};
  const ctx=vm.createContext({db:{},document,MiroxDashboardReport:core,MiroxSafe:{escapeHtml:v=>String(v??'')}});
  vm.runInContext(script.split('(function init()')[0],ctx);
  const f=fixture(),state=reports.monthlyState(f.vendita_contratti,f.gara_metriche,f.gara_obiettivi_mensili,f.profili,{fisso:f.post_vendita_controllo_fissi,energia:f.post_vendita_controllo_lg,allarmi:f.post_vendita_controllo_allarmi},[f.vendita_contratti.find(c=>c.id==='e')],2026,10);
  Object.assign(vm.runInContext('DPState',ctx),state);
  vm.runInContext("isoOggi = () => '2026-10-05'; renderAvanzamento();",ctx);
  const output=nodes.get('tabContentAvanzamento').innerHTML;
  assert.match(output,/>Avanzamento<\/h3>/);assert.match(output,/>Avanzamento P\.IVA<\/h3>/);
  assert.match(output,/>IN RITARDO<\/td>/);assert.match(output,/>-3<\/td>/);
  assert.match(output,/>EXTRA GARA P\.IVA<\/td>/);
});
test('per una data storica del mese il mensile segue la pagina attuale, non inventa uno snapshot',async()=> {
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-01',NOW);
  assert.equal(p.vendite.totale,0);
  assert.equal(p.mensile.find(r=>r.nome==='Mobile').eccedenza,-3);
  assert.match(p.criteri,/non fotografia storica/);
});
test('checkpoint fallito dopo invio riuscito: stato incerto e nessun reinvio',env(async()=> {
  const db=fakeDb();await queue.enqueue(db,{key:'checkpoint',chat:'123',tipo:'dialogo',payload:{testo:'/start'}});
  db.fail=q=>q.action==='update'&&q.table==='mirox_target_jobs'&&q.values?.inviati===1;
  let count=0;await queue.processQueue(db,{pause:fastPause,send:async()=>{count++;}});
  assert.equal(db.tables.mirox_target_jobs[0].stato,'incerto');assert.equal(count,1);
  db.fail=null;await queue.processQueue(db,{send:async()=>assert.fail('reinvio di messaggio gia consegnato')});
}));
test('retry in attesa conserva ordine del dialogo, senza far passare i messaggi successivi',env(async()=> {
  const db=fakeDb();await queue.enqueue(db,{key:'first',chat:'123',tipo:'dialogo',payload:{testo:'/start'}});
  await queue.enqueue(db,{key:'second',chat:'123',tipo:'dialogo',payload:{testo:'Perche oggi siamo indietro?'}});
  db.tables.mirox_target_jobs[0].next_attempt_at='2099-01-01T00:00:00Z';
  const result=await queue.processQueue(db,{send:async()=>assert.fail('ordine saltato'),reply:async()=>assert.fail('conversazione fuori ordine')});
  assert.equal(result.completed,0);
}));

test('impaginazione: vendite spaziate, categorie senza pezzi escluse e tre formati compatibili',async()=> {
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW);
  p.vendite.categorie.push({nome:'Seconda categoria',totale:2,operatori:{Anna:1,Luca:1}},{nome:'Categoria a zero',totale:0,operatori:{Anna:0}});p.vendite.totale=3;
  const messages=reports.formatReportMessages(p);
  assert.match(messages[0],/TOTALE GIORNATA: 3 pezzi/);
  assert.match(messages[0],/MIRKO: 1\n\nSeconda categoria\nTotale: 2 pezzi\n  Anna: 1\n  Luca: 1/);
  assert.doesNotMatch(messages[0],/Categoria a zero/);
  assert.deepEqual(messages.map(m=>typeof m==='string'?'text':m.type),['text','image','image']);
  assert.equal(telegram.prepareMessage('vecchio job testuale'),'vecchio job testuale');
});
test('immagini: PNG reali, nomi escapati, spostamenti e valori mensili senza inventare obiettivi',async()=> {
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW);
  p.chiamate.operatori[0].nome='<image href="https://example.test"/> & operatore con nome molto lungo';
  p.mensile=[{nome:'Ritardo',punteggio:2.5,obiettivo:10,andamento:'IN RITARDO',eccedenza:-2},{nome:'Positivo',punteggio:6,obiettivo:10,andamento:'IN LINEA',eccedenza:3},{nome:'Raggiunto',punteggio:10,obiettivo:10,andamento:'RAGGIUNTO',eccedenza:null},{nome:'Assente',punteggio:0,obiettivo:0,andamento:'OBIETTIVO NON CONFIGURATO',eccedenza:null}];
  const messages=reports.formatReportMessages(p);
  assert.match(messages[1].svg,/&lt;image/);assert.match(messages[1].svg,/href=&quot;/);assert.doesNotMatch(messages[1].svg,/<image\b/);
  assert.match(messages[1].svg,/Spostamenti complessivi: 1/);
  assert.match(messages[2].svg,/>-2<\/text>/);assert.match(messages[2].svg,/>\+3<\/text>/);
  assert.match(messages[2].svg,/1 categoria senza obiettivo/);assert.match(messages[2].svg,/RAGGIUNTO/);
  assert.match(messages[2].svg,/#ae3439/);assert.match(messages[2].svg,/#137547/);
  for(const message of messages.slice(1)) {
    const photo=telegram.prepareMessage(message);
    assert.equal(photo.bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
    assert.equal(photo.bytes.readUInt32BE(16),message.width);assert.equal(photo.bytes.readUInt32BE(20),message.height);
  }
  assert.throws(()=>telegram.prepareMessage({...messages[1],svg:'<svg><image href="https://example.test"/></svg>'}),/target_image_invalid/);
  assert.throws(()=>telegram.prepareMessage({...messages[1],height:50001}),/target_image_invalid/);
});
test('Telegram: foto PNG e report fuori limiti in un singolo documento PNG',env(async()=> {
  const image={type:'photo',bytes:Buffer.from('synthetic PNG'),width:960,height:2600,filename:'report.png',caption:'Andamento mensile',text:'Alternativa testuale'};
  const capture=async(url,opts)=>{assert.equal(opts.body.get('caption'),image.caption);assert.equal(opts.body.get('chat_id'),'123');const name=url.endsWith('sendPhoto')?'photo':'document';assert.equal(opts.body.get(name).type,'image/png');assert.equal(opts.body.get(name).name,'report.png');assert.equal(await opts.body.get(name).text(),'synthetic PNG');return {ok:true,json:async()=>({ok:true,result:{message_id:1}})};};
  const methods=[];const fetcher=async(url,opts)=>{methods.push(url.split('/').pop());return capture(url,opts);};
  await telegram.send(image,fetcher);await telegram.send({...image,height:10000},fetcher);
  assert.deepEqual(methods,['sendPhoto','sendDocument']);
}));
test('rasterizzazione fallita prima del checkpoint: retry sicuro senza duplicare le vendite',env(async()=> {
  const db=fakeDb();await queue.enqueue(db,{key:'render-fails',chat:'123',tipo:'report',payload:{data:'2026-10-05'}});
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW),sent=[];
  await queue.processQueue(db,{read:async()=>p,pause:fastPause,prepareMessage:m=>{if(typeof m!=='string')throw new Error('target_image_fonts_missing');return m;},send:async m=>sent.push(m)});
  const job=db.tables.mirox_target_jobs[0];assert.equal(job.inviati,1);assert.equal(job.in_flight,false);assert.equal(job.stato,'in_coda');assert.equal(sent.length,1);
  job.next_attempt_at='2020-01-01T00:00:00Z';
  await queue.processQueue(db,{pause:fastPause,read:async()=>assert.fail('snapshot riletto'),send:async m=>sent.push(m)});
  assert.equal(sent.length,3);assert.equal(job.stato,'inviato');
  const history=db.tables.mirox_target_sessioni[0].conversazione;
  assert.ok(history.every(m=>typeof m.content==='string'));assert.doesNotMatch(JSON.stringify(history),/<svg|89504e47|font-family/);
}));
test('comandi singoli mantengono il formato testo/foto nelle richieste manuali',env(async()=> {
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW),db=fakeDb();
  for(const [action,type] of [['vendite','string'],['chiamate','object'],['mese','object']]) {
    const prepared=await queue.prepare(db,{tipo:'dialogo',payload:{testo:`/${action}`}},{conversazione:[],updated_at:NOW.toISOString()},{now:NOW,read:async()=>p});
    assert.equal(prepared.messages.length,1);assert.equal(typeof prepared.messages[0],type);
  }
}));

test('richiesta segnalata e varianti naturali: tre report originali senza sintesi AI',env(async()=> {
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW);
  for(const text of ['Rimandami il report completo di oggi (tutti e 3)','Inviami tutti i report aggiornati di oggi!','Reinviami il report completo di ieri (tutti e tre).','Report di oggi']) {
    const expected=/ieri/.test(text)?'2026-10-04':'2026-10-05';
    assert.deepEqual(queue.command(text,NOW),{action:'report',date:expected});
    const prepared=await queue.prepare(fakeDb(),{tipo:'dialogo',payload:{testo:text}},{conversazione:[],updated_at:NOW.toISOString()},{now:NOW,read:async date=>{assert.equal(date,expected);return p;},reply:async()=>assert.fail('richiesta trasformata in sintesi AI')});
    assert.deepEqual(prepared.messages.map(m=>typeof m==='string'?'text':m.type),['text','image','image']);
  }
  assert.equal(queue.command('Non rimandami il report, spiegami il ritardo',NOW),null);
  assert.equal(queue.command('Spiegami il report completo di oggi',NOW),null);
  assert.throws(()=>queue.command('Rimandami il report completo del 2026-02-30 (tutti e 3)',NOW));
}));
test('dialogo: invia_report restituisce intento validato e la coda genera i formati originali',env(async()=> {
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW);
  for(const [tipo,expected] of [['report',['text','image','image']],['vendite',['text']],['chiamate',['image']],['mese',['image']]]) {
    let calls=0,reads=0;
    const reply=(db,text,history)=>dialogue.reply(db,text,history,{now:NOW,read:async()=>assert.fail('dati mandati al modello per generare report'),fetcher:async(url,opts)=> {
      calls++;const body=JSON.parse(opts.body);assert.equal(body.tools[1].strict,true);assert.equal(body.parallel_tool_calls,false);
      return {ok:true,json:async()=>({status:'completed',output:[{type:'function_call',name:'invia_report',call_id:'send1',arguments:JSON.stringify({data:'2026-10-05',tipo})}]})};
    }});
    const prepared=await queue.prepare(fakeDb(),{tipo:'dialogo',payload:{testo:'Per favore puoi farmi arrivare il riepilogo che ti ho chiesto?'}},{conversazione:[],updated_at:NOW.toISOString()},{now:NOW,read:async()=>{reads++;return p;},reply});
    assert.deepEqual(prepared.messages.map(m=>typeof m==='string'?'text':m.type),expected);assert.equal(calls,1);assert.equal(reads,1);
  }
}));
test('dialogo: invio con data/tipo/tool non validi non crea un report',env(async()=> {
  for(const [name,args] of [['invia_report',{data:'2026-10-06',tipo:'report'}],['invia_report',{data:'2026-10-05',tipo:'clienti'}],['invia_report',{data:'2026-10-05',tipo:'report',chat_id:'456'}],['invia_a_tutti',{data:'2026-10-05',tipo:'report'}]]) {
    let calls=0;
    const result=await dialogue.reply(null,'Vorrei i report',[],{now:NOW,read:async()=>assert.fail('lettura per tool invalido'),fetcher:async(url,opts)=> {
      const body=JSON.parse(opts.body);calls++;
      if(calls===2) {assert.match(body.input.at(-1).output,/Dati non disponibili/);return {ok:true,json:async()=>({status:'completed',output:[{type:'message',content:[{type:'output_text',text:'Serve una data e un tipo di report validi.'}]}]})};}
      return {ok:true,json:async()=>({status:'completed',output:[{type:'function_call',name,call_id:'bad',arguments:JSON.stringify(args)}]})};
    }});
    assert.equal(typeof result,'string');assert.equal(calls,2);
  }
  await assert.rejects(queue.prepare(fakeDb(),{tipo:'dialogo',payload:{testo:'Vorrei i riepiloghi'}},{conversazione:[],updated_at:NOW.toISOString()},{now:NOW,reply:async()=>({report:{data:'2026-10-05',tipo:'altro'}}),read:async()=>assert.fail('tipo invalido')}),/target_report_intent_invalid/);
}));
test('richiesta naturale: coda invia tre messaggi e al retry conserva snapshot e memoria testuale',env(async()=> {
  const db=fakeDb(),text='Rimandami il report completo di oggi (tutti e 3)';
  await queue.enqueue(db,{key:'natural',chat:'123',tipo:'dialogo',payload:{testo:text}});
  const p=await reports.buildReports(fakeDb(fixture()),'2026-10-05',NOW);let calls=0;
  await queue.processQueue(db,{now:NOW,pause:fastPause,read:async()=>p,reply:async()=>assert.fail('AI sul percorso diretto'),send:async()=>{calls++;if(calls===3){const e=new Error('telegram_429');e.retryable=true;throw e;}}});
  const job=db.tables.mirox_target_jobs[0];assert.equal(job.inviati,2);assert.equal(job.stato,'in_coda');job.next_attempt_at='2020-01-01T00:00:00Z';
  await queue.processQueue(db,{now:NOW,pause:fastPause,read:async()=>assert.fail('rilettura snapshot'),reply:async()=>assert.fail('seconda interpretazione'),send:async m=>{calls++;assert.equal(m.type,'photo');assert.match(m.text,/Avanzamento/);}});
  assert.equal(calls,4);assert.equal(job.stato,'inviato');
  const history=db.tables.mirox_target_sessioni[0].conversazione;assert.equal(history[0].content,text);assert.equal(history.length,4);assert.ok(history.every(m=>typeof m.content==='string'));
}));

for(const period of ['2026-11','2026-12','2027-01','2100-12']) test(`uscita Vincenzo ${period}: tre schede/PNG/Target senza scheda o produzione cessata, dati conservati`,async()=>{
 const db=fakeDb(periodFixture(period)),before=JSON.stringify(db.tables);
 // Anche un alias del cessato e un profilo ancora attivo non devono riapparire.
 db.tables.profili.push({id:'alias-vincenzo',nome:'Alias storico',attivo:true,alias_di:VINCENZO});
 db.tables.vendita_contratti.push(contract('alias-cessato','Mobile',{operatore_id:'alias-vincenzo',cluster_cliente:'Business',data_contratto:period+'-05T12:00:00Z'}));
 const snapshot=JSON.stringify(db.tables),{ctx,nodes}=pageContext('moduli/dashboard_pezzi.html',db);
 const state=vm.runInContext('DPState',ctx);Object.assign(state,{anno:Number(period.slice(0,4)),mese:Number(period.slice(5)),dataSelezionata:period+'-05'});
 await ctx.caricaDatiMensili();await ctx.caricaDay();vm.runInContext('renderGare(); renderAvanzamento();',ctx);
 for(const id of ['pezziTable','tabContentGare','tabContentAvanzamento']) assert.doesNotMatch(nodes.get(id).innerHTML,/Vincenzo|Francesca/i);
 assert.deepEqual(core.dayOperators(period),['MATTEO','MIRKO','CEREA']);
 for(const id of [VINCENZO,FRANCESCA]) assert.equal(core.valutaGara(teamMetric,{...teamGoal,anno:2026,mese:11},state.contrattiMese,id,state.resolveOperatore,period).ammissibile,false);
 const team=core.valutaGara(teamMetric,teamGoal,state.contrattiMese,'op',state.resolveOperatore,period);
 assert.equal(team.attualeSquadra,48,'la produzione cessata e i suoi alias non alimentano i bonus squadra');
 const p=await reports.buildReports(db,period+'-05',new Date('2101-01-01T12:00:00Z'));
 assert.equal(p.vendite.totale,49);assert.equal(p.mensile.find(r=>r.nome==='Mobile').pezzi,49);
 assert.equal(JSON.stringify(db.tables),snapshot);assert.ok(before.includes(VINCENZO));
 assert.equal(core.reportProfiles([{id:'omonimo',nome:'Vincenzo',attivo:true}],period).length,1,'identità per UUID, non per nome');
 const admin=pageContext('admin-gare.html',db);const a=vm.runInContext('State',admin.ctx);Object.assign(a,{anno:Number(period.slice(0,4)),mese:Number(period.slice(5))});
 await admin.ctx.loadOperatori();await assert.rejects(admin.ctx.upsertObiettivo(1,VINCENZO,{obiettivo:35}),/fuori dal periodo/);
});
