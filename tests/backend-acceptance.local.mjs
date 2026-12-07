// The backend tests hard-code these ports. Refuse any existing listener and
// verify each MongoDB data directory before starting a test process.
import { spawn } from 'node:child_process';
import { mkdtemp, mkdir, realpath, rm } from 'node:fs/promises';
import net from 'node:net';
import path from 'node:path';
import { createRequire } from 'node:module';

const root = await realpath(process.cwd());
const backend = path.resolve(root, '../process_hub_backend');
const mongoose = createRequire(path.join(backend, 'package.json'))('mongoose');
const tests = ['identity', 'workflow-api', 'admin-bank', 'financial', 'materials', 'installation', 'subsidy', 'phase11', 'lifecycle', 'import'];
const children = [];

async function assertFree(port) {
  await new Promise((resolve, reject) => {
    const server = net.createServer();
    server.once('error', () => reject(new Error(`Port ${port} is in use; refusing to test against an existing server.`)));
    server.listen(port, '127.0.0.1', () => server.close(resolve));
  });
}
await assertFree(27091);
await assertFree(27092);
const dir = await mkdtemp(path.join(root, '.acceptance-test-mongo-'));

async function startMongo(port) {
  const db = path.join(dir, String(port));
  await mkdir(db);
  const child = spawn(process.env.PROCESS_HUB_TEST_MONGOD || 'mongod', ['--dbpath', db, '--port', String(port), '--bind_ip', '127.0.0.1', '--quiet'], { stdio: 'ignore', windowsHide: true });
  children.push(child);
  let failure;
  child.once('error', error => { failure = error; });
  child.once('exit', code => { failure = new Error(`Disposable MongoDB exited (${code}).`); });
  for (let i = 0; i < 150; i++) {
    if (failure) throw failure;
    const probe = new mongoose.mongo.MongoClient(`mongodb://127.0.0.1:${port}`, { serverSelectionTimeoutMS: 200 });
    try {
      await probe.connect();
      const options = await probe.db('admin').command({ getCmdLineOpts: 1 });
      const actual = await realpath(options.parsed.storage.dbPath);
      if (actual.toLowerCase() !== (await realpath(db)).toLowerCase()) throw new Error(`Refusing unexpected MongoDB storage on port ${port}.`);
      if (failure) throw failure;
      return;
    } catch (error) {
      if (error.message.startsWith('Refusing')) throw error;
      await new Promise(resolve => setTimeout(resolve, 100));
    } finally { await probe.close(); }
  }
  throw new Error(`Disposable MongoDB on port ${port} did not start.`);
}

try {
  await startMongo(27091);
  await startMongo(27092);
  for (const name of tests) {
    console.log(`Running backend ${name} acceptance checks`);
    const child = spawn(process.execPath, [path.join(backend, 'tests', `${name}.local.mjs`)], { cwd: root, env: { ...process.env, PROCESS_HUB_ALLOW_LOCAL_TEST: '1', LOG_LEVEL: 'silent' }, stdio: 'inherit', windowsHide: true });
    await new Promise((resolve, reject) => { child.once('error', reject); child.once('exit', code => code === 0 ? resolve() : reject(new Error(`${name} failed (${code}).`))); });
  }
  console.log('All isolated backend acceptance checks passed.');
} finally {
  for (const child of children) if (child.exitCode === null && !child.killed) child.kill();
  await Promise.all(children.map(child => child.exitCode !== null || child.signalCode ? Promise.resolve() : new Promise(resolve => { child.once('exit', resolve); setTimeout(resolve, 5000).unref(); })));
  const resolved = await realpath(dir);
  if (path.dirname(resolved) !== root || !path.basename(resolved).startsWith('.acceptance-test-mongo-')) throw new Error('Refusing to remove unexpected test data.');
  await rm(resolved, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}
