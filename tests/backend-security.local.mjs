// Uses a new local MongoDB data directory. Never points at an existing server or database.
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, realpath, rm } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { createRequire } from 'node:module';

const root = await realpath(process.cwd());
const backend = path.resolve(root, '../process_hub_backend');
const requireBackend = createRequire(path.join(backend, 'package.json'));
const mongoose = requireBackend('mongoose');
const bcrypt = requireBackend('bcryptjs');
const freePort = await new Promise((resolve, reject) => {
  const server = net.createServer();
  server.once('error', reject);
  server.listen(0, '127.0.0.1', () => { const port = server.address().port; server.close(() => resolve(port)); });
});
const dir = await mkdtemp(path.join(root, '.security-test-mongo-'));
const child = spawn(process.env.PROCESS_HUB_TEST_MONGOD || 'mongod', ['--dbpath', dir, '--port', String(freePort), '--bind_ip', '127.0.0.1', '--quiet'], { stdio: 'ignore', windowsHide: true });
let childError;
child.on('error', error => { childError = error; });
const load = relative => import(pathToFileURL(path.join(backend, 'dist', relative)).href);
let connection, listener;
try {
  const probe = new mongoose.mongo.MongoClient(`mongodb://127.0.0.1:${freePort}`, { serverSelectionTimeoutMS: 200 });
  let ready = false;
  for (let i = 0; i < 100 && !ready; i++) {
    if (childError) throw childError;
    if (child.exitCode !== null) throw new Error('Disposable MongoDB exited before starting.');
    try { await probe.connect(); ready = true; } catch { await new Promise(resolve => setTimeout(resolve, 100)); }
  }
  if (!ready) throw new Error('Disposable MongoDB did not start.');
  const options = await probe.db('admin').command({ getCmdLineOpts: 1 });
  const actualPath = await realpath(options.parsed.storage.dbPath);
  if (actualPath.toLowerCase() !== (await realpath(dir)).toLowerCase()) throw new Error('Refusing to use an unexpected MongoDB instance.');
  await probe.close();
  process.env.MONGODB_URI = `mongodb://127.0.0.1:${freePort}`;
  process.env.PROCESS_DATABASE_NAME = `process_hub_security_test_${process.pid}`;
  process.env.MANAGEMENT_DATABASE_NAME = `process_hub_security_management_${process.pid}`;
  process.env.JWT_SECRET = 'synthetic-local-test-secret-with-32-characters';
  process.env.LOG_LEVEL = 'silent';
  connection = await load('database/connection.js');
  const { ProcessUserModel } = await load('process/process-user.model.js');
  const { ProcessCustomerModel } = await load('models/process-customer.model.js');
  const { ProcessCaseModel } = await load('process/process-case.model.js');
  const { app } = await load('app.js');
  await connection.connectDatabase();
  const passwordHash = await bcrypt.hash('password-test-123', 4);
  const md = await ProcessUserModel.create({ name: 'Test MD', email: 'md@example.test', role: 'MD', passwordHash });
  const ae = await ProcessUserModel.create({ name: 'Assigned AE', email: 'ae@example.test', role: 'AE', passwordHash });
  const other = await ProcessUserModel.create({ name: 'Other AE', email: 'other@example.test', role: 'AE', passwordHash });
  const customer = await ProcessCustomerModel.create({ customerName: 'Synthetic customer', customerCode: 'TEST-1', mobileNumber: '9999999999', importKey: 'security-test', createdBy: md._id });
  const item = await ProcessCaseModel.create({ customer: customer._id, customerSource: 'PROCESS', assignedAE: ae._id });
  listener = await new Promise(resolve => { const server = app.listen(0, '127.0.0.1', () => resolve(server)); });
  const base = `http://127.0.0.1:${listener.address().port}/api`;
  async function request(route, token, body, method = body ? 'POST' : 'GET') {
    const response = await fetch(base + route, { method, headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), ...(body ? { 'Content-Type': 'application/json' } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const text = await response.text();
    return { status: response.status, data: text ? JSON.parse(text) : null };
  }
  async function login(email) {
    const result = await request('/auth/login', null, { identifier: email, password: 'password-test-123' });
    assert.equal(result.status, 200);
    return result.data.token;
  }
  const token = await login('ae@example.test');
  const otherToken = await login('other@example.test');
  const mdToken = await login('md@example.test');
  const casePath = `/cases/${item.id}`;
  await ProcessCaseModel.create({ customer: customer._id, customerSource: 'PROCESS' });
  await ProcessCaseModel.create({ customer: customer._id, customerSource: 'PROCESS' });
  const pagedIds = new Set();
  let cursor;
  do {
    const page = await request(`/cases/page?limit=1${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`, mdToken);
    assert.equal(page.status, 200);
    assert.equal(page.data.items.length, 1);
    pagedIds.add(page.data.items[0]._id);
    cursor = page.data.nextCursor;
  } while (cursor);
  assert.equal(pagedIds.size, 3);
  assert.equal((await request(casePath)).status, 401);
  assert.equal((await request(casePath, 'invalid-token')).status, 401);
  assert.equal((await request(casePath, token)).status, 200);
  assert.equal((await request(casePath, otherToken)).status, 404);
  assert.equal((await request('/users', token, { name: 'Escalation', email: 'x@example.test', password: 'password-test-123', role: 'MD' })).status, 403);
  assert.equal((await request(`${casePath}/assign`, token, { role: 'AE', userId: other.id })).status, 403);
  await ProcessCaseModel.updateOne({ _id: item._id }, { $set: { assignedAE: other._id } });
  assert.equal((await request(casePath, token)).status, 404);
  assert.equal((await request(casePath, otherToken)).status, 200);
  await ProcessUserModel.updateOne({ _id: other._id }, { $set: { role: 'BE' } });
  assert.equal((await request(casePath, otherToken)).status, 404);
  await ProcessUserModel.updateOne({ _id: other._id }, { $set: { role: 'AE' } });
  assert.equal((await request(casePath, otherToken)).status, 200);
  assert.equal((await request('/logout', otherToken, {})).status, 204);
  assert.equal((await request(casePath, otherToken)).status, 401);
  console.log('Backend pagination, manipulated-request, assignment, role-change and session-revocation checks passed.');
} finally {
  if (listener) await new Promise(resolve => listener.close(resolve));
  if (connection) await connection.disconnectDatabase();
  if (child.exitCode === null) { child.kill(); await new Promise(resolve => { child.once('exit', resolve); setTimeout(resolve, 5000).unref(); }); }
  const target = await realpath(dir);
  if (path.dirname(target) !== root || !path.basename(target).startsWith('.security-test-mongo-')) throw new Error('Refusing to remove unexpected test data.');
  await rm(target, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
