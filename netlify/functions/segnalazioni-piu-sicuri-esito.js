'use strict';

const { getAdminClient, getBearer } = require('./_lib/require-auth');
const Webhook = require('./_lib/piu-sicuri-webhook');

async function handler(event, deps = {}) {
  if (event.httpMethod !== 'POST') return Webhook.json(405, { error: 'Metodo non supportato.' });
  if (!Webhook.authenticated(getBearer(event), Webhook.callbackToken(deps.env))) {
    return Webhook.json(401, { error: 'Autenticazione non valida.' });
  }
  const args = Webhook.esito(Webhook.readBody(event, 1024 * 1024));
  if (!args) return Webhook.json(400, { error: 'Esito non valido.' });
  try {
    const db = deps.db || getAdminClient();
    const { data, error } = await db.rpc('segnalazioni_piu_sicuri_esito', args);
    if (error || !data) throw new Error('esito');
    if (data === 'sconosciuto') return Webhook.json(404, { error: 'Richiesta non trovata.' });
    if (data === 'discordante') return Webhook.json(409, { error: 'Esito diverso dalla richiesta o dal risultato già registrato.' });
    return Webhook.json(200, { esito: data });
  } catch {
    return Webhook.json(503, { error: 'Esito temporaneamente non registrabile. Riprova.' });
  }
}

module.exports = { handler };
