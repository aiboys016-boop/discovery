import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createCompassRouter } from '../routes/compassRoutes.js';
import { answerCompass } from '../services/compassService.js';

async function withServer(answer, run) {
  const app = express(); app.use(express.json()); app.use('/api/compass', createCompassRouter(answer));
  const server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  try { await run(`http://127.0.0.1:${server.address().port}/api/compass/chat`); }
  finally { await new Promise(resolve => server.close(resolve)); }
}
const post = (url, body) => fetch(url, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) });

test('chat validates input and returns a provider reply', async () => {
  await withServer(async messages => `Reply: ${messages.at(-1).content}`, async url => {
    let response = await post(url, { messages: [{ role: 'system', content: 'bad' }] });
    assert.equal(response.status, 400);
    response = await post(url, { messages: [{ role: 'user', content: '  Plan a trip  ' }] });
    assert.equal(response.status, 200); assert.equal((await response.json()).reply, 'Reply: Plan a trip');
    response = await post(url, { messages: [{ role: 'user', content: 'a'.repeat(2001) }] });
    assert.equal(response.status, 400);
  });
});

test('unconfigured provider reports unavailable', async () => {
  await withServer(async () => { const error = new Error('not configured'); error.code = 'NOT_CONFIGURED'; throw error; }, async url => {
    const response = await post(url, { messages: [{ role: 'user', content: 'Hello' }] });
    assert.equal(response.status, 503); assert.equal((await response.json()).success, false);
  });
});

test('provider receives server instructions and conversation', async () => {
  let request;
  const client = { chat: { completions: { create: async input => { request = input; return { choices: [{ message: { content: ' A plan ' } }] }; } } } };
  assert.equal(await answerCompass([{ role: 'user', content: 'Hello' }], { apiKey: 'test', client }), 'A plan');
  assert.equal(request.messages[0].role, 'system'); assert.equal(request.messages[1].content, 'Hello');
});
