import { login, callback, logout, getUser } from './auth.js';
import { page } from './page.js';

const json = (data, status = 200) =>
  Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });

const KINDS = ['mājas', 'darba', 'mācības'];
const PRIORITIES = ['Steidzams', 'Svarīgs', 'Neatliekams'];

const validDate = (d) =>
  /^\d{4}-\d{2}-\d{2}$/.test(d) && !Number.isNaN(Date.parse(d)) && new Date(d).toISOString().startsWith(d);

// Atgriež pārbaudītus uzdevuma laukus vai null, ja dati nav derīgi.
function taskFields(body) {
  const title = typeof body?.title === 'string' ? body.title.trim() : '';
  const due = body?.due_date || null;
  const kind = body?.kind || null;
  const priority = body?.priority || null;
  if (!title || title.length > 200 || (due && !validDate(due)) ||
      (kind && !KINDS.includes(kind)) || (priority && !PRIORITIES.includes(priority))) return null;
  return { title, due, kind, priority };
}

// Mērķim obligāts nosaukums un gads; mēnesis, apraksts un rezultāts nav obligāti.
function goalFields(body) {
  const text = (v) => (typeof v === 'string' && v.trim()) || null;
  const title = text(body?.title);
  const year = Number(body?.year);
  const month = body?.month ? Number(body.month) : null;
  const description = text(body?.description);
  const result = text(body?.result);
  if (!title || title.length > 200 || !Number.isInteger(year) || year < 2000 || year > 2100 ||
      (month !== null && !(Number.isInteger(month) && month >= 1 && month <= 12)) ||
      (description?.length > 2000) || (result?.length > 2000)) return null;
  return [title, year, month, description, result];
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const { pathname } = url;
    const method = request.method;

    // Aizsardzība pret CSRF: datus mainīt drīkst tikai no šīs pašas lapas.
    if (method !== 'GET' && request.headers.get('Origin') !== url.origin) return json({ error: 'forbidden' }, 403);

    if (method === 'GET' && pathname === '/') {
      return new Response(page, {
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Content-Security-Policy': "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'",
        },
      });
    }
    if (method === 'GET' && pathname === '/auth/login') return login(request, env, url);
    if (method === 'GET' && pathname === '/auth/callback') return callback(request, env, url);
    if (method === 'POST' && pathname === '/auth/logout') return logout(request, env, url);

    if (!pathname.startsWith('/api/')) return new Response('Not found', { status: 404 });
    const user = await getUser(request, env);
    if (!user) return json({ error: 'unauthorized' }, 401);

    if (pathname === '/api/tasks' && method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT id, title, due_date, done, kind, priority FROM tasks WHERE user_id = ? ORDER BY done, due_date IS NULL, due_date, id DESC',
      ).bind(user.user_id).all();
      return json({ email: user.email, tasks: results });
    }

    if (pathname === '/api/tasks' && method === 'POST') {
      const fields = taskFields(await request.json().catch(() => null));
      if (!fields) return json({ error: 'invalid' }, 400);
      const { title, due, kind, priority } = fields;
      const task = await env.DB.prepare(
        'INSERT INTO tasks (user_id, title, due_date, kind, priority, created_at) VALUES (?, ?, ?, ?, ?, ?) RETURNING id, title, due_date, done, kind, priority',
      ).bind(user.user_id, title, due, kind, priority, Date.now()).first();
      return json(task, 201);
    }

    if (pathname === '/api/goals' && method === 'GET') {
      const { results } = await env.DB.prepare(
        'SELECT id, title, year, month, description, result FROM goals WHERE user_id = ? ORDER BY year DESC, month IS NOT NULL, month, id',
      ).bind(user.user_id).all();
      return json({ goals: results });
    }

    if (pathname === '/api/goals' && method === 'POST') {
      const fields = goalFields(await request.json().catch(() => null));
      if (!fields) return json({ error: 'invalid' }, 400);
      const goal = await env.DB.prepare(
        'INSERT INTO goals (user_id, title, year, month, description, result, created_at) VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id, title, year, month, description, result',
      ).bind(user.user_id, ...fields, Date.now()).first();
      return json(goal, 201);
    }

    const goalMatch = pathname.match(/^\/api\/goals\/(\d+)$/);
    if (goalMatch && (method === 'PATCH' || method === 'DELETE')) {
      let statement;
      if (method === 'DELETE') {
        statement = env.DB.prepare('DELETE FROM goals WHERE id = ? AND user_id = ?').bind(goalMatch[1], user.user_id);
      } else {
        const fields = goalFields(await request.json().catch(() => null));
        if (!fields) return json({ error: 'invalid' }, 400);
        statement = env.DB.prepare('UPDATE goals SET title = ?, year = ?, month = ?, description = ?, result = ? WHERE id = ? AND user_id = ?')
          .bind(...fields, goalMatch[1], user.user_id);
      }
      const { meta } = await statement.run();
      return meta.changes ? json({ ok: true }) : json({ error: 'not found' }, 404);
    }

    const match = pathname.match(/^\/api\/tasks\/(\d+)$/);
    if (match && (method === 'PATCH' || method === 'DELETE')) {
      let statement;
      if (method === 'DELETE') {
        statement = env.DB.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').bind(match[1], user.user_id);
      } else {
        const body = await request.json().catch(() => null);
        if (typeof body?.done === 'boolean') {
          statement = env.DB.prepare('UPDATE tasks SET done = ? WHERE id = ? AND user_id = ?')
            .bind(body.done ? 1 : 0, match[1], user.user_id);
        } else {
          const fields = taskFields(body);
          if (!fields) return json({ error: 'invalid' }, 400);
          statement = env.DB.prepare('UPDATE tasks SET title = ?, due_date = ?, kind = ?, priority = ? WHERE id = ? AND user_id = ?')
            .bind(fields.title, fields.due, fields.kind, fields.priority, match[1], user.user_id);
        }
      }
      const { meta } = await statement.run();
      return meta.changes ? json({ ok: true }) : json({ error: 'not found' }, 404);
    }

    return json({ error: 'not found' }, 404);
  },
};
