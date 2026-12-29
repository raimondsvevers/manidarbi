const SESSION_DAYS = 30;

const b64url = (bytes) =>
  btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const random = () => b64url(crypto.getRandomValues(new Uint8Array(32)));
const sha256 = async (text) => b64url(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));

export function readCookie(request, name) {
  for (const part of (request.headers.get('Cookie') || '').split(';')) {
    const [key, ...rest] = part.trim().split('=');
    if (key === name) return rest.join('=');
  }
  return null;
}

// Secure tikai HTTPS adresēs, lai darbotos arī lokāli (http://localhost).
const cookie = (url, name, value, maxAge) =>
  `${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${url.protocol === 'https:' ? '; Secure' : ''}`;

function redirect(location, cookies = []) {
  const headers = new Headers({ Location: location });
  for (const c of cookies) headers.append('Set-Cookie', c);
  return new Response(null, { status: 302, headers });
}

export async function login(request, env, url) {
  if (!env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET) {
    return new Response('Nav iestatīti GOOGLE_CLIENT_ID un GOOGLE_CLIENT_SECRET.', { status: 500, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  const state = random();
  const verifier = random();
  const params = new URLSearchParams({
    client_id: env.GOOGLE_CLIENT_ID,
    redirect_uri: `${url.origin}/auth/callback`,
    response_type: 'code',
    scope: 'openid email',
    state,
    code_challenge: await sha256(verifier),
    code_challenge_method: 'S256',
    prompt: 'select_account',
  });
  return redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`, [
    cookie(url, 'oauth', `${state}.${verifier}`, 600),
  ]);
}

export async function callback(request, env, url) {
  const [state, verifier] = (readCookie(request, 'oauth') || '').split('.');
  const code = url.searchParams.get('code');
  if (!code || !state || url.searchParams.get('state') !== state) return redirect('/?kluda=1');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${url.origin}/auth/callback`,
      grant_type: 'authorization_code',
      code_verifier: verifier,
    }),
  });
  if (!res.ok) return redirect('/?kluda=1');

  // ID tokens saņemts tieši no Google pa TLS, tāpēc pietiek pārbaudīt tā laukus.
  const { id_token } = await res.json();
  const payload = id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
  const claims = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(payload), (c) => c.charCodeAt(0))));
  const valid =
    ['https://accounts.google.com', 'accounts.google.com'].includes(claims.iss) &&
    claims.aud === env.GOOGLE_CLIENT_ID &&
    claims.exp > Date.now() / 1000 &&
    claims.email_verified === true;
  if (!valid) return redirect('/?kluda=1');

  const token = random();
  const maxAge = SESSION_DAYS * 86400;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(Date.now()),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, email, expires_at) VALUES (?, ?, ?, ?)')
      .bind(await sha256(token), claims.sub, claims.email, Date.now() + maxAge * 1000),
  ]);
  return redirect('/', [cookie(url, 'session', token, maxAge), cookie(url, 'oauth', '', 0)]);
}

export async function getUser(request, env) {
  const token = readCookie(request, 'session');
  if (!token) return null;
  return env.DB.prepare('SELECT user_id, email FROM sessions WHERE token_hash = ? AND expires_at > ?')
    .bind(await sha256(token), Date.now())
    .first();
}

export async function logout(request, env, url) {
  const token = readCookie(request, 'session');
  if (token) await env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  return new Response(null, { status: 204, headers: { 'Set-Cookie': cookie(url, 'session', '', 0) } });
}
