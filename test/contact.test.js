import test from 'node:test';
import assert from 'node:assert/strict';
import { POST, OPTIONS } from '../api/contact.js';

const site = 'https://ismi29ch.github.io';
const good = { name: 'Sara', email: 'sara@example.com', topic: 'A project', message: 'We need a new store.', website: '', took: 9000 };
const send = (body, origin = site) => POST(new Request('https://x.test/api/contact', { method: 'POST', headers: { origin }, body: typeof body === 'string' ? body : JSON.stringify(body) }));
let calls;
test.beforeEach(() => {
  calls = []; console.error = () => {};
  Object.assign(process.env, { RESEND_API_KEY: 'test', CONTACT_TO: 'me@example.com', CONTACT_FROM: 'Site <site@example.com>' });
  globalThis.fetch = async (url, init) => { calls.push({ url, ...init, body: JSON.parse(init.body) }); return new Response('{}'); };
});

test('sends one plain-text email that replies to the visitor', async () => {
  const res = await send(good);
  assert.equal(res.status, 200); assert.equal(res.headers.get('access-control-allow-origin'), site);
  assert.equal(calls.length, 1); assert.equal(calls[0].body.reply_to, good.email);
  assert.deepEqual(calls[0].body.to, ['me@example.com']); assert.equal(calls[0].body.html, undefined);
});
test('same letter gets the same idempotency key', async () => {
  await send(good); await send({ ...good, took: 12000 }); await send({ ...good, message: 'Something else entirely.' });
  const k = calls.map((c) => c.headers['idempotency-key']); assert.equal(k[0], k[1]); assert.notEqual(k[0], k[2]);
});
test('rejects bad fields and does not send', async () => {
  const res = await send({ ...good, name: ' ', email: 'nope', message: 'hi' });
  assert.equal(res.status, 422); assert.deepEqual(Object.keys((await res.json()).errors), ['name', 'email', 'message']); assert.equal(calls.length, 0);
});
test('header injection cannot add lines or recipients', async () => {
  await send({ ...good, name: 'Sara\r\nBcc: all@example.com' }); assert.doesNotMatch(calls[0].body.subject, /[\r\n]/);
  assert.equal((await send({ ...good, email: 'a@b.co, c@d.co' })).status, 422);
});
test('bots get a quiet success and no email goes out', async () => {
  for (const bot of [{ website: 'spam.example' }, { took: 300 }, { took: undefined }]) assert.equal((await send({ ...good, ...bot })).status, 200);
  assert.equal(calls.length, 0);
});
test('other origins, bad JSON and oversize bodies are refused', async () => {
  assert.equal((await send(good, 'https://evil.example')).status, 403); assert.equal((await send('{')).status, 400); assert.equal((await send('null')).status, 400);
  assert.equal((await send({ ...good, message: 'a'.repeat(30000) })).status, 413); assert.equal(calls.length, 0);
});
test('reports missing setup and Resend failures', async () => {
  delete process.env.RESEND_API_KEY; assert.equal((await send(good)).status, 503);
  process.env.RESEND_API_KEY = 'test'; globalThis.fetch = async () => new Response('no', { status: 403 }); assert.equal((await send(good)).status, 502);
  globalThis.fetch = async () => { throw new Error('down'); }; assert.equal((await send(good)).status, 502);
});
test('preflight allows only the site', () => {
  const ask = (origin) => OPTIONS(new Request('https://x.test', { headers: { origin } })).headers.get('access-control-allow-origin');
  assert.equal(ask(site), site); assert.equal(ask('https://evil.example'), null);
});
