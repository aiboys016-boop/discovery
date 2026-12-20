import { test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import sosRoutes from '../routes/sosRoutes.js';
import { adminOnly } from '../middleware/authMiddleware.js';

test('SOS routes fail safely without a session; no database access or writes', async () => {
  const app = express(); app.use(express.json()); app.use('/api/sos', sosRoutes);
  const server = await new Promise(resolve => { const s = app.listen(0, '127.0.0.1', () => resolve(s)); });
  const base = `http://127.0.0.1:${server.address().port}/api/sos`;
  try {
    for (const [path, method, expected] of [
      ['/trigger', 'POST', 503], ['/nearby-rescue-posts', 'GET', 503],
      ['/active', 'GET', 401], ['/cancel', 'POST', 401], ['/some-id', 'GET', 401], ['/some-id/status', 'PUT', 401],
    ]) {
      const res = await fetch(base + path, { method, headers: { 'content-type': 'application/json' }, ...(method === 'GET' ? {} : { body: '{}' }) });
      assert.equal(res.status, expected, `${method} ${path}`);
    }
  } finally { await new Promise(resolve => server.close(resolve)); }
});

test('adminOnly rejects other authenticated roles', () => {
  for (const [role, expected] of [['user', 403], ['partner', 403], ['admin', 200]]) {
    let status = 200;
    const res = { status(code) { status = code; return this; }, json() { return this; } };
    let next = false;
    adminOnly({ user: { role } }, res, () => { next = true; });
    assert.equal(status, expected);
    assert.equal(next, role === 'admin');
  }
});
