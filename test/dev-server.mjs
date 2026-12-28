// Local end-to-end check: serves the page and runs the real Worker against a fake GitHub that
// reads and writes files in a scratch copy of the repository.
//   node test/dev-server.mjs <scratch-dir> [pagePort=8770] [apiPort=8771]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import worker from '../worker/worker.js';

const DIR = path.resolve(process.argv[2] || '.'), PP = +(process.argv[3] || 8770), AP = +(process.argv[4] || 8771);
const sha = b => crypto.createHash('sha1').update(b).digest('hex');
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init = {}) => {
  const u = new URL(typeof url === 'string' ? url : url.url);
  if (u.hostname !== 'api.github.com') return realFetch(url, init);
  const m = u.pathname.match(/^\/repos\/[^/]+\/[^/]+\/contents\/(.+)$/);
  if (!m) return new Response('{}', { status: 404 });
  const rel = decodeURIComponent(m[1]), f = path.join(DIR, rel);
  if ((init.method || 'GET') === 'GET') {
    if (!fs.existsSync(f)) return new Response('{"message":"Not Found"}', { status: 404 });
    const b = fs.readFileSync(f);
    return new Response(JSON.stringify({ sha: sha(b), content: b.toString('base64') }), { status: 200 });
  }
  const body = JSON.parse(init.body), exists = fs.existsSync(f);
  if (exists && body.sha !== sha(fs.readFileSync(f))) return new Response('{"message":"conflict"}', { status: 409 });
  if (!exists && body.sha) return new Response('{"message":"not found"}', { status: 422 });
  if (exists && !body.sha) return new Response('{"message":"sha required"}', { status: 422 });
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, Buffer.from(body.content, 'base64'));
  (globalThis.__commits ||= []).push(body.message);
  return new Response(JSON.stringify({ content: { path: rel } }), { status: exists ? 200 : 201 });
};
const env = { GITHUB_TOKEN: 'test', ALLOWED_ORIGINS: `http://127.0.0.1:${PP}` };

http.createServer(async (req, res) => {
  const chunks = []; for await (const c of req) chunks.push(c);
  const r = await worker.fetch(new Request(`http://127.0.0.1:${AP}${req.url}`, { method: req.method, headers: req.headers, body: ['GET', 'HEAD', 'OPTIONS'].includes(req.method) ? undefined : Buffer.concat(chunks) }), env);
  res.writeHead(r.status, Object.fromEntries(r.headers)); res.end(Buffer.from(await r.arrayBuffer()));
}).listen(AP);

const types = { '.html': 'text/html; charset=utf-8', '.json': 'application/json', '.js': 'text/javascript', '.css': 'text/css' };
http.createServer((req, res) => {
  const p = path.join(DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html'));
  if (!p.startsWith(DIR) || !fs.existsSync(p)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': types[path.extname(p)] || 'application/octet-stream' }); res.end(fs.readFileSync(p));
}).listen(PP);
console.log(`page http://127.0.0.1:${PP}/  api http://127.0.0.1:${AP}/`);
