// Atjauno sākotnējo adresi pēc vercel.json pārrakstīšanas un izsauc lietotni.
import app from '../src/index.js';

export async function handle(request, env) {
  const url = new URL(request.url, 'http://localhost');
  const path = url.searchParams.get('__path');
  if (path !== null) {
    url.pathname = '/' + path;
    url.searchParams.delete('__path');
  }
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  if (host) url.host = host;
  const proto = request.headers.get('x-forwarded-proto');
  if (proto) url.protocol = proto + ':';
  if (proto === 'https') url.port = '';

  const init = { method: request.method, headers: request.headers };
  if (!['GET', 'HEAD'].includes(request.method)) init.body = await request.text();
  return app.fetch(new Request(url, init), env);
}
