// Prévient le coach (e-mail envoyé par le serveur Cloudflare) quand un programme attend sa validation.
// Le serveur revérifie tout en base et n'envoie qu'un e-mail par programme : cet appel peut être répété sans risque.
const DEFAULT_ENDPOINT = 'https://claude-proxy-luca.bianchi-luca.workers.dev/v1/messages';
const WAITING = ['a_valider', 'bloque'];

export function notifyEndpoint(base) {
  return String(base || import.meta.env?.VITE_API_ENDPOINT || DEFAULT_ENDPOINT).replace(/\/v1\/.*$/, '/v1/sport/notify-coach');
}

export function needsCoachNotice(program) {
  return Boolean(program && WAITING.includes(program.status) && program.createdAt);
}

const sentKey = (program) => `coach-sport:coach-notified:${program.createdAt}:${program.status}`;

export async function notifyCoach(program, accessToken, { endpoint, storage = globalThis.localStorage, fetchImpl = fetch } = {}) {
  if (!needsCoachNotice(program) || !accessToken) return { sent: false, reason: 'not_needed' };
  try { if (storage?.getItem(sentKey(program))) return { sent: false, reason: 'already' }; } catch { /* stockage indisponible */ }
  const res = await fetchImpl(notifyEndpoint(endpoint), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${accessToken}` },
    body: JSON.stringify({ taskType: 'sport_notify' }), // refusé d'office par un ancien Worker
  });
  if (!res.ok) return { sent: false, reason: `http_${res.status}` };
  try { storage?.setItem(sentKey(program), '1'); } catch { /* rien */ }
  return { sent: true, ...(await res.json().catch(() => ({}))) };
}

export const waitingCount = (clients) => (clients || []).filter((c) => WAITING.includes(c.status)).length;
