import test from 'node:test';
import assert from 'node:assert/strict';
import { ApiError, NetworkError, apiRequestUrl, normalizeApiUrl, parseResponse, request, sendRequest } from '../src/api.ts';

test('API configuration and request paths stay within the configured backend', () => {
  assert.equal(normalizeApiUrl('https://api.example.test/api/', false), 'https://api.example.test/api/v1');
  assert.equal(normalizeApiUrl('http://192.168.1.10:5001/api', true), 'http://192.168.1.10:5001/api/v1');
  for (const value of ['http://api.example.test/api', 'https://user:secret@api.example.test/api', 'https://api.example.test/api?token=x', 'https://bad host/api']) assert.throws(() => normalizeApiUrl(value, false));
  for (const value of ['//other.test/path', '/%2e%2e/outside', '/%252e%252e/outside', '/cases/%2fadmin', '/cases\\other']) assert.throws(() => apiRequestUrl(value));
  assert.ok(apiRequestUrl('/cases/page?cursor=abc').includes('/cases/page?cursor=abc'));
});

test('shared API response handling supports empty, JSON and safe errors', async () => {
  assert.equal(await parseResponse(new Response(null, { status: 204 })), null);
  assert.deepEqual(await parseResponse(new Response('{"ok":true}', { status: 200 })), { ok: true });
  await assert.rejects(parseResponse(new Response('{"error":"Case changed","requestId":"req-123"}', { status: 409 }), '/cases/1'), error => error instanceof ApiError && error.status === 409 && error.requestId === 'req-123' && error.requestPath === '/cases/1' && error.message.includes('Case changed'));
  for (const status of [401, 403, 404, 409, 413, 422, 429, 503]) await assert.rejects(parseResponse(new Response('not json', { status })), error => error instanceof ApiError && error.status === status && !error.message.includes('not json'));
  await assert.rejects(parseResponse(new Response('not json', { status: 200 })), /invalid response/);
  await assert.rejects(parseResponse(new Response('{"requestId":"invalid id"}', { status: 403 })), error => error instanceof ApiError && error.requestId === undefined);
});

test('transport sends expected headers and distinguishes timeout from connection failure', async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async (_url, options) => {
      assert.equal(options.headers.Authorization, 'Bearer test-token');
      assert.equal(options.headers['Content-Type'], 'application/json');
      assert.equal(options.body, '{"status":"LOGIN_DONE"}');
      assert.equal(options.redirect, 'error');
      return new Response(null, { status: 204 });
    };
    await request('/cases/1/transition', 'POST', { status: 'LOGIN_DONE' }, 'test-token');
    const file = new Blob(['synthetic bytes'], { type: 'image/png' });
    globalThis.fetch = async (_url, options) => {
      assert.equal(options.headers.Authorization, 'Bearer test-token');
      assert.equal(options.headers['Content-Type'], 'image/png');
      assert.equal(options.body, file);
      return new Response(null, { status: 204 });
    };
    await sendRequest('/cases/1/uploads/2/content', { method: 'PUT', headers: { Authorization: 'Bearer test-token', 'Content-Type': 'image/png' }, body: file });
    globalThis.fetch = async () => { throw new TypeError('offline'); };
    await assert.rejects(sendRequest('/cases', {}), error => error instanceof NetworkError && error.reason === 'offline');
    globalThis.fetch = async () => new Promise(() => {});
    await assert.rejects(sendRequest('/cases', {}, 5), error => error instanceof NetworkError && error.reason === 'timeout');
  } finally { globalThis.fetch = original; }
});

test('rate-limit errors include the retry delay', async () => {
  const response = new Response(JSON.stringify({ error: 'Too many requests' }), { status: 429, headers: { 'Retry-After': '45', 'Content-Type': 'application/json' } });
  await assert.rejects(parseResponse(response, '/me'), error => error instanceof ApiError && error.retryAfterSeconds === 45 && error.message.includes('45 seconds'));
});
