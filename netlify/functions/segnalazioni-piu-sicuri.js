'use strict';

const { randomUUID } = require('node:crypto');
const { requireAuth, getAdminClient } = require('./_lib/require-auth');
const { detectKind, normalizeCfPiva } = require('../../js/anagrafica-helper');
const Webhook = require('./_lib/piu-sicuri-webhook');

async function collaudo(db, body, auth, env) {
  if (auth.profilo.ruolo !== 'admin') return Webhook.json(403, { error: 'Operazione riservata agli amministratori.' });
  if (body.action === 'stato_prova') {
    if (typeof body.request_id !== 'string' || !Webhook.UUID.test(body.request_id)) return Webhook.json(400, { error: 'ID prova non valido.' });
    const { data, error } = await db.from(Webhook.TABLE)
      .select('request_id,tentativi,consegnato_at,esito,esito_at').eq('request_id', body.request_id).eq('dry_run', true).maybeSingle();
    if (error) throw error;
    return data ? Webhook.json(200, data) : Webhook.json(404, { error: 'Prova non trovata.' });
  }
  if (!Webhook.configuration(env)) return Webhook.json(409, { error: 'Webhook Più Sicuri non configurato.' });
  const requestId = randomUUID();
  const { error } = await db.from(Webhook.TABLE).insert({
    request_id: requestId, autore: auth.user.id, cellulari: ['0000000000', '0000000001'], dry_run: true, invia_at: new Date().toISOString()
  });
  if (error) throw error;
  return Webhook.json(202, { request_id: requestId, segnalazione_id: 'test_' + requestId, dry_run: true });
}

async function handler(event, deps = {}) {
  if (event.httpMethod !== 'POST') return Webhook.json(405, { error: 'Metodo non supportato.' });
  const body = Webhook.readBody(event, 32768);
  if (!['crea', 'prova', 'stato_prova'].includes(body?.action)) return Webhook.json(400, { error: 'Richiesta non valida.' });
  const auth = await (deps.requireAuth || requireAuth)(event, { endpoint: 'segnalazioni-piu-sicuri' });
  if (!auth.ok) return Webhook.json(auth.status, { error: auth.error });
  try {
    const db = deps.db || getAdminClient();
    if (body.action !== 'crea') return await collaudo(db, body, auth, deps.env);
    const cf = typeof body.codice_fiscale_piva === 'string' ? normalizeCfPiva(body.codice_fiscale_piva) : '';
    const ragioneSociale = typeof body.ragione_sociale === 'string' ? body.ragione_sociale.trim() : '';
    if (!ragioneSociale || !detectKind(cf) || typeof body.request_id !== 'string' || !Webhook.UUID.test(body.request_id)) {
      return Webhook.json(400, { error: 'Dati segnalazione non validi.' });
    }
    if (!Webhook.telefoniValidi(body.cellulari)) {
      return Webhook.json(400, { error: 'Inserisci almeno un cellulare valido. Ogni numero va inserito una sola volta.' });
    }
    const operatore = String(auth.profilo.nome || '').trim();
    if (!operatore) return Webhook.json(403, { error: 'Nome operatore non disponibile.' });
    const { data, error } = await db.rpc('segnalazioni_piu_sicuri_crea', {
      p_request_id: body.request_id, p_autore: auth.user.id, p_operatore: operatore, p_cf: cf,
      p_ragione_sociale: ragioneSociale, p_cellulari: body.cellulari,
      p_invia: Webhook.configuration(deps.env)?.live === true
    });
    if (error?.code === '23505') return Webhook.json(409, { error: 'Invio già registrato con dati diversi.' });
    if (error || !Number.isInteger(data)) throw new Error('creazione');
    return Webhook.json(200, { id: data });
  } catch {
    return Webhook.json(503, { error: 'Salvataggio temporaneamente non disponibile. Riprova.' });
  }
}

module.exports = { handler };
