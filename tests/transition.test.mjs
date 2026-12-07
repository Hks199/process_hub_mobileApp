import test from 'node:test';
import assert from 'node:assert/strict';
import { createTransitionAttempt, outcomeMayBeUnknown, transitionRequest } from '../src/transition.ts';
import { NetworkError, requestSerialized } from '../src/api.ts';

test('an interrupted transition retries the exact bytes and idempotency key', async () => {
  const originalFetch = globalThis.fetch;
  const payload = { status: 'DISBURSEMENT_SUBMITTED', expectedVersion: 7, utr: 'ABC123', loanAmount: '100.25', attachmentKeys: ['a'] };
  const attempt = createTransitionAttempt('case-1', payload, () => 'secure-key-1');
  payload.utr = 'CHANGED';
  payload.attachmentKeys.push('b');
  const observed = [];
  try {
    globalThis.fetch = async (url, init) => {
      observed.push({ url, body: init.body, key: init.headers['Idempotency-Key'] });
      if (observed.length === 1) throw new TypeError('connection lost after send');
      return new Response('{"ok":true}', { status: 200 });
    };
    const command = transitionRequest(attempt);
    await assert.rejects(requestSerialized(command.path, command.body, 'token', command.key), NetworkError);
    const retry = transitionRequest(attempt);
    await requestSerialized(retry.path, retry.body, 'token', retry.key);
    assert.deepEqual(observed[1], observed[0]);
    assert.deepEqual(JSON.parse(observed[1].body), { status: 'DISBURSEMENT_SUBMITTED', expectedVersion: 7, utr: 'ABC123', loanAmount: '100.25', attachmentKeys: ['a'] });
    assert.notEqual(createTransitionAttempt('case-1', payload, () => 'secure-key-2').key, attempt.key);
  } finally { globalThis.fetch = originalFetch; }
});

test('uncertain outcomes include transport failure, timeout, rate limits and server errors', () => {
  for (const status of [undefined, 408, 429, 500, 503]) assert.equal(outcomeMayBeUnknown(status), true);
  for (const status of [400, 403, 404, 409, 422]) assert.equal(outcomeMayBeUnknown(status), false);
});
