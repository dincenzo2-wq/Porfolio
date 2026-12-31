import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SESSION_COOKIE_NAME,
  SESSION_TTL_SECONDS,
  clearSessionCookieHeader,
  createSessionToken,
  isAuthConfigured,
  parseCookies,
  requireAdmin,
  sessionCookieHeader,
  verifyPassword,
  verifySessionToken,
} from './auth';

const SECRET = 'test-session-secret-not-a-real-secret';
const NOW = 1_800_000_000;

test('session token verifies with the right secret', async () => {
  const token = await createSessionToken(SECRET, NOW);
  assert.equal(await verifySessionToken(token, SECRET, NOW + 60), true);
});

test('session token is rejected with a different secret', async () => {
  const token = await createSessionToken(SECRET, NOW);
  assert.equal(await verifySessionToken(token, 'another-secret', NOW + 60), false);
});

test('expired session token is rejected', async () => {
  const token = await createSessionToken(SECRET, NOW);
  assert.equal(await verifySessionToken(token, SECRET, NOW + SESSION_TTL_SECONDS + 1), false);
});

test('tampered payload is rejected', async () => {
  const token = await createSessionToken(SECRET, NOW);
  const [, signature] = token.split('.');
  const forgedPayload = Buffer.from(
    JSON.stringify({ sub: 'admin', iat: NOW, exp: NOW + 999_999_999 })
  ).toString('base64url');
  assert.equal(await verifySessionToken(`${forgedPayload}.${signature}`, SECRET, NOW + 60), false);
});

test('malformed tokens are rejected', async () => {
  for (const bad of [null, undefined, '', 'abc', 'a.b.c', '.', '!!!.???']) {
    assert.equal(await verifySessionToken(bad as string, SECRET, NOW), false);
  }
});

test('verifyPassword accepts only the exact password', async () => {
  assert.equal(await verifyPassword('correct horse battery staple', 'correct horse battery staple'), true);
  assert.equal(await verifyPassword('correct horse battery stapl', 'correct horse battery staple'), false);
  assert.equal(await verifyPassword('correct horse battery staple!', 'correct horse battery staple'), false);
  assert.equal(await verifyPassword('', 'correct horse battery staple'), false);
  assert.equal(await verifyPassword(undefined, 'correct horse battery staple'), false);
  assert.equal(await verifyPassword(12345, 'correct horse battery staple'), false);
});

test('cookie headers are HttpOnly, Secure, SameSite=Strict', () => {
  const header = sessionCookieHeader('token-value');
  assert.match(header, new RegExp(`^${SESSION_COOKIE_NAME}=token-value;`));
  assert.match(header, /HttpOnly/);
  assert.match(header, /Secure/);
  assert.match(header, /SameSite=Strict/);
  assert.match(clearSessionCookieHeader(), /Max-Age=0/);
});

test('parseCookies reads the session cookie among others', () => {
  const cookies = parseCookies(`foo=bar; ${SESSION_COOKIE_NAME}=abc.def; theme=dark`);
  assert.equal(cookies[SESSION_COOKIE_NAME], 'abc.def');
  assert.deepEqual(parseCookies(null), {});
});

test('isAuthConfigured requires both secrets', () => {
  assert.equal(isAuthConfigured({}), false);
  assert.equal(isAuthConfigured({ ADMIN_PASSWORD: 'x' }), false);
  assert.equal(isAuthConfigured({ ADMIN_SESSION_SECRET: 'y' }), false);
  assert.equal(isAuthConfigured({ ADMIN_PASSWORD: 'x', ADMIN_SESSION_SECRET: 'y' }), true);
  assert.equal(isAuthConfigured({ ADMIN_PASSWORD: '  ', ADMIN_SESSION_SECRET: 'y' }), false);
});

test('requireAdmin fails closed (503) when secrets are missing', async () => {
  const request = new Request('https://example.com/api/content', { method: 'POST' });
  const result = await requireAdmin(request, {});
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.response.status, 503);
});

test('requireAdmin rejects missing session (401) and accepts a valid one', async () => {
  const env = { ADMIN_PASSWORD: 'pw', ADMIN_SESSION_SECRET: SECRET };
  const anonymous = new Request('https://example.com/api/content', { method: 'POST' });
  const denied = await requireAdmin(anonymous, env);
  assert.equal(denied.ok, false);
  if (!denied.ok) assert.equal(denied.response.status, 401);

  const token = await createSessionToken(SECRET);
  const authed = new Request('https://example.com/api/content', {
    method: 'POST',
    headers: { Cookie: `${SESSION_COOKIE_NAME}=${token}`, Origin: 'https://example.com' },
  });
  assert.deepEqual(await requireAdmin(authed, env), { ok: true });
});

test('requireAdmin rejects cross-origin requests even with a valid session', async () => {
  const env = { ADMIN_PASSWORD: 'pw', ADMIN_SESSION_SECRET: SECRET };
  const token = await createSessionToken(SECRET);
  const request = new Request('https://example.com/api/content', {
    method: 'POST',
    headers: { Cookie: `${SESSION_COOKIE_NAME}=${token}`, Origin: 'https://evil.example' },
  });
  const result = await requireAdmin(request, env);
  assert.equal(result.ok, false);
  if (!result.ok) assert.equal(result.response.status, 403);
});
