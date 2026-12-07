import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dialerNumber, externalDocumentUrl, positiveRupees, validateDate, validateWorkbookSize } from '../src/features/cases/workflows.ts';

test('payment amounts preserve the entered decimal and reject fractional paise', () => {
  assert.equal(positiveRupees(' 12.30 ', 'Loan'), '12.30');
  assert.equal(positiveRupees('0.01', 'Loan'), '0.01');
  for (const value of ['', '0', '-1', '1.001', '1e2', '90071992547410']) {
    assert.throws(() => positiveRupees(value, 'Loan'));
  }
});

test('dialer accepts formatted phone numbers but rejects dialer commands', () => {
  assert.equal(dialerNumber('+91 (98765) 43210'), '+919876543210');
  for (const value of ['12', '12345;123', '*12345#', '12abc345']) assert.throws(() => dialerNumber(value));
});

test('document URLs require HTTPS and no embedded credentials', () => {
  assert.equal(externalDocumentUrl('https://example.com/file?signature=abc'), 'https://example.com/file?signature=abc');
  for (const value of ['javascript:alert(1)', 'http://example.com/file', 'https://user:pass@example.com/', 'not a url']) {
    assert.throws(() => externalDocumentUrl(value));
  }
});

test('workbook size matches the backend 2 MiB limit', () => {
  assert.doesNotThrow(() => validateWorkbookSize(2 * 1024 * 1024));
  for (const size of [0, -1, 2 * 1024 * 1024 + 1, NaN]) assert.throws(() => validateWorkbookSize(size));
});

test('date input rejects invalid calendar dates and accepts optional empty dates', () => {
  for (const value of ['', '2024-02-29', '2026-12-31']) assert.doesNotThrow(() => validateDate(value, 'Date'));
  for (const value of ['2026-02-29', '2026-04-31', '2026-13-01', '2026-1-1', '2026-01-01T00:00:00Z']) assert.throws(() => validateDate(value, 'Date'));
  assert.throws(() => validateDate('', 'Due date', true));
});
