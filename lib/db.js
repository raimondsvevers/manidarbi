// Neliels adapteris: esošais kods izmanto D1 veida API, šeit tas darbojas ar Postgres.
const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    email TEXT NOT NULL,
    expires_at BIGINT NOT NULL
  )`,
  `CREATE TABLE IF NOT EXISTS tasks (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    due_date TEXT,
    done INTEGER NOT NULL DEFAULT 0,
    created_at BIGINT NOT NULL
  )`,
  // Neobligātie lauki; pievieno arī jau esošai tabulai.
  'ALTER TABLE tasks ADD COLUMN IF NOT EXISTS kind TEXT',
  'ALTER TABLE tasks ADD COLUMN IF NOT EXISTS priority TEXT',
  `CREATE TABLE IF NOT EXISTS goals (
    id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL,
    title TEXT NOT NULL,
    year INTEGER NOT NULL,
    month INTEGER,
    description TEXT,
    result TEXT,
    created_at BIGINT NOT NULL
  )`,
  'CREATE INDEX IF NOT EXISTS goals_user ON goals (user_id)',
  'CREATE INDEX IF NOT EXISTS tasks_user ON tasks (user_id)',
];

// query(text, params) -> Promise<{ rows, rowCount }>
export function database(query) {
  let ready;
  const init = () =>
    (ready ??= (async () => { for (const s of SCHEMA) await query(s, []); })().catch((e) => { ready = undefined; throw e; }));

  const run = async (sql, params) => {
    await init();
    let n = 0;
    return query(sql.replace(/\?/g, () => `$${++n}`), params);
  };

  const statement = (sql, params = []) => ({
    bind: (...values) => statement(sql, values),
    first: async () => (await run(sql, params)).rows[0] ?? null,
    all: async () => ({ results: (await run(sql, params)).rows }),
    run: async () => ({ meta: { changes: (await run(sql, params)).rowCount } }),
  });

  return {
    prepare: (sql) => statement(sql),
    batch: async (statements) => { for (const s of statements) await s.run(); },
  };
}
