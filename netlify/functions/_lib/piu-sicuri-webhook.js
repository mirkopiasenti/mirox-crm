'use strict';

const { createHash, timingSafeEqual } = require('node:crypto');

const TABLE = 'segnalazioni_piu_sicuri_webhook';
const REQUEST_EVENT = 'piu_sicuri_disattivazione_richiesta';
const RESULT_EVENT = 'piu_sicuri_disattivazione_esito';
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const TELEFONO = /^[0-9]{9,10}$/;
const ESITI = new Set(['disattivato', 'gia_disattivato', 'errore']);

function production(env) {
  return env.MIROX_DEPLOY_ENV !== 'staging' && (!env.BRANCH || env.BRANCH === 'main') &&
    (!env.CONTEXT || env.CONTEXT === 'production');
}

function callbackToken(env = process.env) {
  const token = env.GROKBOT_PIU_SICURI_CALLBACK_TOKEN?.trim();
  return production(env) && /^[a-zA-Z0-9_-]{32,128}$/.test(token || '') ? token : null;
}

function configuration(env = process.env) {
  const mode = env.GROKBOT_PIU_SICURI_WEBHOOK_MODE?.trim();
  if (!['test', 'attivo'].includes(mode) || !callbackToken(env)) return null;
  const key = env.GROKBOT_PIU_SICURI_WEBHOOK_KEY?.trim();
  const header = (env.GROKBOT_PIU_SICURI_WEBHOOK_KEY_HEADER || 'Authorization').trim();
  if (!key || !/^[\x21-\x7e]+$/.test(key) || !/^(?:authorization|x-[0-9a-z-]+)$/i.test(header)) return null;
  try {
    const url = new URL(env.GROKBOT_PIU_SICURI_WEBHOOK_URL?.trim());
    if (url.protocol !== 'https:' || url.username || url.password) return null;
    return { url: url.href, header, credential: /^authorization$/i.test(header) ? 'Bearer ' + key : key, live: mode === 'attivo' };
  } catch {
    return null;
  }
}

function authenticated(token, expected) {
  if (!token || !expected || token.length > 128) return false;
  const hash = value => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(token), hash(expected));
}

function numericString(value, pattern) {
  return typeof value === 'string' && pattern.test(value) && value === value.trim();
}

function telefoniValidi(cellulari) {
  return Array.isArray(cellulari) && cellulari.length > 0 && new Set(cellulari).size === cellulari.length &&
    cellulari.every(numero => numericString(numero, TELEFONO));
}

function esito(body) {
  if (body?.event !== RESULT_EVENT || !numericString(body.request_id, UUID) ||
      typeof body.dry_run !== 'boolean' || !['completato', 'parziale', 'errore'].includes(body.stato)) return null;
  if (body.dry_run ? body.segnalazione_id !== 'test_' + body.request_id :
      !numericString(body.segnalazione_id, /^seg_[1-9][0-9]*$/)) return null;
  if (!Array.isArray(body.cellulari) || !telefoniValidi(body.cellulari.map(riga => riga?.numero)) ||
      !body.cellulari.every(riga => ESITI.has(riga.esito))) return null;
  return { p_id: body.request_id, p_segnalazione: body.segnalazione_id, p_dry_run: body.dry_run,
    p_stato: body.stato, p_esiti: Object.fromEntries(body.cellulari.map(({ numero, esito }) => [numero, esito])) };
}

function json(statusCode, body) {
  return { statusCode, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, body: JSON.stringify(body) };
}

function readBody(event, maxBytes) {
  const raw = event.body;
  if (typeof raw !== 'string' || Buffer.byteLength(raw) > (event.isBase64Encoded ? Math.ceil(maxBytes * 4 / 3) + 4 : maxBytes)) return null;
  try {
    const bytes = Buffer.from(raw, event.isBase64Encoded ? 'base64' : 'utf8');
    return bytes.length <= maxBytes ? JSON.parse(bytes.toString('utf8')) : null;
  } catch {
    return null;
  }
}

async function consegna(db, config, job, { fetch: fetcher = fetch, logger = console } = {}) {
  const body = {
    event: REQUEST_EVENT, request_id: job.request_id,
    segnalazione_id: job.dry_run ? 'test_' + job.request_id : 'seg_' + job.segnalazione_id,
    cellulari: job.cellulari, dry_run: job.dry_run
  };
  let codice = 'errore_rete';
  try {
    const response = await fetcher(config.url, {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(8000),
      headers: { 'Content-Type': 'application/json', 'Idempotency-Key': job.request_id, [config.header]: config.credential },
      body: JSON.stringify(body)
    });
    codice = response.status;
    if (response.body) void response.body.cancel().catch(() => {});
  } catch { /* Il tentativo viene registrato senza stampare dati cliente o risposte esterne. */ }
  const { error } = await db.rpc('segnalazioni_piu_sicuri_consegna', {
    p_id: job.request_id, p_token: job.claim_token, p_ok: codice >= 200 && codice < 300
  });
  logger.info(JSON.stringify({ servizio: 'piu_sicuri_webhook', request_id: job.request_id, tentativo: job.tentativi,
    esito: error ? 'salvataggio_consegna_rinviato' : codice }));
}

async function recover(db, deps = {}) {
  const config = configuration(deps.env);
  if (!config) return;
  try {
    const { data, error } = await db.rpc('segnalazioni_piu_sicuri_claim', { p_live: config.live });
    if (error) throw error;
    await Promise.all((data || []).map(job => consegna(db, config, job, deps)));
  } catch {
    (deps.logger || console).warn('Più Sicuri: recupero coda rinviato.');
  }
}

module.exports = { TABLE, UUID, telefoniValidi, configuration, callbackToken, authenticated, esito, json, readBody, recover };
