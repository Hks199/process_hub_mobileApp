import test from 'node:test';
import assert from 'node:assert/strict';
import { loginFailureMessage, utf8ByteLength, validatePasswordChange } from '../src/features/auth/password.ts';

test('password checks follow backend character and UTF-8 byte limits', () => {
  for (const value of ['abc', 'é', '☀', '😀', '\ud800', 'a😀é']) {
    assert.equal(utf8ByteLength(value), Buffer.byteLength(value, 'utf8'));
  }
  assert.equal(validatePasswordChange('old-password', 'new-password-123'), null);
  assert.match(validatePasswordChange('', 'new-password-123'), /current password/);
  assert.match(validatePasswordChange('old-password', 'short'), /12 characters/);
  assert.match(validatePasswordChange('old-password', '😀'.repeat(19)), /72 UTF-8 bytes/);
  assert.match(validatePasswordChange('same-password-123', 'same-password-123'), /different/);
});

test('sign-in failures avoid account enumeration', () => {
  assert.equal(loginFailureMessage(401), loginFailureMessage(403));
  assert.match(loginFailureMessage(429), /wait/i);
  assert.equal(loginFailureMessage(503), null);
});
