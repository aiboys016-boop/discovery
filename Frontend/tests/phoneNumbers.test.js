import test from 'node:test';
import assert from 'node:assert/strict';
import { phoneNumbers } from '../src/utils/phoneNumbers.js';
test('separates multiple contacts instead of concatenating them', () => assert.deepEqual(phoneNumbers('+91 78957 07150, +91 97197 19117'), ['+917895707150', '+919719719117']));
test('ignores malformed and non-phone data and deduplicates', () => assert.deepEqual(phoneNumbers(' +91 78957 07150; +91 78957 07150; abc; +123+456789'), ['+917895707150']));
