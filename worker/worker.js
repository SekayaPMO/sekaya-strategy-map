// Cloudflare Worker: receives sign-ups and edit requests from the public map and stores them in the
// GitHub repository. Nothing here changes the approved map: approvals happen separately.
// Settings (Cloudflare → Worker → Settings → Variables and Secrets):
//   GITHUB_TOKEN     secret, fine-grained token limited to this repository with Contents: Read and write
//   REPO             optional, default SekayaPMO/sekaya-strategy-map
//   BRANCH           optional, default main
//   ALLOWED_ORIGINS  optional, comma-separated, default https://sekayapmo.github.io

const DEF = { REPO: 'SekayaPMO/sekaya-strategy-map', BRANCH: 'main', ALLOWED_ORIGINS: 'https://sekayapmo.github.io' };
const MAX_BODY = 3_000_000, MAX_PENDING_PER_USER = 20;

const enc = new TextEncoder(), dec = new TextDecoder();
const b64enc = s => { const b = enc.encode(s); let x = ''; for (let i = 0; i < b.length; i += 0x8000) x += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(x); };
const b64dec = s => dec.decode(Uint8Array.from(atob(String(s).replace(/\s/g, '')), c => c.charCodeAt(0)));
const cfg = (env, k) => (env && env[k]) || DEF[k];

class Fail extends Error { constructor(msg, status = 400) { super(msg); this.status = status; } }

async function gh(env, p, init = {}) {
  if (!env.GITHUB_TOKEN) throw new Fail('الخادم غير مهيأ بعد (رمز GitHub مفقود)', 500);
  return fetch(`https://api.github.com/repos/${cfg(env, 'REPO')}/${p}`, {
    ...init,
    headers: { Authorization: `Bearer ${env.GITHUB_TOKEN}`, Accept: 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28', 'User-Agent': 'sekaya-map-worker', ...(init.body ? { 'Content-Type': 'application/json' } : {}), ...(init.headers || {}) },
  });
}
const ep = p => p.split('/').map(encodeURIComponent).join('/');
async function getJSON(env, p) {
  const r = await gh(env, `contents/${ep(p)}?ref=${encodeURIComponent(cfg(env, 'BRANCH'))}`, { headers: { 'Cache-Control': 'no-cache' } });
  if (r.status === 404) return { sha: null, data: null };
  if (!r.ok) throw new Fail(`تعذّر القراءة من GitHub (${r.status})`, 502);
  const j = await r.json();
  return { sha: j.sha, data: JSON.parse(b64dec(j.content)) };
}
async function putJSON(env, p, data, sha, message) {
  const body = { message, branch: cfg(env, 'BRANCH'), content: b64enc(JSON.stringify(data, null, 1) + '\n') };
  if (sha) body.sha = sha;
  const r = await gh(env, `contents/${ep(p)}`, { method: 'PUT', body: JSON.stringify(body) });
  if (r.ok) return true;
  if (r.status === 409 || r.status === 422) return false; // someone wrote first: caller retries
  throw new Fail(`تعذّر الحفظ في GitHub (${r.status})`, 502);
}
async function update(env, p, fn, message) {
  for (let i = 0; i < 6; i++) {
    const { sha, data } = await getJSON(env, p);
    const res = fn(data);
    if (res.skip) return res;
    if (await putJSON(env, p, res.data, sha, typeof message === 'function' ? message(res) : message)) return res;
    await new Promise(r => setTimeout(r, 250 + Math.random() * 500));
  }
  throw new Fail('الخادم مشغول، حاول بعد لحظة', 503);
}

const cleanName = v => String(v ?? '').normalize('NFC').replace(/[\u0000-\u001f\u007f<>"'`\\]/g, '').replace(/\s+/g, ' ').trim();
const key = s => s.toLowerCase();

async function register(env, body) {
  const name = cleanName(body.name);
  if (name.length < 2 || name.length > 40) throw new Fail('اكتب اسماً من 2 إلى 40 حرفاً');
  const res = await update(env, 'users.json', d => {
    d = d && Array.isArray(d.users) ? d : { users: [] };
    const hit = d.users.find(u => key(u.name) === key(name));
    if (hit) return { skip: true, name: hit.name, existing: true };
    d.users.push({ name, at: new Date().toISOString() });
    return { data: d, name, existing: false };
  }, `تسجيل مستخدم: ${name}`);
  return { ok: true, name: res.name, existing: res.existing };
}

async function submit(env, body) {
  const name = cleanName(body.name);
  const { data: users } = await getJSON(env, 'users.json');
  const user = users && (users.users || []).find(u => key(u.name) === key(name));
  if (!user) throw new Fail('ادخل باسمك أولاً');
  const P = body.proposal;
  if (!P || !P.root || P.root.id !== 'root' || !Array.isArray(P.root.c)) throw new Fail('الطلب لا يحتوي خريطة صالحة');
  const summary = Array.isArray(body.summary) ? body.summary.slice(0, 1000) : [];
  const note = String(body.note ?? '').slice(0, 2000);
  const baseRev = Number.isInteger(body.baseRev) ? body.baseRev : 0;
  const { data: idx0 } = await getJSON(env, 'requests/index.json');
  const pending = (idx0 || []).filter(x => x.status === 'pending' && key(x.name) === key(user.name)).length;
  if (pending >= MAX_PENDING_PER_USER) throw new Fail(`لديك ${pending} طلباً بانتظار الاعتماد؛ انتظر اعتمادها قبل إرسال المزيد`);
  const at = new Date().toISOString();
  let id = Math.max(0, ...(idx0 || []).map(x => +x.id || 0)) + 1;
  for (let i = 0; ; i++) {
    const rq = { id, name: user.name, at, note, baseRev, status: 'pending', count: summary.length, summary, proposal: { root: P.root, depts: Array.isArray(P.depts) ? P.depts : [], flags: Array.isArray(P.flags) ? P.flags : [] } };
    if (await putJSON(env, `requests/${id}.json`, rq, null, `طلب تعديل ${id} من ${user.name}`)) break;
    if (i > 8) throw new Fail('الخادم مشغول، حاول بعد لحظة', 503);
    id++;
  }
  await update(env, 'requests/index.json', d => {
    d = Array.isArray(d) ? d : [];
    if (!d.some(x => +x.id === id)) d.push({ id, name: user.name, at, note, baseRev, status: 'pending', count: summary.length });
    d.sort((a, b) => b.id - a.id);
    return { data: d };
  }, `فهرس الطلبات: الطلب ${id}`);
  return { ok: true, id };
}

async function list(env) {
  const { data } = await getJSON(env, 'requests/index.json');
  return { ok: true, requests: Array.isArray(data) ? data : [] };
}

export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const allowed = cfg(env, 'ALLOWED_ORIGINS').split(',').map(s => s.trim()).filter(Boolean);
    const cors = { 'Access-Control-Allow-Origin': allowed.includes(origin) ? origin : allowed[0], 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const out = (obj, status = 200) => new Response(JSON.stringify(obj), { status, headers: { ...cors, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' } });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    const url = new URL(req.url);
    try {
      if (req.method === 'GET' && url.pathname === '/requests') return out(await list(env));
      if (req.method === 'GET' && (url.pathname === '/' || url.pathname === '/health')) return out({ ok: true, repo: cfg(env, 'REPO'), token: !!env.GITHUB_TOKEN });
      if (req.method !== 'POST') throw new Fail('غير موجود', 404);
      if (origin && !allowed.includes(origin)) throw new Fail('مصدر غير مسموح', 403);
      const raw = await req.text();
      if (raw.length > MAX_BODY) throw new Fail('الطلب أكبر من المسموح');
      let body; try { body = JSON.parse(raw); } catch (_) { throw new Fail('صيغة غير صحيحة'); }
      if (url.pathname === '/register') return out(await register(env, body));
      if (url.pathname === '/request') return out(await submit(env, body));
      throw new Fail('غير موجود', 404);
    } catch (e) {
      return out({ ok: false, error: e instanceof Fail ? e.message : 'خطأ غير متوقع في الخادم' }, e.status || 500);
    }
  },
};
