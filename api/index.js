import { neon } from '@neondatabase/serverless';
import { database } from '../lib/db.js';
import { handle } from '../lib/handler.js';

let db;

export default {
  async fetch(request) {
    const connection = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    if (!connection) {
      return new Response('Nav pievienota datubāze (DATABASE_URL).', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    }
    if (!db) {
      const sql = neon(connection, { fullResults: true });
      db = database((text, params) => sql.query(text, params));
    }
    return handle(request, {
      DB: db,
      GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
      GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    });
  },
};
