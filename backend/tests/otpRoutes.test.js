import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import authRoutes from '../routes/authRoutes.js';

test('OTP and password-recovery endpoints exist and reject empty input without sending messages', async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/auth', authRoutes);
  const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  try {
    for (const path of ['verify-otp', 'send-otp', 'resend-otp', 'forgot-password', 'verify-reset-otp', 'reset-password']) {
      const response = await fetch(`http://127.0.0.1:${server.address().port}/api/auth/${path}`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
      });
      assert.equal(response.status, 400, `${path} should validate input instead of returning 404`);
    }
  } finally {
    await new Promise(resolve => server.close(resolve));
  }
});
