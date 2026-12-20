import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import jwt from 'jsonwebtoken';
process.env.JWT_ACCESS_SECRET = 'isolated-test-secret-not-for-real-use';
const { protect, adminOnly, partnerOnly } = await import('../middleware/authMiddleware.js');
const { default: User } = await import('../models/User.js');
const originalFindById = User.findById;
const userById = {
  a: { _id: 'a', role: 'admin', isActive: true },
  u: { _id: 'u', role: 'user', isActive: true },
  p: { _id: 'p', role: 'partner', isActive: true },
  disabled: { _id: 'disabled', role: 'admin', isActive: false },
};
User.findById = id => ({ select: async () => userById[id] || null });
const app = express();
app.get('/admin-test', protect, adminOnly, (_req,res) => res.json({success:true}));
app.get('/partner-test', protect, partnerOnly, (_req,res) => res.json({success:true}));
const server = await new Promise(resolve => { const s = app.listen(0,'127.0.0.1',() => resolve(s)); });
const base = `http://127.0.0.1:${server.address().port}`;
const token = id => jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, { expiresIn: '10m' });
async function check(path, auth) {
  const response = await fetch(base+path, { headers: auth ? { Authorization: `Bearer ${auth}` } : {} });
  return response.status;
}
test('anonymous and old demo-clearance tokens cannot access admin or partner APIs', async () => {
  assert.equal(await check('/admin-test'),401);
  assert.equal(await check('/admin-test','admin_officer_clearance_token'),401);
  assert.equal(await check('/partner-test','partner_demo_clearance_token'),401);
});
test('only active authorized roles can access their protected routes', async () => {
  assert.equal(await check('/admin-test',token('a')),200);
  assert.equal(await check('/admin-test',token('u')),403);
  assert.equal(await check('/admin-test',token('p')),403);
  assert.equal(await check('/partner-test',token('p')),200);
  assert.equal(await check('/admin-test',token('disabled')),403);
});
test.after(() => { User.findById = originalFindById; server.close(); });
test('the feature-branch admin users endpoint is registered and requires authentication', async () => {
  const { default: adminRoutes } = await import('../routes/adminRoutes.js');
  const fixture = express();
  fixture.use('/api/admin', adminRoutes);
  const instance = await new Promise(resolve => { const s = fixture.listen(0, '127.0.0.1', () => resolve(s)); });
  try {
    const response = await fetch(`http://127.0.0.1:${instance.address().port}/api/admin/users`);
    assert.equal(response.status, 401);
  } finally { await new Promise(resolve => instance.close(resolve)); }
});
