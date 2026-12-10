import test from 'node:test';
import assert from 'node:assert/strict';
import { confirmedUpload, isPickerCacheFile, uploadContentType, uploadForStage, validateUpload } from '../src/features/cases/uploads.ts';
import { sendRequest } from '../src/api.ts';

test('upload validation follows kind, content type and 10 MiB limit', () => {
  for (const type of ['image/jpeg', 'image/png', 'image/webp']) assert.doesNotThrow(() => validateUpload('INSTALLATION_PHOTO', type, 10 * 1024 * 1024));
  assert.doesNotThrow(() => validateUpload('DCR_CERTIFICATE', 'application/pdf', 1));
  for (const [kind, type, size] of [['INSTALLATION_PHOTO', 'application/pdf', 1], ['DCR_CERTIFICATE', '', 1], ['INSTALLATION_PHOTO', 'image/jpeg', 0], ['INSTALLATION_PHOTO', 'image/png', 10 * 1024 * 1024 + 1]]) assert.throws(() => validateUpload(kind, type, size));
});

test('only matching clean pending records confirm an upload', () => {
  const expected = { uploadId: 'id', key: 'key', kind: 'INSTALLATION_PHOTO' };
  assert.equal(confirmedUpload([expected], expected), true);
  assert.equal(confirmedUpload([{ ...expected, key: 'other' }], expected), false);
  assert.equal(confirmedUpload([{ ...expected, kind: 'DCR_CERTIFICATE' }], expected), false);
  assert.equal(confirmedUpload([], expected), false);
});

test('temporary cleanup is limited to direct children of the app picker cache', () => {
  const cache = 'file:///app/cache/';
  assert.equal(isPickerCacheFile('file:///app/cache/DocumentPicker/photo.jpg', cache, 'DocumentPicker'), true);
  for (const uri of ['file:///app/photos/original.jpg', 'file:///app/cache/DocumentPicker/../secret', 'file:///app/cache/DocumentPicker/sub%2Ffile', 'content://gallery/photo', 'file:///app/cache/DocumentPicker/file?x=1']) {
    assert.equal(isPickerCacheFile(uri, cache, 'DocumentPicker'), false);
  }
});

test('retry sends the same registered upload ID, MIME and immutable bytes', async () => {
  const original = globalThis.fetch;
  const body = new Blob(['prepared photo bytes'], { type: 'image/jpeg' });
  const calls = [];
  try {
    globalThis.fetch = async (url, init) => {
      calls.push({ url, body: init.body, type: init.headers['Content-Type'], auth: init.headers.Authorization });
      if (calls.length === 1) throw new Error('connection interrupted');
      return new Response(null, { status: 204 });
    };
    const send = () => sendRequest('/cases/one/uploads/upload-id/content', { method: 'PUT', body, headers: { 'Content-Type': 'image/jpeg', Authorization: 'Bearer token' } });
    await assert.rejects(send());
    await send();
    assert.deepEqual(calls[0], calls[1]);
    assert.equal(calls[1].body, body);
  } finally { globalThis.fetch = original; }
});

test('picker files without a MIME type use their supported extension', () => {
  assert.equal(uploadContentType('', 'PHOTO.JPG'),'image/jpeg');
  assert.equal(uploadContentType('application/octet-stream', 'photo.png'),'image/png');
  assert.equal(uploadContentType('', 'photo.heic'),'');
  assert.equal(uploadContentType('image/png', 'photo.jpg'),'image/png');
});

test('DCR retains both certificate and invoice uploads', () => {
  assert.equal(uploadForStage('DCR_CERTIFICATE','DCR_DONE'),true);
  assert.equal(uploadForStage('VENDOR_INVOICE','DCR_DONE'),true);
  assert.equal(uploadForStage('METER_PAYMENT_RECEIPT','DCR_DONE'),true);
  assert.doesNotThrow(()=>validateUpload('METER_PAYMENT_RECEIPT','application/pdf',1));
  assert.equal(uploadForStage('INSTALLATION_PHOTO','DCR_DONE'),false);
  assert.doesNotThrow(()=>validateUpload('VENDOR_INVOICE','application/pdf',1));
});
