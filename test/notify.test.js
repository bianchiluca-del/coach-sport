import test from 'node:test';
import assert from 'node:assert/strict';
import { notifyCoach, notifyEndpoint, needsCoachNotice, waitingCount } from '../src/lib/notify.js';

const mem = () => { const m = new Map(); return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, v) }; };
const prog = (status) => ({ status, createdAt: '2026-12-14T10:00:00.000Z', days: [] });

test('adresse du serveur : même Worker, autre chemin', () => {
  assert.equal(notifyEndpoint('https://x.workers.dev/v1/messages'), 'https://x.workers.dev/v1/sport/notify-coach');
});

test('seuls les programmes à valider ou bloqués préviennent le coach', () => {
  assert.equal(needsCoachNotice(prog('actif')), false);
  assert.equal(needsCoachNotice(prog('a_valider')), true);
  assert.equal(needsCoachNotice(prog('bloque')), true);
  assert.equal(needsCoachNotice(null), false);
});

test('un seul appel par programme', async () => {
  let calls = 0;
  const storage = mem();
  const fetchImpl = async (url, opts) => { calls++; assert.match(opts.headers.Authorization, /^Bearer tok$/); return { ok: true, json: async () => ({ emailed: true }) }; };
  const a = await notifyCoach(prog('a_valider'), 'tok', { storage, fetchImpl, endpoint: 'https://x/v1/messages' });
  const b = await notifyCoach(prog('a_valider'), 'tok', { storage, fetchImpl, endpoint: 'https://x/v1/messages' });
  assert.equal(a.sent, true); assert.equal(b.sent, false); assert.equal(calls, 1);
});

test('échec réseau : on réessaiera plus tard', async () => {
  const storage = mem();
  const r = await notifyCoach(prog('a_valider'), 'tok', { storage, fetchImpl: async () => ({ ok: false, status: 503 }), endpoint: 'https://x/v1/messages' });
  assert.equal(r.sent, false);
  const r2 = await notifyCoach(prog('a_valider'), 'tok', { storage, fetchImpl: async () => ({ ok: true, json: async () => ({}) }), endpoint: 'https://x/v1/messages' });
  assert.equal(r2.sent, true);
});

test('pastille : compte les programmes en attente', () => {
  assert.equal(waitingCount([{ status: 'a_valider' }, { status: 'actif' }, { status: 'bloque' }, {}]), 2);
  assert.equal(waitingCount(null), 0);
});
