import test from 'node:test';
import assert from 'node:assert/strict';
import { requestBinary } from '../src/services/binary.ts';

test('file uploads allow more time on slow connections while bulk account creation keeps its limit', async () => {
  const originalFetch=globalThis.fetch, originalTimer=globalThis.setTimeout;
  const delays=[];
  globalThis.setTimeout=(fn,delay,...args)=>{delays.push(delay);return originalTimer(fn,delay,...args)};
  globalThis.fetch=async()=>new Response(null,{status:204});
  try {
    await requestBinary('/cases/123/uploads/456/content','PUT',new Blob(['data']),'application/pdf','token');
    await requestBinary('/users/bulk-create','POST',new Blob(['data']),'application/octet-stream','token');
    assert.deepEqual(delays,[300000,180000]);
  } finally {globalThis.fetch=originalFetch;globalThis.setTimeout=originalTimer}
});
