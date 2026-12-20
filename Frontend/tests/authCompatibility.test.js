import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compatibleLoginPayload } from '../src/utils/authCompatibility.js';

test('email login supports both current and legacy API contracts', () => {
  const result = compatibleLoginPayload({ identifier: '  ADMIN@EXAMPLE.COM ', password: 'test' });
  assert.equal(result.email, 'admin@example.com');
  assert.equal(result.identifier, '  ADMIN@EXAMPLE.COM ');
  assert.equal(result.password, 'test');
});
test('phone login is not misrepresented as an email', () => {
  assert.deepEqual(compatibleLoginPayload({ identifier: '1234567890', password: 'test' }), { identifier: '1234567890', password: 'test' });
});
test('existing email is not overwritten', () => {
  assert.equal(compatibleLoginPayload({ identifier: 'a@example.com', email: 'b@example.com' }).email, 'b@example.com');
});
