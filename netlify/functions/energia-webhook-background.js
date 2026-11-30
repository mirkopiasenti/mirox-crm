'use strict';

const { getAdminClient } = require('./_lib/require-auth');
const Webhook = require('./_lib/energia-webhook');

async function handler(event, deps = {}) {
  const raw = event.body || '';
  if (event.httpMethod !== 'POST' || raw.length > 200) return { statusCode: 403 };
  const body = event.isBase64Encoded ? Buffer.from(raw, 'base64').toString('utf8') : raw;
  const signature = event.headers?.['x-mirox-energia-webhook'] || event.headers?.['X-Mirox-Energia-Webhook'];
  if (!Webhook.verify(body, signature, (deps.now || Date.now)(), deps.secret)) return { statusCode: 403 };
  const config = Webhook.configuration(deps.env);
  if (config.skip) return { statusCode: 200 };
  try {
    await Webhook.processQueue(deps.db || getAdminClient(), config, deps);
  } catch {
    Webhook.log({ esito: 'elaborazione_coda_rinviata' }, deps.logger);
  }
  return { statusCode: 200 };
}

module.exports = { handler };
