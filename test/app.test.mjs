// Pārbauda visu API ar īstu Postgres (PGlite) atmiņā.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { PGlite } from '@electric-sql/pglite';
import { database } from '../lib/db.js';
import { handle } from '../lib/handler.js';

test('uzdevumu API ar Postgres', async () => {
  const pg = new PGlite();
  const DB = database(async (sql, params) => {
    const r = await pg.query(sql, params);
    return { rows: r.rows, rowCount: r.affectedRows || r.rows.length };
  });
  const call = (path, method = 'GET', body, token = 't') =>
    handle(new Request(`http://internal/api?__path=${path}`, {
      method,
      headers: { 'x-forwarded-host': 'a.example', 'x-forwarded-proto': 'https', origin: 'https://a.example', cookie: `session=${token}` },
      body: body && JSON.stringify(body),
    }), { DB });

  assert.equal((await call('api/tasks')).status, 401);
  const hash = createHash('sha256').update('t').digest('base64url');
  await DB.prepare('INSERT INTO sessions (token_hash, user_id, email, expires_at) VALUES (?, ?, ?, ?)')
    .bind(hash, 'u1', 'a@a.example', Date.now() + 60000).run();

  const created = await call('api/tasks', 'POST', { title: 'Tests', due_date: '2027-01-08' });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  assert.equal((await call(`api/tasks/${id}`, 'PATCH', { done: true })).status, 200);
  assert.deepEqual((await (await call('api/tasks')).json()).tasks, [{ id, title: 'Tests', due_date: '2027-01-08', done: 1, kind: null, priority: null }]);
  const tagged = await (await call('api/tasks', 'POST', { title: 'Ar veidu', kind: 'mācības', priority: 'Svarīgs' })).json();
  assert.equal(tagged.kind, 'mācības');
  assert.equal(tagged.priority, 'Svarīgs');
  assert.equal((await call('api/tasks', 'POST', { title: 'x', kind: 'cits' })).status, 400);
  assert.equal((await call('api/tasks', 'POST', { title: 'x', priority: 'cita' })).status, 400);
  assert.equal((await call(`api/tasks/${id}`, 'PATCH', { title: ' Labots ', due_date: null, kind: 'darba', priority: null })).status, 200);
  const edited = (await (await call('api/tasks')).json()).tasks.find((t) => t.id === id);
  assert.deepEqual(edited, { id, title: 'Labots', due_date: null, done: 1, kind: 'darba', priority: null });
  assert.equal((await call(`api/tasks/${id}`, 'PATCH', { title: '' })).status, 400);
  assert.equal((await call('api/tasks/999999', 'PATCH', { title: 'x' })).status, 404);
  assert.equal((await call(`api/tasks/${id}`, 'DELETE')).status, 200);
  assert.equal((await call(`api/tasks/${id}`, 'DELETE')).status, 404);
  const goal = await (await call('api/goals', 'POST', { title: 'Mērķis', year: '2027', month: '3' })).json();
  assert.equal(goal.month, 3);
  assert.equal((await call('api/goals', 'POST', { title: 'x' })).status, 400);
  assert.equal((await call('api/goals', 'POST', { title: 'x', year: 2027, month: 13 })).status, 400);
  assert.equal((await call(`api/goals/${goal.id}`, 'PATCH', { title: 'Mērķis', year: 2027, result: 'Izdevās' })).status, 200);
  assert.deepEqual((await (await call('api/goals')).json()).goals, [{ id: goal.id, title: 'Mērķis', year: 2027, month: null, description: null, result: 'Izdevās' }]);
  assert.equal((await call(`api/goals/${goal.id}`, 'DELETE')).status, 200);
  assert.equal((await call(`api/goals/${goal.id}`, 'DELETE')).status, 404);
  assert.match(await (await call('')).text(), /Uzdevumu uzskaite/);
  assert.equal((await call('auth/logout', 'POST')).status, 204);
  assert.equal((await call('api/tasks')).status, 401);
});
