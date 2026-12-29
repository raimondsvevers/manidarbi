// Pārbauda Google atgriešanās soli ar viltotu Google atbildi (bez tīkla).
import test from 'node:test';
import assert from 'node:assert/strict';
import { callback } from '../src/auth.js';

const env = (log) => ({
  GOOGLE_CLIENT_ID: 'id',
  GOOGLE_CLIENT_SECRET: 'x',
  DB: { prepare: (sql) => ({ bind: (...a) => ({ sql, a }) }), batch: async (s) => log.push(...s) },
});
const run = async (claims, state = 's') => {
  const log = [];
  globalThis.fetch = async () => Response.json({ id_token: `h.${Buffer.from(JSON.stringify(claims)).toString('base64url')}.s` });
  const url = new URL(`https://a.example/auth/callback?code=c&state=${state}`);
  const res = await callback(new Request(url, { headers: { Cookie: 'oauth=s.v' } }), env(log), url);
  return { res, log };
};
const good = { iss: 'https://accounts.google.com', aud: 'id', exp: 9999999999, email_verified: true, sub: '1', email: 'a@a.example' };

test('derīga pieteikšanās izveido sesiju', async () => {
  const { res, log } = await run(good);
  assert.equal(res.headers.get('Location'), '/');
  assert.match(res.headers.get('Set-Cookie'), /session=.+HttpOnly.+Secure/);
  assert.equal(log.length, 2);
});
for (const [name, claims, state] of [
  ['svešs state', good, 'cits'],
  ['svešs aud', { ...good, aud: 'cits' }],
  ['beidzies termiņš', { ...good, exp: 1 }],
  ['neapstiprināts e-pasts', { ...good, email_verified: false }],
]) {
  test(`noraida: ${name}`, async () => {
    const { res, log } = await run(claims, state);
    assert.equal(res.headers.get('Location'), '/?kluda=1');
    assert.equal(log.length, 0);
  });
}
