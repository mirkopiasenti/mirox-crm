'use strict';

const { createHmac, randomUUID, timingSafeEqual } = require('node:crypto');
const { setTimeout: wait } = require('node:timers/promises');

const WORKER_URL = 'https://mirox-crm.it/.netlify/functions/energia-webhook-background';
const LOOKAHEAD_MS = 65_000;
const POST_TIMEOUT_MS = 10_000;
const TABLE = 'vendita_energia_webhook';
const rome = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Rome', timeZoneName: 'longOffset',
  year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23'
});

function configuration(env = process.env) {
  if (env.MIROX_DEPLOY_ENV === 'staging' || env.BRANCH && env.BRANCH !== 'main' ||
      env.CONTEXT && env.CONTEXT !== 'production' ||
      env.GROKBOT_ENERGIA_WEBHOOK_ENABLED?.trim().toLowerCase() !== 'true') {
    return { skip: 'disattivato' };
  }
  const key = env.GROKBOT_ENERGIA_WEBHOOK_KEY?.trim();
  if (!key || !env.GROKBOT_ENERGIA_WEBHOOK_URL?.trim()) return { skip: 'configurazione_mancante' };
  try {
    const url = new URL(env.GROKBOT_ENERGIA_WEBHOOK_URL.trim());
    if (url.protocol === 'https:' && !url.username && !url.password && /^[\x21-\x7e]+$/.test(key)) {
      return { url: url.href, key };
    }
  } catch { /* La configurazione non compare nei log. */ }
  return { skip: 'configurazione_non_valida' };
}

function log(fields, logger = console) {
  logger.info(JSON.stringify({ servizio: 'energia_webhook', at: new Date().toISOString(), ...fields }));
}

function payload(event, job) {
  const date = new Date(job.imported_at);
  const parts = Object.fromEntries(rome.formatToParts(date).map(part => [part.type, part.value]));
  const millis = String(date.getUTCMilliseconds()).padStart(3, '0');
  return {
    event,
    imported_at: `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}.${millis}${parts.timeZoneName.replace(/^GMT/, '')}`,
    imported_by: job.imported_by,
    rows_imported: job.rows_imported,
    pratiche_in_attesa_verifica: job.pratiche_in_attesa_verifica
  };
}

async function deliver(config, job, event = 'csv_energia_importato', deps = {}) {
  const signal = (deps.timeout || AbortSignal.timeout)(POST_TIMEOUT_MS);
  let status = null;
  let error = null;
  log({ event, id: job.id, tentativo: job.attempts, esito: 'avviato' }, deps.logger);
  try {
    const result = await (deps.fetch || fetch)(config.url, {
      method: 'POST',
      redirect: 'manual',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.key}`,
        'Idempotency-Key': job.id
      },
      body: JSON.stringify(payload(event, job)),
      signal
    });
    status = result.status;
    if (result.body) void result.body.cancel().catch(() => {});
  } catch {
    error = signal.aborted ? 'timeout' : 'errore_rete';
  }
  log({ event, id: job.id, tentativo: job.attempts, esito: error || status }, deps.logger);
  return { ok: !error && status >= 200 && status < 300, status, error };
}

function sendTest(config, actor, deps) {
  return deliver(config, {
    id: randomUUID(), attempts: 1, imported_at: new Date(), imported_by: actor,
    rows_imported: 0, pratiche_in_attesa_verifica: 0
  }, 'test', deps);
}

async function nextAt(db) {
  const { data, error } = await db.from(TABLE).select('run_at').order('run_at').limit(1).maybeSingle();
  if (error) throw new Error('lettura_coda');
  return data ? Date.parse(data.run_at) : Infinity;
}

async function rpc(db, name, args) {
  const { data, error } = await db.rpc(name, args);
  if (error) throw new Error('aggiornamento_coda');
  return data;
}

async function processQueue(db, cfg, deps = {}) {
  const now = deps.now || Date.now;
  const stopAt = now() + LOOKAHEAD_MS;
  while (now() <= stopAt) {
    const when = await nextAt(db);
    if (when > stopAt) return;
    if (when > now()) await (deps.wait || wait)(when - now());
    const job = await rpc(db, 'vendita_energia_webhook_claim');
    if (!job) return; // Un altro worker ha preso il lavoro.
    if (job.expired) {
      log({ id: job.id, tentativo: job.attempts, esito: 'esecuzione_interrotta' }, deps.logger);
      continue;
    }
    const result = await deliver(cfg, job, 'csv_energia_importato', deps);
    const saved = await rpc(db, 'vendita_energia_webhook_finish', {
      p_id: job.id, p_token: job.claim_token, p_success: result.ok
    });
    if (!saved) log({ id: job.id, tentativo: job.attempts, esito: 'lease_scaduto' }, deps.logger);
  }
}

function signature(body, secret = process.env.SUPABASE_SERVICE_ROLE_KEY) {
  return createHmac('sha256', secret).update('mirox-energia-webhook-v1\n' + body).digest('hex');
}

function verify(body, signed, now = Date.now(), secret) {
  try {
    if (!/^[a-f0-9]{64}$/.test(signed || '')) return false;
    const { ts } = JSON.parse(body);
    return Number.isSafeInteger(ts) && Math.abs(now - ts) < 60_000
      && timingSafeEqual(Buffer.from(signed), Buffer.from(signature(body, secret)));
  } catch {
    return false;
  }
}

async function recover(db, deps = {}) {
  if (configuration(deps.env).skip) return;
  try {
    const now = (deps.now || Date.now)();
    if (await nextAt(db) > now + LOOKAHEAD_MS) return;
    const body = JSON.stringify({ ts: now });
    const res = await (deps.fetch || fetch)(WORKER_URL, {
      method: 'POST', redirect: 'manual',
      headers: { 'Content-Type': 'application/json', 'X-Mirox-Energia-Webhook': signature(body, deps.secret) },
      body, signal: AbortSignal.timeout(5000)
    });
    if (res.status !== 202) throw new Error('dispatch');
  } catch {
    log({ esito: 'recupero_coda_rinviato' }, deps.logger);
  }
}

module.exports = { configuration, log, processQueue, recover, sendTest, verify };
