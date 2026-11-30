'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { createRequire } = require('node:module');
const Webhook = require('../netlify/functions/_lib/energia-webhook');
const { handler: background } = require('../netlify/functions/energia-webhook-background');
const { handler: cron } = require('../netlify/functions/cron-verifica-contratti');

const actor = '00000000-0000-4000-8000-000000000001';
const jobId = '00000000-0000-4000-8000-000000000002';
const env = {
  GROKBOT_ENERGIA_WEBHOOK_URL: 'https://example.test/automation',
  GROKBOT_ENERGIA_WEBHOOK_KEY: 'fixture-secret-do-not-log',
  GROKBOT_ENERGIA_WEBHOOK_ENABLED: 'true'
};
const validCsv = 'Proposta di Contratto;Codice Fiscale;Partita Iva;POD/PDR;Stato;Tipo Richiesta\n' +
  '0007;RSSMRA80A01H501U;;IT001E12345678;Nuovo;Voltura';

function loadHandler(file, mocks, quiet = console) {
  const filename = path.resolve(__dirname, '../netlify/functions', file);
  const module = { exports: {} };
  const requireFromHandler = createRequire(filename);
  vm.runInNewContext(fs.readFileSync(filename, 'utf8'), {
    module, exports: module.exports, console: quiet,
    process: { env: { SUPABASE_URL: 'https://example.test', SUPABASE_SERVICE_ROLE_KEY: 'fixture-db' } },
    require: name => Object.hasOwn(mocks, name) ? mocks[name] : requireFromHandler(name)
  });
  return module.exports.handler;
}

function logs() {
  const entries = [];
  return { entries, logger: { info: line => entries.push(JSON.parse(line)) } };
}

test('solo l’import condiviso Energia riuscito usa la transazione con coda e ID autenticato', async () => {
  const calls = [];
  const { entries, logger } = logs();
  let fail = false;
  let settings = env;
  const db = {
    async rpc(name, args) {
      calls.push({ name, args });
      return fail ? { error: { message: 'rollback' } } : { data: { in_attesa_verifica: 2, errore_csv: 0 } };
    }
  };
  const handler = loadHandler('gestisci-controllo-lg.js', {
    './_lib/require-auth': { getAdminClient: () => db, requireAuth: async () => ({ ok: true, profilo: { id: actor, alias_di: jobId } }) },
    './_lib/energia-webhook': { configuration: () => Webhook.configuration(settings), log: line => Webhook.log(line, logger) }
  }, { error() {} });
  const send = (action, csv) => handler({ httpMethod: 'POST', body: JSON.stringify({ action, csv, imported_by: jobId }) });

  const result = await send('import_shared_csv', validCsv);
  assert.equal(result.statusCode, 200);
  assert.equal(calls[0].name, 'vendita_energia_importa_csv_con_webhook');
  assert.equal(calls[0].args.p_autore, actor);
  assert.equal(JSON.parse(result.body).righe, 1);

  assert.equal((await send('import_shared_csv', 'CSV non valido')).statusCode, 400);
  assert.equal((await send('import_mobile_csv', validCsv)).statusCode, 400);
  assert.equal((await send('import_fisso_csv', validCsv)).statusCode, 400);
  assert.equal((await send('import_cb_csv', validCsv)).statusCode, 400);
  assert.equal(calls.length, 1);

  assert.equal((await send('import_tipo_pratica', validCsv)).statusCode, 200);
  assert.equal(calls[1].name, 'vendita_energia_importa_tipi');
  fail = true;
  assert.equal((await send('import_shared_csv', validCsv)).statusCode, 500);
  assert.equal(calls.length, 3);
  assert.deepEqual(entries, []);

  fail = false;
  settings = { ...env, GROKBOT_ENERGIA_WEBHOOK_ENABLED: 'false' };
  assert.equal((await send('import_shared_csv', validCsv)).statusCode, 200);
  assert.equal(calls[3].name, 'vendita_energia_importa_csv');
  settings = { ...env, GROKBOT_ENERGIA_WEBHOOK_KEY: '' };
  assert.equal((await send('import_shared_csv', validCsv)).statusCode, 200);
  assert.equal(calls[4].name, 'vendita_energia_importa_csv');
  assert.deepEqual(entries.map(e => e.esito), ['disattivato', 'configurazione_mancante']);
  assert.ok(!JSON.stringify(entries).includes(env.GROKBOT_ENERGIA_WEBHOOK_KEY));
});

test('il cron riusa il tick esistente anche in modalità spenta e il worker firma, attende e ritenta', async () => {
  const imported = Date.parse('2026-07-10T21:12:00.016Z');
  let runAt = imported + 300_000;
  let now = runAt - 20_000;
  let gone = false;
  let attempt = 0;
  const wakes = [];
  const posts = [];
  const { entries, logger } = logs();
  const db = {
    from(table) {
      if (table === 'vendita_verifica_config') return {
        select() { return this; }, eq() { return this; },
        async single() { return { data: { modalita: 'spenta' } }; }
      };
      assert.equal(table, 'vendita_energia_webhook');
      return {
        select() { return this; }, order() { return this; }, limit() { return this; },
        async maybeSingle() { return { data: gone ? null : { run_at: new Date(runAt).toISOString() } }; }
      };
    },
    async rpc(name, args) {
      if (name === 'vendita_energia_webhook_claim') {
        assert.ok(now >= runAt);
        attempt++;
        return { data: {
          id: jobId, claim_token: String(attempt), attempts: attempt,
          imported_at: new Date(imported).toISOString(), imported_by: actor,
          rows_imported: 12, pratiche_in_attesa_verifica: 6
        } };
      }
      assert.equal(name, 'vendita_energia_webhook_finish');
      assert.deepEqual(args, { p_id: jobId, p_token: String(attempt), p_success: attempt === 3 });
      if (attempt < 3) runAt = now + (attempt === 1 ? 30_000 : 120_000);
      else gone = true;
      return { data: true };
    }
  };
  const secret = 'fixture-hmac';
  const wake = async (url, request) => {
    assert.equal(new URL(url).pathname, '/.netlify/functions/energia-webhook-background');
    wakes.push({ httpMethod: request.method, headers: request.headers, body: request.body });
    return { status: 202 };
  };
  const tick = () => cron({}, { db, energiaWebhook: { env, secret, now: () => now, fetch: wake, logger } });
  const deps = {
    db, env, secret, logger, now: () => now, wait: async ms => { now += ms; },
    timeout(ms) {
      assert.equal(ms, 10_000);
      return attempt === 1 ? AbortSignal.abort() : AbortSignal.timeout(ms);
    },
    async fetch(url, request) {
      posts.push({ now, url, request });
      if (attempt === 1) throw new Error('private response: ' + env.GROKBOT_ENERGIA_WEBHOOK_KEY);
      return { status: attempt === 2 ? 503 : 204 };
    }
  };

  assert.equal((await background({ httpMethod: 'POST', body: '{}' }, deps)).statusCode, 403);
  assert.equal((await tick()).statusCode, 200);
  assert.equal(wakes.length, 1);
  assert.equal(posts.length, 0);
  assert.equal((await background(wakes[0], deps)).statusCode, 200);
  assert.equal(posts.length, 2);
  now += 60_000;
  await tick();
  assert.equal(wakes.length, 2);
  await background(wakes[1], deps);
  assert.deepEqual(posts.map(p => p.now - imported), [300_000, 330_000, 450_000]);
  await tick();
  assert.equal(wakes.length, 2);
  for (const { url, request } of posts) {
    assert.equal(url, env.GROKBOT_ENERGIA_WEBHOOK_URL);
    assert.equal(request.method, 'POST');
    assert.equal(request.redirect, 'manual');
    assert.equal(request.headers['Content-Type'], 'application/json');
    assert.equal(request.headers.Authorization, 'Bearer ' + env.GROKBOT_ENERGIA_WEBHOOK_KEY);
    assert.equal(request.headers['Idempotency-Key'], jobId);
    assert.deepEqual(JSON.parse(request.body), {
      event: 'csv_energia_importato', imported_at: '2026-07-10T23:12:00.016+02:00', imported_by: actor,
      rows_imported: 12, pratiche_in_attesa_verifica: 6
    });
  }
  assert.deepEqual(entries.map(log => [log.tentativo, log.esito]), [
    [1, 'avviato'], [1, 'timeout'], [2, 'avviato'], [2, 503], [3, 'avviato'], [3, 204]
  ]);
  assert.ok(entries.every(log => Number.isFinite(Date.parse(log.at))));
  assert.ok(!JSON.stringify(entries).includes(env.GROKBOT_ENERGIA_WEBHOOK_KEY));
});

test('cron disattivato evita accesso alla coda e configurazioni incomplete non inviano', async () => {
  assert.equal(Webhook.configuration({}).skip, 'disattivato');
  assert.equal(Webhook.configuration({ ...env, CONTEXT: 'deploy-preview' }).skip, 'disattivato');
  assert.equal(Webhook.configuration({ ...env, GROKBOT_ENERGIA_WEBHOOK_URL: 'http://example.test' }).skip, 'configurazione_non_valida');
  for (const settings of [{}, { ...env, GROKBOT_ENERGIA_WEBHOOK_URL: '' }]) {
    await Webhook.recover(null, { env: settings, fetch: assert.fail, logger: { info: assert.fail } });
  }
});

test('prova Admin usa il profilo fresco, payload di test e risultato HTTP senza dati segreti', async () => {
  const { entries, logger } = logs();
  const outbound = [];
  let cfg = env;
  let session = true;
  let active = true;
  const filters = new Map();
  const db = { from(table) {
    assert.equal(table, 'profili');
    return {
      select() { return this; }, eq(key, value) { filters.set(key, value); return this; },
      async maybeSingle() { return { data: active ? { id: actor } : null }; }
    };
  } };
  const handler = loadHandler('admin-vendita-config.js', {
    '@supabase/supabase-js': { createClient: () => db },
    './_lib/require-auth': { requireAuth: async (_, options) => {
      assert.equal(options.adminOnly, true);
      return session ? { ok: true, user: { id: actor } } : { ok: false, status: 403 };
    } },
    './_lib/energia-webhook': {
      configuration: () => Webhook.configuration(cfg),
      log: line => Webhook.log(line, logger),
      sendTest: (config, id) => Webhook.sendTest(config, id, { logger, async fetch(url, request) {
        outbound.push({ url, ...request });
        return { status: 202 };
      } })
    }
  });
  const request = { httpMethod: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action: 'test_energia_webhook', imported_by: jobId, rows_imported: 20 }) };

  session = false;
  assert.equal((await handler(request)).statusCode, 403);
  session = true;
  active = false;
  assert.equal((await handler(request)).statusCode, 403);
  active = true;
  cfg = {};
  assert.equal((await handler(request)).statusCode, 409);
  assert.equal(outbound.length, 0);
  cfg = env;
  const result = await handler(request);
  assert.equal(result.statusCode, 200);
  assert.deepEqual(JSON.parse(result.body), { success: true, data: { status: 202 } });
  assert.deepEqual(Object.fromEntries(filters), { id: actor, ruolo: 'admin', attivo: true });
  assert.equal(outbound.length, 1);
  const body = JSON.parse(outbound[0].body);
  assert.match(body.imported_at, /[+]0[12]:00$/);
  assert.deepEqual(body, {
    event: 'test', imported_at: body.imported_at, imported_by: actor, rows_imported: 0, pratiche_in_attesa_verifica: 0
  });
  assert.ok(!JSON.stringify(entries).includes(env.GROKBOT_ENERGIA_WEBHOOK_KEY));
  assert.ok(!result.body.includes(env.GROKBOT_ENERGIA_WEBHOOK_KEY));
});

test('il pulsante Admin mostra la conferma e blocca un secondo click durante l’invio', async () => {
  const page = fs.readFileSync(path.resolve(__dirname, '../admin-vendita-config.html'), 'utf8');
  for (const script of page.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(script[1]);
  const start = page.indexOf('    const testEnergiaButton =');
  const end = page.indexOf("    document.getElementById('formBonusAssAnnuale')", start);
  const status = {};
  let click;
  const button = { disabled: false, addEventListener(event, callback) { click = callback; } };
  let calls = 0;
  let finish;
  vm.runInNewContext(page.slice(start, end), {
    document: { getElementById: id => id === 'btnTestEnergiaWebhook' ? button : status },
    apiAction: ({ action }) => {
      assert.equal(action, 'test_energia_webhook');
      calls++;
      return new Promise(resolve => { finish = resolve; });
    }
  });
  const running = click();
  await click();
  assert.equal(calls, 1);
  assert.equal(button.disabled, true);
  finish({ status: 204 });
  await running;
  assert.equal(button.disabled, false);
  assert.match(status.textContent, /HTTP 204/);
});
