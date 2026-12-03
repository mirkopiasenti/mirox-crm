'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const Webhook = require('../netlify/functions/_lib/piu-sicuri-webhook');
const { handler: segnalazioni } = require('../netlify/functions/segnalazioni-piu-sicuri');
const { handler: callback } = require('../netlify/functions/segnalazioni-piu-sicuri-esito');

const REQUEST_ID = 'aaaaaaaa-beef-4444-8444-aaaaaaaaaaa1';
const CELLULARI = ['0000000000', '0000000001'];
const env = {
  CONTEXT: 'production', BRANCH: 'main',
  GROKBOT_PIU_SICURI_WEBHOOK_MODE: 'test',
  GROKBOT_PIU_SICURI_WEBHOOK_URL: 'https://example.test/piu-sicuri',
  GROKBOT_PIU_SICURI_WEBHOOK_KEY: 'test-sender-key',
  GROKBOT_PIU_SICURI_WEBHOOK_KEY_HEADER: 'X-Api-Key',
  GROKBOT_PIU_SICURI_CALLBACK_TOKEN: 'test-callback-token-only-used-by-the-tests'
};

function post(body, key) {
  return { httpMethod: 'POST', headers: key ? { Authorization: 'Bearer '+key } : {}, body: JSON.stringify(body) };
}

test('Più Sicuri: nuovo inserimento con ACL Segnalazioni, dati verificati e attivazione separata dal collaudo', async () => {
  const calls = [];
  const deps = {
    env,
    requireAuth: async (_, opts) => {
      assert.equal(opts.endpoint, 'segnalazioni-piu-sicuri');
      return { ok: true, user: { id: 'auth-user' }, profilo: { nome: 'Operatore reale', ruolo: 'operatore' } };
    },
    db: { async rpc(name, args) { calls.push({ name, args }); return { data: 7 }; } }
  };
  const entry = { action: 'crea', request_id: REQUEST_ID, codice_fiscale_piva: 'RSSMRA80A01H501U',
    ragione_sociale: 'Cliente sintetico', cellulari: CELLULARI, operatore: 'Ignora', dry_run: true };
  for (const [mode, enabled] of [['',false],['test',false],['attivo',true]]) {
    const result = await segnalazioni(post(entry), { ...deps, env: { ...env, GROKBOT_PIU_SICURI_WEBHOOK_MODE: mode } });
    assert.equal(result.statusCode, 200);
    assert.deepEqual(calls.at(-1), { name: 'segnalazioni_piu_sicuri_crea', args: {
      p_request_id: REQUEST_ID, p_autore: 'auth-user', p_operatore: 'Operatore reale', p_cf: entry.codice_fiscale_piva,
      p_ragione_sociale: entry.ragione_sociale, p_cellulari: CELLULARI, p_invia: enabled
    } });
  }
  for (const cellulari of [[], [1234567890], ['0000000000\n'], Array(2).fill(CELLULARI[0])]) {
    assert.equal((await segnalazioni(post({ ...entry, cellulari }), deps)).statusCode, 400);
  }
  assert.equal((await segnalazioni(post({action:'prova'}), deps)).statusCode, 403);
  const denied = await segnalazioni(post(entry), { ...deps, requireAuth: async()=>({ok:false,status:403,error:'Negato'}) });
  assert.equal(denied.statusCode, 403);
  assert.equal(calls.length, 3);
});

test('Più Sicuri: prova admin usa un riferimento separato e solo numeri sintetici scelti dal server', async () => {
  const deps = { env, requireAuth: async()=>({ok:true,user:{id:'admin'},profilo:{ruolo:'admin'}}), db: {
    from(name) {
      assert.equal(name, Webhook.TABLE);
      return { async insert(row) {
        assert.match(row.request_id, Webhook.UUID);
        assert.equal(row.segnalazione_id, undefined);
        assert.equal(row.dry_run, true);
        assert.deepEqual(row.cellulari, CELLULARI);
        return {};
      } };
    }
  } };
  const result = await segnalazioni(post({action:'prova',cellulari:['0000000009'],dry_run:false}), deps);
  assert.equal(result.statusCode, 202);
  const data = JSON.parse(result.body);
  assert.equal(data.segnalazione_id, 'test_'+data.request_id);
  assert.equal(data.dry_run, true);
});

test('Più Sicuri: il worker usa il webhook dedicato, 2xx come sola consegna e stesso ID al retry', async () => {
  const job = { request_id: REQUEST_ID, segnalazione_id: 7, cellulari: CELLULARI, dry_run: false, claim_token: 'lease' };
  const calls = [], payloads = [], logs = [];
  const deps = { env: { ...env, GROKBOT_PIU_SICURI_WEBHOOK_MODE: 'attivo' }, logger: { info: l=>logs.push(l) },
    async fetch(url, req) {
      assert.equal(url, env.GROKBOT_PIU_SICURI_WEBHOOK_URL);
      assert.equal(req.method, 'POST');
      assert.equal(req.redirect, 'manual');
      assert.equal(req.headers['X-Api-Key'], env.GROKBOT_PIU_SICURI_WEBHOOK_KEY);
      assert.equal(req.headers['Idempotency-Key'], REQUEST_ID);
      payloads.push(JSON.parse(req.body));
      return new Response(null, {status: payloads.length===1 ? 503 : 202});
    }
  };
  const db = { async rpc(name, args) {
    calls.push({ name, args });
    return { data: name.endsWith('_claim') ? [{ ...job, tentativi: calls.length === 1 ? 1 : 2 }] : null };
  } };
  await Webhook.recover(db, deps);
  await Webhook.recover(db, deps);
  const deliveries = calls.filter(c=>c.name.endsWith('_consegna'));
  assert.deepEqual(deliveries.map(c=>c.args.p_ok), [false, true]);
  assert.deepEqual(payloads, Array(2).fill({ event:'piu_sicuri_disattivazione_richiesta', request_id:REQUEST_ID,
    segnalazione_id:'seg_7', cellulari:CELLULARI, dry_run:false }));
  assert.ok(logs.every(log=>!log.includes(CELLULARI[0]) && !log.includes(env.GROKBOT_PIU_SICURI_WEBHOOK_KEY)));
  for (const disabled of [{...env, CONTEXT:'deploy-preview'}, {...env, GROKBOT_PIU_SICURI_CALLBACK_TOKEN:''}]) {
    await Webhook.recover({ rpc:()=>assert.fail('Nessuna coda attiva') }, {...deps, env:disabled});
  }
});

test('Più Sicuri: callback autenticato e risultato validato prima della scrittura', async () => {
  const token = env.GROKBOT_PIU_SICURI_CALLBACK_TOKEN;
  const body = { event:'piu_sicuri_disattivazione_esito', request_id:REQUEST_ID, segnalazione_id:'seg_7', dry_run:false,
    stato:'parziale', cellulari:[{numero:CELLULARI[0],esito:'gia_disattivato'}, {numero:CELLULARI[1],esito:'errore',motivo:'Sintetico'}] };
  const calls = [];
  let data = 'parziale';
  const deps = { env, db: { async rpc(name,args) { calls.push({name,args}); return {data}; } } };
  assert.equal((await callback(post(body,'wrong'), deps)).statusCode, 401);
  assert.equal((await callback(post(body,token), {...deps,env:{...env,CONTEXT:'deploy-preview'}})).statusCode, 401);
  for (const changed of [{dry_run:true}, {cellulari:[body.cellulari[0],body.cellulari[0]]}, {cellulari:[{numero:CELLULARI[0],esito:'ok'}]}]) {
    assert.equal((await callback(post({...body,...changed},token), deps)).statusCode, 400);
  }
  assert.equal(calls.length, 0);
  assert.equal((await callback(post(body,token), deps)).statusCode, 200);
  assert.deepEqual(calls[0], { name:'segnalazioni_piu_sicuri_esito', args:{
    p_id:REQUEST_ID,p_segnalazione:'seg_7',p_dry_run:false,p_stato:'parziale',
    p_esiti:{[CELLULARI[0]]:'gia_disattivato',[CELLULARI[1]]:'errore'}
  } });
  for (const [esito,code] of [['duplicato',200],['sconosciuto',404],['discordante',409]]) {
    data = esito;
    assert.equal((await callback(post(body,token), deps)).statusCode, code);
  }
});
